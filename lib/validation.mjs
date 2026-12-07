const LIMITS = { categoryName: 60, productName: 120, description: 2000, imageUrl: 2048 };

function text(value, label, max, required = false) {
    if (required && !value) return label + ' is required.';
    return value.length > max ? label + ' must be ' + max + ' characters or fewer.' : '';
}

function price(value) {
    if (!value || !Number.isFinite(Number(value)) || Number(value) < 0) return 'Enter a price of zero or more.';
    return '';
}

function image(value) {
    const message = text(value, 'Image URL', LIMITS.imageUrl);
    if (!value || message) return message;
    try {
        if (new URL(value).protocol === 'https:') return '';
    } catch { /* Invalid URL */ }
    return 'Enter a full HTTPS URL for the image.';
}

export const validation = {
    LIMITS,
    product: {
        name: value => text(value, 'Name', LIMITS.productName, true),
        price, image,
        description: value => text(value, 'Description', LIMITS.description),
    },
    category: { name: value => text(value, 'Category', LIMITS.categoryName, true) },
};
