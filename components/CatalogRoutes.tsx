import { useEffect, useRef } from 'react';
import { renderCatalog, unmountCatalog } from '../js/main';

export default function CatalogRoutes({ hash }: { hash: string }) {
    const outlet = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (outlet.current) renderCatalog(outlet.current);
    }, [hash]);

    useEffect(() => unmountCatalog, []);

    return <div ref={outlet} />;
}
