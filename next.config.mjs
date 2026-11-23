const policy = "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self' https://dummyjson.com; img-src 'self' data: https:; base-uri 'none'; object-src 'none'; form-action 'self'";

export default {
    async rewrites() {
        return [{ source: '/index.html', destination: '/' }];
    },
    async headers() {
        if (process.env.NODE_ENV === 'development') return [];
        return [{
            source: '/:path*',
            headers: [{ key: 'Content-Security-Policy', value: policy }],
        }];
    },
};
