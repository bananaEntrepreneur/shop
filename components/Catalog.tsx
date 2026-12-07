import Head from 'next/head';
import { filterProducts, type Category, type Product } from '../lib/catalog';
import { useEffect, useRef, useState } from 'react';
import { useCatalog } from './CatalogData';
import { DeleteButton } from './DeleteButton';
import { useAuth } from './Auth';

function applyFilters(form: HTMLFormElement | null) {
    if (!form) return;
    const query = new URLSearchParams();
    for (const [name, value] of new FormData(form)) {
        if (typeof value === 'string' && value !== '') query.append(name, value);
    }
    const search = query.toString();
    location.hash = search ? '/catalog?' + search : '/catalog';
}

function PriceBound({ name, value }: { name: 'minPrice' | 'maxPrice'; value: number | null }) {
    const minimum = name === 'minPrice';

    return (
        <input type="number" name={name} min="0" step="any" placeholder={minimum ? 'Min' : 'Max'}
            aria-label={minimum ? 'Minimum price' : 'Maximum price'} defaultValue={value ?? ''}
            onKeyDown={event => {
                if (event.key === 'Enter') {
                    event.preventDefault();
                    event.currentTarget.blur();
                }
            }}
            onBlur={event => {
                const input = event.currentTarget;
                if (!input.validity.valid) input.value = '';
                if (input.value !== (value?.toString() ?? '')) applyFilters(input.form);
            }} />
    );
}

type Filters = Pick<ReturnType<typeof filterProducts>, 'selected' | 'min' | 'max'>;

function CatalogFilters({ categories, selected, min, max }: Filters & { categories: Category[] }) {
    return (
        <form className="catalog-sidebar" id="filters" onSubmit={event => {
            event.preventDefault();
            applyFilters(event.currentTarget);
        }}>
            <div className="filter-group">
                <h3>Category</h3>
                {categories.length ? categories.map(category => (
                    <label className="filter-checkbox" key={category.id}>
                        <input key={String(selected.includes(category.id))} type="checkbox" name="category" value={category.id} defaultChecked={selected.includes(category.id)}
                            onChange={event => applyFilters(event.currentTarget.form)} />
                        {category.name}
                    </label>
                )) : <p className="filter-empty">No categories yet.</p>}
            </div>
            <div className="filter-group">
                <h3>Price</h3>
                <div className="price-range">
                    <PriceBound key={'min-' + min} name="minPrice" value={min} />
                    <span>&ndash;</span>
                    <PriceBound key={'max-' + max} name="maxPrice" value={max} />
                </div>
            </div>
            {(selected.length > 0 || min !== null || max !== null) && <a href="#/catalog" className="filter-reset">Reset filters</a>}
            <a href="#/categories" className="filter-manage-link">Manage categories</a>
        </form>
    );
}

function ProductCard({ product, category }: { product: Product; category: Category }) {
    const { removeProduct } = useCatalog();
    const { user } = useAuth();
    const path = '#/product/' + encodeURIComponent(product.id);
    return (
        <article className="product-card">
            <a href={path}>
                {product.image && <img loading="lazy" src={product.image} alt="" />}
                <p className="product-detail-category">{category.name}</p>
                <div className="product-info">
                    <h3>{product.name}</h3>
                    <p className="product-price">{product.price} $</p>
                </div>
            </a>
            <p className="card-description">{product.description}</p>
            {user?.role === 'ADMIN' && <small>{category.user?.email ?? user.email}</small>}
            <div className="card-actions">
                <a className="back-link" href={path + '/edit'}>Edit</a>
                <DeleteButton title={product.name} message="This product will be removed from the catalog." remove={() => removeProduct(product.id)} />
            </div>
        </article>
    );
}

export function Catalog({ search }: { search: string }) {
    const { categories } = useCatalog();
    const [input, setInput] = useState('');
    const [term, setTerm] = useState('');
    const [sort, setSort] = useState('');
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    useEffect(() => {
        timer.current = setTimeout(() => setTerm(input), 500);
        return () => { if (timer.current !== null) clearTimeout(timer.current); };
    }, [input]);
    const query = new URLSearchParams(search);
    query.set('q', term);
    query.set('sort', sort);
    const { products, ...filters } = filterProducts(categories, query);
    const byId = new Map(categories.map(category => [category.id, category]));
    const hasProducts = categories.some(category => category.products.length);

    return (
        <div className="app-page-inner catalog-page">
            <Head><title>Catalog · Shop</title></Head>
            <CatalogFilters categories={categories} {...filters} />
            <div className="catalog-main">
                <div className="catalog-toolbar">
                    <h2>Catalog</h2>
                    <p className="catalog-count">{products.length} {products.length === 1 ? 'product' : 'products'}</p>
                    <a className="btn" href="#/product/new">Add product</a>
                </div>
                <div className="catalog-search">
                    <label>Search<input type="search" value={input} placeholder="Name or description"
                        onChange={event => setInput(event.target.value)} /></label>
                    <label>Sort by<select value={sort} onChange={event => setSort(event.target.value)}>
                        <option value="">Default</option><option value="price-asc">Price: low to high</option>
                        <option value="price-desc">Price: high to low</option></select></label>
                </div>
                <div className="product-grid">
                    {products.length ? products.map(product => <ProductCard key={product.id} product={product} category={byId.get(product.categoryId)!} />)
                        : <p className="catalog-empty">{hasProducts || term.trim() ? 'No results found' : 'No products yet.'}</p>}
                </div>
            </div>
        </div>
    );
}
