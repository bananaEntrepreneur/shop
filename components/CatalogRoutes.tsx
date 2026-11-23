import { useEffect, useRef } from 'react';
import { Catalog } from './Catalog';
import { ProductDetail } from './ProductDetail';
import { matchPath } from '../lib/matchPath';
import { renderCatalog, unmountCatalog } from '../js/main';

function LegacyRoute({ hash }: { hash: string }) {
    const outlet = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (outlet.current) renderCatalog(outlet.current);
    }, [hash]);

    useEffect(() => unmountCatalog, []);

    return <div ref={outlet} />;
}

export default function CatalogRoutes({ hash }: { hash: string }) {
    const [path, search = ''] = hash.slice(1).split('?');
    const product = path === '/product/new' ? null : matchPath('/product/:id', path);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [path]);

    if (path === '/catalog') return <Catalog search={search} />;
    if (product) return <ProductDetail id={product.id} />;
    return <LegacyRoute hash={hash} />;
}
