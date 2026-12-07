export class ApiError extends Error {
    constructor(public status: number, message: string) { super(message); }
}

export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    const response = await fetch('/api' + path, {
        method, cache: 'no-store', credentials: 'same-origin',
        headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!response.ok) {
        if (response.status === 401 && !path.startsWith('/auth/')) window.dispatchEvent(new Event('session-expired'));
        const result = await response.json().catch(() => null);
        throw new ApiError(response.status, result?.error ?? 'The request failed.');
    }
    return response.status === 204 ? undefined as T : response.json();
}

export const errorMessage = (error: unknown) =>
    error instanceof ApiError ? error.message : 'Could not reach the server. Please try again.';
