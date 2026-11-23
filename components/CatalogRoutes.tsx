import Head from 'next/head';
import { useEffect } from 'react';
import { Catalog } from './Catalog';
import { Categories } from './Categories';
import { ProductDetail } from './ProductDetail';
import { ProductForm } from './ProductForm';
import { matchPath } from '../lib/matchPath';

export default function CatalogRoutes({ hash }: { hash: string }) {
    const [path, search = ''] = hash.slice(1).split('?');

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [path]);

    if (path === '/catalog') return <Catalog search={search} />;
    if (path === '/categories') return <Categories />;
    if (path === '/product/new') return <ProductForm key={path} />;
    const edit = matchPath('/product/:id/edit', path);
    if (edit) return <ProductForm key={path} id={edit.id} />;
    const product = matchPath('/product/:id', path);
    if (product) return <ProductDetail id={product.id} />;

    return (
        <div className="app-page-inner narrow-page">
            <Head><title>Page not found · Shop</title></Head>
            <h2>Page not found</h2>
            <p>There is nothing at this address.</p>
            <a className="btn" href="#/">Go to the home page</a>
        </div>
    );
}
