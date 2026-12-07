import express from 'express';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { loadDummyCatalog, saveDummyCatalog } from './dummyjson.mjs';
import { validation } from '../lib/validation.mjs';

const derive = promisify(scrypt);
const publicUser = { id: true, email: true, role: true };
const lifetime = 8 * 60 * 60;
const fail = (status, message) => Object.assign(new Error(message), { status });
const notFound = () => fail(404, 'Record not found.');
const unauthenticated = () => fail(401, 'Please sign in to continue.');
const scope = user => user.role === 'ADMIN' ? {} : { userId: user.id };

function credentials(body, register) {
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = body?.password;
    if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        throw fail(400, 'Enter a valid email address.');
    if (typeof password !== 'string' || !password.length || password.length > 128 || (register && password.length < 8))
        throw fail(400, 'Your password must be between 8 and 128 characters.');
    return { email, password };
}

function field(value, rule) {
    if (typeof value !== 'string') throw fail(400, 'Invalid field type.');
    const text = value.trim();
    const message = rule(text);
    if (message) throw fail(400, message);
    return text;
}

function productData(body) {
    if (!body || typeof body.price !== 'number' || !Number.isFinite(body.price))
        throw fail(400, 'Enter a numeric price.');
    const problem = validation.product.price(String(body.price));
    if (problem) throw fail(400, problem);
    if (typeof body.categoryId !== 'string' || !body.categoryId) throw fail(400, 'Select a category.');
    return {
        name: field(body.name, validation.product.name),
        image: field(body.image ?? '', validation.product.image),
        description: field(body.description ?? '', validation.product.description),
        price: body.price,
        categoryId: body.categoryId,
    };
}

export function createApi(db, secret, secureCookies = false) {
    const router = express.Router();
    const cookie = { httpOnly: true, sameSite: 'lax', secure: secureCookies, path: '/api' };
    router.use((req, res, next) => {
        res.set('Cache-Control', 'no-store');
        if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.headers.origin) {
            let origin;
            try { origin = new URL(req.headers.origin); } catch { /* Invalid origin */ }
            if (origin?.host !== req.get('host')) return next(fail(403, 'Invalid request origin.'));
        }
        next();
    });
    router.use(express.json({ limit: '32kb' }), cookieParser());

    async function signIn(res, user, status) {
        const expiresAt = new Date(Date.now() + lifetime * 1000);
        await db.session.deleteMany({ where: { expiresAt: { lte: new Date() } } });
        const session = await db.session.create({ data: { userId: user.id, expiresAt } });
        const token = jwt.sign({}, secret, { subject: user.id, jwtid: session.id, expiresIn: lifetime, algorithm: 'HS256' });
        res.cookie('shop_session', token, { ...cookie, expires: expiresAt });
        res.status(status).json({ id: user.id, email: user.email, role: user.role });
    }

    router.post('/auth/register', async (req, res) => {
        const { email, password } = credentials(req.body, true);
        const salt = randomBytes(16).toString('hex');
        const hash = await derive(password, salt, 64);
        const user = await db.user.create({
            data: { email, passwordHash: salt + ':' + hash.toString('hex'), categories: { create: { name: 'Uncategorized' } } },
            select: publicUser,
        });
        await signIn(res, user, 201);
    });
    router.post('/auth/login', async (req, res) => {
        const { email, password } = credentials(req.body, false);
        const user = await db.user.findUnique({ where: { email } });
        const [salt, hash] = user?.passwordHash.split(':') ?? ['unused-salt', ''];
        const candidate = await derive(password, salt, 64);
        if (!user || !timingSafeEqual(candidate, Buffer.from(hash, 'hex')))
            throw fail(401, 'Incorrect email or password.');
        await signIn(res, user, 200);
    });

    router.use(async (req, res, next) => {
        let claims;
        try { claims = jwt.verify(req.cookies.shop_session, secret, { algorithms: ['HS256'] }); }
        catch { throw unauthenticated(); }
        const session = await db.session.findFirst({
            where: { id: claims.jti, userId: claims.sub, expiresAt: { gt: new Date() } },
            include: { user: { select: publicUser } },
        });
        if (!session) throw unauthenticated();
        req.user = session.user;
        req.sessionId = session.id;
        next();
    });
    router.get('/auth/me', (req, res) => res.json(req.user));
    router.post('/auth/logout', async (req, res) => {
        await db.session.deleteMany({ where: { id: req.sessionId } });
        res.clearCookie('shop_session', cookie).sendStatus(204);
    });

    router.post('/catalog/import', async (req, res) => {
        const userId = req.user.id;
        const owner = await db.user.findUniqueOrThrow({ where: { id: userId }, select: { catalogImported: true } });
        if (!owner.catalogImported) {
            const categories = await loadDummyCatalog();
            await db.$transaction(tx => saveDummyCatalog(tx, userId, categories));
        }
        res.sendStatus(204);
    });

    router.get('/categories', async (req, res) => {
        res.json(await db.category.findMany({
            where: scope(req.user), orderBy: [{ name: 'asc' }, { id: 'asc' }],
            include: { products: { orderBy: { name: 'asc' } }, user: { select: { email: true } } },
        }));
    });
    router.post('/categories', async (req, res) => {
        const name = field(req.body?.name, validation.category.name);
        res.status(201).json(await db.category.create({ data: { name, userId: req.user.id } }));
    });
    router.put('/categories/:id', async (req, res) => {
        const name = field(req.body?.name, validation.category.name);
        res.json(await db.category.update({ where: { id: req.params.id, ...scope(req.user) }, data: { name } }));
    });
    router.delete('/categories/:id', async (req, res) => {
        await db.category.delete({ where: { id: req.params.id, ...scope(req.user) } });
        res.sendStatus(204);
    });

    router.get('/products', async (req, res) => res.json(await db.product.findMany({ where: scope(req.user) })));
    router.get('/products/:id', async (req, res) => {
        const product = await db.product.findFirst({ where: { id: req.params.id, ...scope(req.user) } });
        if (!product) throw notFound();
        res.json(product);
    });
    router.post('/products', async (req, res) => {
        const data = productData(req.body);
        const category = await db.category.findFirst({ where: { id: data.categoryId, userId: req.user.id } });
        if (!category) throw notFound();
        res.status(201).json(await db.product.create({ data: { ...data, userId: req.user.id } }));
    });
    router.put('/products/:id', async (req, res) => {
        const data = productData(req.body);
        const where = { id: req.params.id, ...scope(req.user) };
        const product = await db.product.findFirst({ where });
        if (!product) throw notFound();
        const category = await db.category.findFirst({ where: { id: data.categoryId, userId: product.userId } });
        if (!category) throw notFound();
        res.json(await db.product.update({ where, data }));
    });
    router.delete('/products/:id', async (req, res) => {
        await db.product.delete({ where: { id: req.params.id, ...scope(req.user) } });
        res.sendStatus(204);
    });
    router.use((req, res) => res.status(404).json({ error: 'Route not found.' }));
    router.use((err, req, res, next) => {
        if (err.code === 'P2002') err = fail(409, 'This email address is already registered.');
        if (err.code === 'P2025' || err.code === 'P2003') err = notFound();
        if (err.type === 'entity.parse.failed') err = fail(400, 'Invalid JSON.');
        const status = err.status || 500;
        if (status >= 500) console.error(err);
        res.status(status).json({ error: status >= 500 ? 'Server error.' : err.message });
    });
    return router;
}
