import type { Category } from './catalog';

export async function loadProducts(): Promise<Category[]> {
    const response = await fetch('https://dummyjson.com/products?limit=0&select=title,price,description,category,thumbnail', {
        signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error('Product request failed');

    const data: unknown = await response.json();
    if (!data || typeof data !== 'object' || !('products' in data) || !Array.isArray(data.products)) {
        throw new Error('Invalid product list');
    }

    const categories = new Map<string, Category>();
    const ids = new Set<number>();
    for (const item of data.products) {
        if (!item || !Number.isSafeInteger(item.id) || item.id <= 0 || ids.has(item.id)
            || typeof item.title !== 'string' || !item.title.trim()
            || typeof item.category !== 'string' || !item.category.trim()
            || !Number.isFinite(item.price) || item.price < 0) {
            throw new Error('Invalid product');
        }
        ids.add(item.id);

        const slug = item.category.trim();
        let category = categories.get(slug);
        if (!category) {
            const name = slug.replaceAll('-', ' ');
            category = { id: slug, name: name[0].toUpperCase() + name.slice(1), products: [] };
            categories.set(slug, category);
        }
        category.products.push({
            id: String(item.id),
            name: item.title,
            price: item.price,
            description: typeof item.description === 'string' ? item.description : '',
            image: typeof item.thumbnail === 'string' ? item.thumbnail : '',
        });
    }
    return Array.from(categories.values());
}
