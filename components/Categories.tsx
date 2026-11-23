import Head from 'next/head';
import { useState } from 'react';
import { store, validation } from '../js/main';
import type { Category } from '../lib/catalog';
import { ValidatedForm } from './ValidatedForm';

function CategoryNameForm({ category, onSave }: { category?: Category; onSave: (name: string) => void }) {
    const [name, setName] = useState(category?.name ?? '');

    return (
        <ValidatedForm id={category ? undefined : 'add-category-form'}
            className={category ? 'category-rename-form' : 'category-form'} rules={validation.category}
            onSave={values => {
                onSave(values.name);
                setName(category ? values.name : '');
            }}>
            <input type="text" name="name" value={name} onChange={event => setName(event.target.value)}
                aria-label={category ? 'Rename ' + category.name : 'New category name'}
                placeholder={category ? undefined : 'New category name'} maxLength={validation.LIMITS.categoryName} required />
            <button type="submit" className={category ? 'btn btn--secondary' : 'btn'}>{category ? 'Save' : 'Add'}</button>
        </ValidatedForm>
    );
}

export function Categories() {
    const [categories, setCategories] = useState<Category[]>(() => store.getCategories());

    function saveName(name: string, category?: Category) {
        if (category) store.updateCategory(category.id, name);
        else store.addCategory(name);
        setCategories(store.getCategories());
    }

    function removeCategory(id: string) {
        const category: Category | null = store.getCategory(id);
        if (category) {
            const count = category.products.length;
            const message = count ? `Delete "${category.name}" and its ${count} product(s)?` : `Delete "${category.name}"?`;
            if (!confirm(message)) return;
            store.deleteCategory(id);
        }
        setCategories(store.getCategories());
    }

    return (
        <div className="app-page-inner narrow-page">
            <Head><title>Categories · Shop</title></Head>
            <a href="#/catalog" className="back-link">&larr; Back to catalog</a>
            <h2>Manage categories</h2>
            <CategoryNameForm onSave={saveName} />
            {categories.length ? (
                <ul className="category-list">
                    {categories.map(category => (
                        <li className="category-row" key={category.id} data-id={category.id}>
                            <CategoryNameForm key={category.name} category={category} onSave={name => saveName(name, category)} />
                            <span className="category-count">
                                {category.products.length} {category.products.length === 1 ? 'product' : 'products'}
                            </span>
                            <button type="button" className="btn btn--danger category-delete"
                                onClick={() => removeCategory(category.id)}>Delete</button>
                        </li>
                    ))}
                </ul>
            ) : <p>No categories yet.</p>}
        </div>
    );
}
