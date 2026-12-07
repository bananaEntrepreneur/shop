import { AuthProvider } from '../components/Auth';
import type { AppProps } from 'next/app';
import '../css/variables.css';
import '../css/base.css';
import '../css/header.css';
import '../css/hero.css';
import '../css/carousel.css';
import '../css/catalog.css';
import '../css/faq.css';
import '../css/about.css';
import '../css/footer.css';

export default function ShopApp({ Component, pageProps }: AppProps) {
    return <AuthProvider><Component {...pageProps} /></AuthProvider>;
}
