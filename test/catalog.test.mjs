import assert from 'node:assert/strict';
import test from 'node:test';
import { filterProducts } from '../lib/catalog.ts';

test('catalog filters from the URL', () => {
    const categories = [
        { id: 'home', products: [{ price: 0 }, { price: 12 }] },
        { id: 'tech', products: [{ price: 67 }] },
        { id: 'clothing', products: [{ price: 29 }] },
    ];
    const prices = search => filterProducts(categories, new URLSearchParams(search)).products.map(p => p.price);

    assert.deepEqual(prices(''), [0, 12, 67, 29]);
    assert.deepEqual(prices('category=home'), [0, 12]);
    assert.deepEqual(prices('category=home&category=tech'), [0, 12, 67]);
    assert.deepEqual(prices('minPrice=12&maxPrice=29'), [12, 29]);
    assert.deepEqual(prices('minPrice=abc&maxPrice=-5'), [0, 12, 67, 29]);
    assert.equal(filterProducts(categories, new URLSearchParams('minPrice=0')).min, 0);
    assert.deepEqual(prices('category=home&maxPrice=0'), [0]);
});

test('search matches name and description in Cyrillic and sorts the filtered prices', () => {
    const categories = [{ id: 'a', products: [
        { name: 'Чайник', description: 'Сталь', price: 30 },
        { name: 'Чашка', description: 'Для чая', price: 10 },
        { name: 'Кофейник', description: 'Стекло', price: 20 },
    ] }];
    const query = new URLSearchParams({ q: '  ЧА  ', sort: 'price-asc' });
    assert.deepEqual(filterProducts(categories, query).products.map(p => p.price), [10, 30]);
    query.set('q', 'СТАЛЬ');
    assert.deepEqual(filterProducts(categories, query).products.map(p => p.price), [30]);
});
