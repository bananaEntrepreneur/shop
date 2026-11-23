export interface Product {
    id: string;
    name: string;
    price: number;
    image: string;
    description: string;
}

export interface Category {
    id: string;
    name: string;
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
    const products = categories
        .filter(category => !selected.length || selected.includes(category.id))
        .flatMap(category => category.products)
        .filter(product => (min === null || product.price >= min) && (max === null || product.price <= max));

    return { products, selected, min, max };
}
