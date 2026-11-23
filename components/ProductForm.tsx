import Head from 'next/head';
import { useEffect } from 'react';
import { store, validation } from '../js/main';
import type { Category, Product } from '../lib/catalog';
import { ValidatedForm } from './ValidatedForm';

export function ProductForm({ id }: { id?: string }) {
    const product: (Product & { categoryId: string }) | null = id ? store.getProduct(id) : null;
    const missing = Boolean(id && !product);
    useEffect(() => {
        if (missing) location.replace('#/catalog');
    }, [missing]);
    if (missing) return null;

    const categories: Category[] = store.getCategories();
    const limits = validation.LIMITS;
    const title = product ? 'Edit product' : 'Add product';

    function save(values: Record<string, string>) {
        const data = {
            name: values.name,
            price: Number(values.price),
            image: values.image || store.DEFAULT_IMAGE,
            description: values.description,
        };
        const saved = product
            ? store.updateProduct(product.id, { ...data, categoryId: values.categoryId })
            : store.addProduct(values.categoryId, data);
        if (saved) location.hash = '/product/' + encodeURIComponent(saved.id);
    }

    return (
        <div className="app-page-inner narrow-page">
            <Head><title>{(product ? 'Edit ' + product.name : title) + ' · Shop'}</title></Head>
            <a href="#/catalog" className="back-link">&larr; Cancel</a>
            {categories.length === 0 ? (
                <>
                    <p>You need a category before adding a product.</p>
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
                                defaultValue={product?.image} placeholder={store.DEFAULT_IMAGE} />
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
                            <a className="btn btn--secondary" href="#/catalog">Cancel</a>
                        </div>
                    </ValidatedForm>
                </>
            )}
        </div>
    );
}
