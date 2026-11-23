import { useEffect, useState } from 'react';
import { Icon } from './Icon';

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
    return (
        <ul>
            <li><a href="#/catalog" onClick={onNavigate}>Catalog</a></li>
            <li><a href="#/faq" onClick={onNavigate}>FAQ</a></li>
            <li><a href="#/about" onClick={onNavigate}>About</a></li>
        </ul>
    );
}

export function Header() {
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem('theme');
        if (saved) document.documentElement.dataset.theme = saved;
    }, []);

    function toggleTheme() {
        const root = document.documentElement;
        const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        root.dataset.theme = theme;
        localStorage.setItem('theme', theme);
    }

    return (
        <header>
            <nav id="main-nav" aria-label="Main" className={menuOpen ? 'nav-open' : undefined}>
                <NavLinks onNavigate={() => setMenuOpen(false)} />
            </nav>
            <a href="#/" className="logo" onClick={() => setMenuOpen(false)}>Shop</a>
            <div className="header-actions">
                <button id="theme-toggle" className="icon-btn" aria-label="Toggle dark theme" onClick={toggleTheme}>
                    <Icon name="sun" /><Icon name="moon" />
                </button>
                <button id="menu-toggle" className="menu-icon" aria-label="Menu" aria-expanded={menuOpen}
                    aria-controls="main-nav" onClick={() => setMenuOpen(open => !open)}>
                    <span /><span /><span />
                </button>
            </div>
        </header>
    );
}

export function Footer() {
    return (
        <footer>
            <div className="footer-content">
                <div className="footer-brand">
                    <p className="footer-logo">Shop</p>
                    <p>Quality products, delivered fast.</p>
                </div>
                <nav className="footer-nav" aria-label="Footer"><NavLinks /></nav>
                <div className="footer-social">
                    <a href="https://instagram.com" target="_blank" rel="noopener">Instagram</a>
                    <a href="https://t.me" target="_blank" rel="noopener">Telegram</a>
                </div>
            </div>
            <p className="footer-copyright">&copy; {new Date().getFullYear()} Shop. All rights reserved.</p>
        </footer>
    );
}
