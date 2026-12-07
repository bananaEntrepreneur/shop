import Head from 'next/head';
import { useState } from 'react';
import { validation } from '../lib/validation.mjs';
import { useCatalog } from './CatalogData';
import { useAuth } from './Auth';
import { DeleteButton } from './DeleteButton';
import type { Category } from '../lib/catalog';
import { ValidatedForm } from './ValidatedForm';

function CategoryNameForm({ category, onSave }: { category?: Category; onSave: (name: string) => Promise<void> }) {
    const [name, setName] = useState(category?.name ?? '');

    return (
        <ValidatedForm id={category ? undefined : 'add-category-form'}
            className={category ? 'category-rename-form' : 'category-form'} rules={validation.category}
            onSave={async values => {
                await onSave(values.name);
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
    const { categories, saveCategory, removeCategory } = useCatalog();
    const { user } = useAuth();

    return (
        <div className="app-page-inner narrow-page">
            <Head><title>Categories · Shop</title></Head>
            <a href="#/catalog" className="back-link">&larr; Back to catalog</a>
            <h2>Manage categories</h2>
            <CategoryNameForm onSave={saveCategory} />
            {categories.length ? (
                <ul className="category-list">
                    {categories.map(category => (
                        <li className="category-row" key={category.id} data-id={category.id}>
                            <CategoryNameForm key={category.name} category={category} onSave={name => saveCategory(name, category.id)} />
                            {user?.role === 'ADMIN' && <small>{category.user?.email ?? user.email}</small>}
                            <span className="category-count">
                                Products: {category.products.length}
                            </span>
                            <DeleteButton title={category.name} message={'Products that will also be deleted: ' + category.products.length}
                                remove={() => removeCategory(category.id)} />
                        </li>
                    ))}
                </ul>
            ) : <p>No categories yet.</p>}
        </div>
    );
}
