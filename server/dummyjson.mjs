import { validation } from '../lib/validation.mjs';

const source = 'https://dummyjson.com/products?limit=30&select=title,price,description,category,thumbnail';

export async function loadDummyCatalog() {
    try {
        const response = await fetch(source, { signal: AbortSignal.timeout(15000) });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const { products } = await response.json();
        if (!Array.isArray(products) || products.length !== 30) throw new Error('Expected 30 products');

        const categories = new Map();
        const ids = new Set();
        for (const item of products) {
            const name = item.title.trim();
            const category = item.category.trim().replaceAll('-', ' ');
            const description = item.description.trim();
            const image = item.thumbnail.trim();
            if (!Number.isSafeInteger(item.id) || item.id <= 0 || ids.has(item.id)
                || !Number.isFinite(item.price) || validation.product.price(String(item.price))
                || validation.product.name(name) || validation.category.name(category)
                || validation.product.description(description) || validation.product.image(image)) {
                throw new Error('Invalid product in source catalog');
            }
            ids.add(item.id);
            const categoryName = category[0].toUpperCase() + category.slice(1);
            if (!categories.has(categoryName)) categories.set(categoryName, []);
            categories.get(categoryName).push({ dummyJsonId: item.id, name, price: item.price, description, image });
        }
        return categories;
    } catch (cause) {
        throw Object.assign(new Error('Could not load products from DummyJSON.', { cause }), { status: 502 });
    }
}

// Claim the import inside the same transaction that writes the products.
export async function saveDummyCatalog(tx, userId, categories) {
    const claimed = await tx.user.updateMany({ where: { id: userId, catalogImported: false }, data: { catalogImported: true } });
    if (!claimed.count) return;
    for (const [name, products] of categories) {
        const category = await tx.category.findFirst({ where: { name, userId } })
            ?? await tx.category.create({ data: { name, userId } });
        await tx.product.createMany({ data: products.map(product => ({ ...product, categoryId: category.id, userId })) });
    }
}
