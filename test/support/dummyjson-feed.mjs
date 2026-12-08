// Loaded only by the E2E server. The browser still uses the real catalog API.
const fetchOriginal = globalThis.fetch;
globalThis.fetch = (input, options) => {
    if (new URL(input.url ?? input).origin !== 'https://dummyjson.com') return fetchOriginal(input, options);
    const products = Array.from({ length: 30 }, (_, index) => ({
        id: index + 1, title: 'Sample ' + (index + 1), price: index + 1,
        description: 'Imported item', category: 'groceries', thumbnail: '',
    }));
    return Promise.resolve(Response.json({ products }));
};
