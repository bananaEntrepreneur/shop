import Head from 'next/head';
import { useEffect } from 'react';
import type { Product } from '../lib/catalog';
import { store } from '../js/main';

export function ProductDetail({ id }: { id: string }) {
    const product: (Product & { categoryName: string }) | null = store.getProduct(id);
    const missing = product === null;

    useEffect(() => {
        if (missing) location.replace('#/catalog');
    }, [missing]);

    if (!product) return null;

    const deleteProduct = () => {
        if (confirm(`Delete "${product.name}"?`)) {
            store.deleteProduct(id);
            location.hash = '/catalog';
        }
    };

    return (
        <div className="app-page-inner">
            <Head><title>{product.name + ' · Shop'}</title></Head>
            <a href="#/catalog" className="back-link">&larr; Back to catalog</a>
            <article className="product-detail">
                <img src={product.image || store.DEFAULT_IMAGE} alt={product.name} />
                <div className="product-detail-info">
                    <p className="product-detail-category">{product.categoryName}</p>
                    <h2>{product.name}</h2>
                    <p className="product-price">{product.price} $</p>
                    <p className="product-detail-description">{product.description}</p>
                    <div className="product-detail-actions">
                        <a className="btn" href={'#/product/' + encodeURIComponent(id) + '/edit'}>Edit</a>
                        <button type="button" className="btn btn--danger" id="delete-product" onClick={deleteProduct}>Delete</button>
                    </div>
                </div>
            </article>
        </div>
    );
}
