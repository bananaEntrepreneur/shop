import Head from 'next/head';
import { useEffect } from 'react';
import { validation } from '../lib/validation.mjs';
import { useCatalog } from './CatalogData';
import { useAuth } from './Auth';
import { findProduct } from '../lib/catalog';
import { ValidatedForm } from './ValidatedForm';

export function ProductForm({ id }: { id?: string }) {
    const { categories: allCategories, saveProduct } = useCatalog();
    const { user } = useAuth();
    const product = findProduct(allCategories, id);
    const missing = Boolean(id && !product);
    useEffect(() => {
        if (missing) location.replace('#/catalog');
    }, [missing]);
    if (missing) return null;

    const categories = allCategories.filter(category => category.userId === (product?.userId ?? user?.id));
    const limits = validation.LIMITS;
    const title = product ? 'Edit product' : 'Add product';

    async function save(values: Record<string, string>) {
        const saved = await saveProduct({
            name: values.name, price: Number(values.price), image: values.image,
            description: values.description, categoryId: values.categoryId,
        }, product?.id);
        location.hash = '/product/' + encodeURIComponent(saved.id);
    }

    return (
        <div className="app-page-inner narrow-page">
            <Head><title>{(product ? 'Edit ' + product.name : title) + ' · Shop'}</title></Head>
            <a href="#/catalog" className="back-link">&larr; Back to catalog</a>
            {categories.length === 0 ? (
                <>
                    <p>Create a category before adding a product.</p>
                    <a className="btn" href="#/categories">Manage categories</a>
                </>
            ) : (
                <>
                    <h2>{title}</h2>
                    <ValidatedForm className="product-form" id="product-form" rules={validation.product} onSave={save}>
                        <label>Name
                            <input type="text" name="name" required maxLength={limits.productName} defaultValue={product?.name} />
                        </label>
                        <label>Price ($)
                            <input type="number" name="price" min="0" step="0.01" required defaultValue={product?.price} />
                        </label>
                        <label>Image URL
                            <input type="url" name="image" maxLength={limits.imageUrl}
                                defaultValue={product?.image} placeholder="https://…" />
                        </label>
                        <label>Description
                            <textarea name="description" maxLength={limits.description} defaultValue={product?.description} />
                        </label>
                        <label>Category
                            <select name="categoryId" defaultValue={product?.categoryId ?? categories[0].id}>
                                {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                            </select>
                        </label>
                        <div className="product-form-actions">
                            <button type="submit" className="btn">{product ? 'Save' : 'Create'}</button>
                            <button type="button" className="btn btn--secondary" onClick={() => { location.hash = '/catalog'; }}>Cancel</button>
                        </div>
                    </ValidatedForm>
                </>
            )}
        </div>
    );
}
