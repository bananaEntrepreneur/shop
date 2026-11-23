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
