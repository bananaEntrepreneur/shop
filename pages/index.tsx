import dynamic from 'next/dynamic';
import { useSyncExternalStore } from 'react';
import { Header, Footer } from '../components/Layout';
import { Landing } from '../components/Landing';

const CatalogRoutes = dynamic(() => import('../components/CatalogRoutes'), { ssr: false });

function subscribe(onChange: () => void) {
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
}

export default function Shop() {
    const hash = useSyncExternalStore(subscribe, () => location.hash, () => '');
    const path = hash.slice(1).split('?')[0] || '/';
    const landing = path === '/' || path === '/faq' || path === '/about';

    return (
        <>
            <Header />
            <main id="view">
                {landing
                    ? <Landing section={path === '/faq' ? 'faq' : path === '/about' ? 'about' : 'top'} />
                    : <CatalogRoutes hash={hash} />}
            </main>
            <Footer />
        </>
    );
}
