import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, errorMessage } from '../lib/api';
import type { Category, Product } from '../lib/catalog';

const CatalogContext = createContext<{
    categories: Category[];
    saveProduct: (data: Omit<Product, 'id' | 'userId'>, id?: string) => Promise<Product>;
    removeProduct: (id: string) => Promise<void>;
    saveCategory: (name: string, id?: string) => Promise<void>;
    removeCategory: (id: string) => Promise<void>;
} | null>(null);
export const useCatalog = () => useContext(CatalogContext)!;

export function CatalogData({ children }: { children: ReactNode }) {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [importFailed, setImportFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        let active = true;
        async function load() {
            try {
                await api('/catalog/import', 'POST');
                if (active) setImportFailed(false);
            } catch {
                if (active) setImportFailed(true);
            }
            if (!active) return;
            const rows = await api<Category[]>('/categories');
            if (active) setCategories(rows);
        }
        load()
            .catch(err => { if (active) setError(errorMessage(err)); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [attempt]);

    async function saveProduct(data: Omit<Product, 'id' | 'userId'>, id?: string) {
        const product = await api<Product>(id ? '/products/' + id : '/products', id ? 'PUT' : 'POST', data);
        setCategories(rows => rows.map(category => {
            const products = category.products.filter(item => item.id !== product.id);
            if (category.id === product.categoryId) products.push(product);
            return { ...category, products };
        }));
        return product;
    }
    async function removeProduct(id: string) {
        await api('/products/' + id, 'DELETE');
        setCategories(rows => rows.map(row => ({ ...row, products: row.products.filter(p => p.id !== id) })));
    }
    async function saveCategory(name: string, id?: string) {
        const category = await api<Category>(id ? '/categories/' + id : '/categories', id ? 'PUT' : 'POST', { name });
        setCategories(rows => id ? rows.map(row => row.id === id ? { ...row, name: category.name } : row)
            : [...rows, { ...category, products: [] }]);
    }
    async function removeCategory(id: string) {
        await api('/categories/' + id, 'DELETE');
        setCategories(rows => rows.filter(row => row.id !== id));
    }

    function retry() {
        setError('');
        setLoading(true);
        setAttempt(n => n + 1);
    }
    if (loading) return <p className="app-page-inner" role="status">Loading catalog…</p>;
    if (error) return <div className="app-page-inner"><p role="alert">{error}</p>
        <button className="btn" onClick={retry}>Try again</button></div>;
    return <CatalogContext.Provider value={{ categories, saveProduct, removeProduct, saveCategory, removeCategory }}>
        {importFailed && <div className="app-page-inner" role="status">
            <p>Could not load products from DummyJSON. Your saved catalog is available.</p>
            <button type="button" className="btn btn--secondary" onClick={retry}>Retry import</button>
        </div>}
        {children}
    </CatalogContext.Provider>;
}
