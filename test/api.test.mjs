import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import { createApi } from '../server/api.mjs';

test('registration, owner-scoped CRUD, administrator access and revocable login sessions', async t => {
    const url = new URL(process.env.TEST_DATABASE_URL || process.env.DATABASE_URL);
    const schema = 'shop_test_' + randomUUID().replaceAll('-', '');
    url.searchParams.set('schema', schema);
    const datasourceUrl = url.toString();
    const db = new PrismaClient({ datasourceUrl });
    // This schema belongs only to this test run, including its migration history.
    await db.$executeRawUnsafe(`CREATE SCHEMA "${schema}"`);
    t.after(async () => {
        try { await db.$executeRawUnsafe(`DROP SCHEMA "${schema}" CASCADE`); }
        finally { await db.$disconnect(); }
    });
    execFileSync('npm', ['run', 'db:migrate'], {
        env: { ...process.env, DATABASE_URL: datasourceUrl },
    });
    const server = express().use('/api', createApi(db, 'test-signing-key')).listen(0, '127.0.0.1');
    await once(server, 'listening');
    t.after(() => new Promise(resolve => server.close(resolve)));
    const base = 'http://127.0.0.1:' + server.address().port + '/api';
    async function request(path, method = 'GET', body, cookie = '') {
        const res = await fetch(base + path, {
            method, headers: { 'Content-Type': 'application/json', cookie }, body: JSON.stringify(body),
        });
        return { status: res.status, cookie: res.headers.get('set-cookie')?.split(';')[0],
            data: res.status === 204 ? null : await res.json() };
    }
    const password = 'a test password';
    const register = email => request('/auth/register', 'POST', { email, password });
    assert.equal((await request('/products')).status, 401);
    assert.equal((await request('/auth/register', 'POST', { email: 'bad', password })).status, 400);
    const alice = await register('Alice@example.com');
    assert.equal(alice.status, 201);
    assert.equal(alice.data.role, 'USER');
    assert.equal(alice.data.email, 'alice@example.com');
    assert.equal((await register('ALICE@example.com')).status, 409);
    const bob = await register('bob@example.com');
    const as = (who, path, method, body) => request(path, method, body, who.cookie);
    const categories = await as(alice, '/categories');
    const categoryId = categories.data[0].id;
    const product = { name: 'Чайник', price: 25.5, description: 'Стальной', image: '', categoryId };
    assert.equal((await as(alice, '/products', 'POST', { ...product, price: -1 })).status, 400);
    const created = await as(alice, '/products', 'POST', product);
    assert.equal(created.status, 201);
    assert.equal(created.data.userId, alice.data.id);
    const path = '/products/' + created.data.id;
    assert.deepEqual((await as(bob, '/products')).data, []);
    assert.deepEqual((await as(bob, '/categories')).data.flatMap(c => c.products), []);
    assert.equal((await as(bob, path)).status, 404);
    assert.equal((await as(bob, path, 'PUT', product)).status, 404);
    assert.equal((await as(bob, path, 'DELETE')).status, 404);
    assert.equal((await as(bob, '/products', 'POST', product)).status, 404);
    assert.equal((await as(bob, '/categories/' + categoryId, 'DELETE')).status, 404);
    const category = await as(alice, '/categories', 'POST', { name: 'Дом' });
    assert.equal(category.status, 201);
    assert.equal((await as(alice, '/categories/' + category.data.id, 'PUT', { name: 'Кухня' })).data.name, 'Кухня');
    assert.equal((await as(alice, path, 'PUT', { ...product, categoryId: category.data.id })).data.categoryId, category.data.id);
    await db.$disconnect();
    assert.equal((await as(alice, path)).data.price, 25.5);
    await db.user.update({ where: { id: bob.data.id }, data: { role: 'ADMIN' } });
    assert.equal((await as(bob, '/products')).data.length, 1);
    assert.equal((await as(bob, path, 'PUT', { ...product, price: 30 })).data.price, 30);
    assert.equal((await as(bob, path, 'DELETE')).status, 204);
    assert.deepEqual((await as(alice, '/products')).data, []);
    assert.equal((await as(alice, '/auth/logout', 'POST')).status, 204);
    assert.equal((await as(alice, '/products')).status, 401);
    assert.equal((await request('/auth/login', 'POST', { email: alice.data.email, password: 'wrong' })).status, 401);
    const login = await request('/auth/login', 'POST', { email: alice.data.email, password });
    assert.equal(login.status, 200);
    assert.equal((await as(login, '/auth/me')).data.id, alice.data.id);

    await t.test('automatic import is atomic, private and preserves edits and deletions', async () => {
        const sample = Array.from({ length: 30 }, (_, i) => ({
            id: i + 1, title: 'Product ' + i, price: i + 0.99, description: 'Imported description',
            category: i < 10 ? 'home-decoration' : 'groceries', thumbnail: 'https://cdn.dummyjson.com/test.webp',
        }));
        let feed = [...sample.slice(0, -1), sample[0]];
        let downloads = 0;
        const realFetch = globalThis.fetch;
        t.mock.method(globalThis, 'fetch', (url, options) => {
            if (new URL(url).hostname !== 'dummyjson.com') return realFetch(url, options);
            assert.equal(new URL(url).searchParams.get('limit'), '30');
            downloads++;
            return Promise.resolve(Response.json({ products: feed }));
        });
        const importCatalog = who => as(who, '/catalog/import', 'POST');
        assert.equal((await request('/catalog/import', 'POST')).status, 401);
        assert.equal((await importCatalog(login)).status, 502);
        assert.equal((await as(login, '/products')).data.length, 0);
        feed = sample;
        const results = await Promise.all([importCatalog(login), importCatalog(login)]);
        assert.deepEqual(results.map(r => r.status), [204, 204]);
        const saved = (await as(login, '/products')).data;
        assert.equal(saved.length, 30);
        assert.ok(saved.every(p => p.userId === alice.data.id));
        const first = saved.find(p => p.dummyJsonId === 1);
        assert.equal(first.image, sample[0].thumbnail);
        assert.equal(first.name, sample[0].title);
        assert.equal(first.price, sample[0].price);
        assert.equal(first.description, sample[0].description);
        const ownerCategories = (await as(login, '/categories')).data;
        assert.equal(ownerCategories.find(c => c.id === first.categoryId).name, 'Home decoration');
        const other = await register('other@example.com');
        assert.deepEqual((await as(other, '/products')).data, []);
        assert.equal((await importCatalog(other)).status, 204);
        assert.ok((await as(other, '/products')).data.every(p => p.userId === other.data.id));
        assert.equal((await as(login, '/products/' + first.id, 'PUT', { ...first, name: 'Local edit' })).status, 200);
        const removed = saved.find(p => p.id !== first.id);
        assert.equal((await as(login, '/products/' + removed.id, 'DELETE')).status, 204);
        const before = downloads;
        assert.equal((await importCatalog(login)).status, 204);
        assert.equal(downloads, before);
        assert.equal((await as(login, '/products/' + first.id)).data.name, 'Local edit');
        assert.equal((await as(login, '/products')).data.length, 29);
    });
});
