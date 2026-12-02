const API_BASE: string = import.meta.env.VITE_API_URL ?? '';

export class ApiError extends Error {
    status: number;
    errors: Record<string, string[]>;

    constructor(message: string, status: number, errors: Record<string, string[]> = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errors = errors;
    }
}

export interface ApiRequestOptions extends RequestInit {
    csrf?: boolean;
}

function getCookie(name: string): string | null {
    const prefix = `${name}=`;
    const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith(prefix));

    if (!match) return null;

    const rawValue = match.slice(prefix.length);
    try {
        return decodeURIComponent(rawValue);
    } catch {
        return rawValue;
    }
}

export async function ensureCsrfCookie(signal?: AbortSignal | null): Promise<void> {
    const response = await fetch(`${API_BASE}/sanctum/csrf-cookie`, {
        credentials: 'include',
        signal,
    });

    if (!response.ok) {
        throw new ApiError('Unable to initialize session security token.', response.status);
    }
}

export function extractErrorMessage(err: unknown, fallback: string): string {
    if (err instanceof ApiError || err instanceof Error) {
        return err.message || fallback;
    }
    return fallback;
}

export function isAbortError(err: unknown): boolean {
    return err instanceof DOMException && err.name === 'AbortError';
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
    const { csrf = false, headers: inputHeaders, ...fetchOptions } = options;

    if (csrf) {
        await ensureCsrfCookie(fetchOptions.signal);
    }

    const headers = new Headers(inputHeaders);
    if (!headers.has('Accept')) {
        headers.set('Accept', 'application/json');
    }
    if (fetchOptions.body && !(fetchOptions.body instanceof FormData) && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    const xsrfToken = getCookie('XSRF-TOKEN');
    if (xsrfToken) {
        headers.set('X-XSRF-TOKEN', xsrfToken);
    }

    const response = await fetch(`${API_BASE}${path}`, {
        credentials: 'include',
        ...fetchOptions,
        headers,
    });

    if (response.status === 204) {
        return null as T;
    }

    const rawBody = await response.text();
    let data: unknown = null;
    if (rawBody.length > 0) {
        try {
            data = JSON.parse(rawBody);
        } catch {
            if (response.ok) {
                throw new ApiError('Unexpected response from server.', response.status);
            }
        }
    }

    if (!response.ok) {
        const errorBody =
            data && typeof data === 'object'
                ? (data as { message?: string; errors?: Record<string, string[]> })
                : null;
        throw new ApiError(
            errorBody?.message ?? `Request failed (${response.status})`,
            response.status,
            errorBody?.errors ?? {},
        );
    }

    return data as T;
}
