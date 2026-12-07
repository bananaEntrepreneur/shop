import Head from 'next/head';
import { useEffect } from 'react';
import { findProduct } from '../lib/catalog';
import { useCatalog } from './CatalogData';
import { DeleteButton } from './DeleteButton';

export function ProductDetail({ id }: { id: string }) {
    const { categories, removeProduct } = useCatalog();
    const product = findProduct(categories, id);
    const missing = product === null;

    useEffect(() => {
        if (missing) location.replace('#/catalog');
    }, [missing]);

    if (!product) return null;

    return (
        <div className="app-page-inner">
            <Head><title>{product.name + ' · Shop'}</title></Head>
            <a href="#/catalog" className="back-link">&larr; Back to catalog</a>
            <article className="product-detail">
                {product.image && <img src={product.image} alt={product.name} />}
                <div className="product-detail-info">
                    <p className="product-detail-category">{product.categoryName}</p>
                    <h2>{product.name}</h2>
                    <p className="product-price">{product.price} $</p>
                    <p className="product-detail-description">{product.description}</p>
                    <div className="product-detail-actions">
                        <a className="btn" href={'#/product/' + encodeURIComponent(id) + '/edit'}>Edit</a>
                        <DeleteButton title={product.name} message="This product will be removed from the catalog." remove={async () => {
                            await removeProduct(id);
                            location.hash = '/catalog';
                        }} />
                    </div>
                </div>
            </article>
        </div>
    );
}
