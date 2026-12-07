export interface Product {
    id: string;
    name: string;
    userId: string;
    categoryId: string;
    price: number;
    image: string;
    description: string;
}

export interface Category {
    id: string;
    name: string;
    userId: string;
    user?: { email: string };
    products: Product[];
}

function parsePrice(value: string | null) {
    if (!value) return null;
    const price = Number(value);
    return Number.isFinite(price) && price >= 0 ? price : null;
}

export function filterProducts(categories: Category[], query: URLSearchParams) {
    const selected = query.getAll('category');
    const min = parsePrice(query.get('minPrice'));
    const max = parsePrice(query.get('maxPrice'));
    const term = query.get('q')?.trim().toLowerCase();
    const products = categories
        .filter(category => !selected.length || selected.includes(category.id))
        .flatMap(category => category.products)
        .filter(product => (min === null || product.price >= min) && (max === null || product.price <= max))
        .filter(product => !term || product.name.toLowerCase().includes(term) || product.description.toLowerCase().includes(term));
    const sort = query.get('sort');
    if (sort === 'price-asc') products.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') products.sort((a, b) => b.price - a.price);

    return { products, selected, min, max };
}

export function findProduct(categories: Category[], id?: string) {
    for (const category of categories) {
        const product = category.products.find(item => item.id === id);
        if (product) return { ...product, categoryName: category.name };
    }
    return null;
}
