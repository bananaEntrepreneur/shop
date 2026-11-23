import Head from 'next/head';
import { useEffect } from 'react';
import { CatalogData } from './CatalogData';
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

    const edit = matchPath('/product/:id/edit', path);
    const product = matchPath('/product/:id', path);
    let page;
    if (path === '/catalog') page = <Catalog search={search} />;
    else if (path === '/categories') page = <Categories />;
    else if (path === '/product/new') page = <ProductForm key={path} />;
    else if (edit) page = <ProductForm key={path} id={edit.id} />;
    else if (product) page = <ProductDetail id={product.id} />;

    if (page) return <CatalogData>{page}</CatalogData>;

    return (
        <div className="app-page-inner narrow-page">
            <Head><title>Page not found · Shop</title></Head>
            <h2>Page not found</h2>
            <p>There is nothing at this address.</p>
            <a className="btn" href="#/">Go to the home page</a>
        </div>
    );
}
