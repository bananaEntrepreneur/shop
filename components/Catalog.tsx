import Head from 'next/head';
import { filterProducts, type Category, type Product } from '../lib/catalog';
import { store } from '../js/main';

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

function ProductCard({ product }: { product: Product }) {
    return (
        <a className="product-card" href={'#/product/' + encodeURIComponent(product.id)}>
            <img loading="lazy" src={product.image || store.DEFAULT_IMAGE} alt={product.name} />
            <div className="product-info">
                <h3>{product.name}</h3>
                <p className="product-price">{product.price} $</p>
            </div>
        </a>
    );
}

export function Catalog({ search }: { search: string }) {
    const categories: Category[] = store.getCategories();
    const { products, ...filters } = filterProducts(categories, new URLSearchParams(search));

    return (
        <div className="app-page-inner catalog-page">
            <Head><title>Catalog · Shop</title></Head>
            <CatalogFilters categories={categories} {...filters} />
            <div className="catalog-main">
                <div className="catalog-toolbar">
                    <h2>Catalog</h2>
                    <p className="catalog-count">{products.length} {products.length === 1 ? 'product' : 'products'}</p>
                    <a className="btn" href="#/product/new">+ Add product</a>
                </div>
                <div className="product-grid">
                    {products.length ? products.map(product => <ProductCard key={product.id} product={product} />)
                        : <p className="catalog-empty">No products match your filters.</p>}
                </div>
            </div>
        </div>
    );
}
