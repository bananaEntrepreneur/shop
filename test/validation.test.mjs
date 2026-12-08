import assert from 'node:assert/strict';
import test from 'node:test';
import { validation } from '../lib/validation.mjs';

test('price allows free and fractional products and rejects invalid amounts', () => {
    for (const price of ['0', '0.01', '19.99']) assert.equal(validation.product.price(price), '');
    for (const price of ['', '-0.01', 'NaN', 'Infinity', '12 USD']) assert.ok(validation.product.price(price));
});

test('image is optional and accepts only complete HTTPS URLs within the length limit', () => {
    for (const image of ['', 'https://example.test/item.jpg']) assert.equal(validation.product.image(image), '');
    for (const image of ['/item.jpg', 'http://example.test/item.jpg', 'https://example.test/' + 'a'.repeat(2048)]) {
        assert.ok(validation.product.image(image));
    }
});

test('product names, category names and descriptions enforce their field boundaries', () => {
    for (const [rule, limit, required] of [
        [validation.product.name, 120, true],
        [validation.category.name, 60, true],
        [validation.product.description, 2000, false],
    ]) {
        assert.equal(Boolean(rule('')), required);
        assert.equal(rule('a'.repeat(limit)), '');
        assert.ok(rule('a'.repeat(limit + 1)));
    }
});
