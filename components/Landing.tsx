import { useEffect } from 'react';
import Head from 'next/head';
import { Carousel } from './Carousel';

const questions = [
    ['How do I place an order?', 'Add a product to your cart, proceed to checkout, and enter your delivery address and payment method.'],
    ['How long does delivery take?', 'Delivery usually takes 4 to 10 business days, depending on your region.'],
    ['Can I return a product?', 'Yes, returns are accepted within 14 days of receiving your order, as long as the item is unused.'],
    ['What payment methods are available?', 'You can pay online by card, or in cash/by card upon delivery.'],
];

function Faq() {
    return (
        <section className="faq" id="faq">
            <h2>Frequently Asked Questions</h2>
            <div className="faq-list">
                {questions.map(([question, answer]) => (
                    <details className="faq-item" key={question}>
                        <summary>{question}</summary>
                        <p>{answer}</p>
                    </details>
                ))}
            </div>
        </section>
    );
}

function About() {
    const features = [
        ['Quality', 'Every product is checked before it reaches you.'],
        ['Fast delivery', 'Orders ship within 24 hours.'],
        ['Secure payment', 'Your data and payments are always protected.'],
    ];

    return (
        <section className="about" id="about">
            <h2>About Shop</h2>
            <p className="about-text">Shop is a curated store for people who care about quality and simplicity. We pick every product ourselves and ship it fast, wherever you are.</p>
            <div className="about-features">
                {features.map(([title, text]) => (
                    <div className="about-feature" key={title}>
                        <h3>{title}</h3>
                        <p>{text}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}

const titles = { top: 'Shop', faq: 'FAQ · Shop', about: 'About · Shop' };

export function Landing({ section }: { section: keyof typeof titles }) {
    useEffect(() => {
        if (section === 'top') window.scrollTo(0, 0);
        else document.getElementById(section)?.scrollIntoView();
    }, [section]);

    return (
        <>
            <Head><title>{titles[section]}</title></Head>
            <section className="hero" id="top">
                <h1>Find what you need</h1>
                <p>High-quality products with delivery across country</p>
                <a href="#/catalog" className="btn">Browse Catalog</a>
            </section>
            <Carousel />
            <Faq />
            <About />
        </>
    );
}
