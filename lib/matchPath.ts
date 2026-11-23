function decode(value: string) {
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
}

export function matchPath(pattern: string, path: string): Record<string, string> | null {
    if (pattern === '*') return {};

    const patternParts = pattern.split('/');
    const pathParts = path.split('/');
    if (patternParts.length !== pathParts.length) return null;

    const params: Record<string, string> = {};
    for (let i = 0; i < patternParts.length; i++) {
        if (patternParts[i].startsWith(':')) {
            params[patternParts[i].slice(1)] = decode(pathParts[i]);
        } else if (patternParts[i] !== pathParts[i]) {
            return null;
        }
    }
    return params;
}
