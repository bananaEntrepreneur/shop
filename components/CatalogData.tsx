import { useEffect, useState, type ReactNode } from 'react';
import { store } from '../js/main';
import { loadProducts } from '../lib/loadProducts';

export function CatalogData({ children }: { children: ReactNode }) {
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

    useEffect(() => {
        if (status !== 'loading') return;
        let active = true;
        store.initialize(loadProducts).then(
            () => { if (active) setStatus('ready'); },
            () => { if (active) setStatus('error'); },
        );
        return () => { active = false; };
    }, [status]);

    if (status === 'ready') return children;
    return (
        <div className="app-page-inner">
            {status === 'loading' ? <p role="status">Loading catalog…</p> : (
                <>
                    <p role="alert">Could not load the catalog.</p>
                    <button type="button" className="btn" onClick={() => setStatus('loading')}>Try again</button>
                </>
            )}
        </div>
    );
}
