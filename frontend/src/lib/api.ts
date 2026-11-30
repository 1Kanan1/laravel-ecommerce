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

function getCookie(name: string): string | null {
    const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith(`${name}=`));

    return match ? decodeURIComponent(match.split('=')[1]) : null;
}

export async function ensureCsrfCookie(): Promise<void> {
    await fetch(`${API_BASE}/sanctum/csrf-cookie`, {
        credentials: 'include',
    });
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers as Record<string, string> | undefined),
    };

    const xsrfToken = getCookie('XSRF-TOKEN');
    if (xsrfToken) {
        headers['X-XSRF-TOKEN'] = xsrfToken;
    }

    const response = await fetch(`${API_BASE}${path}`, {
        credentials: 'include',
        ...options,
        headers,
    });

    const data = response.status === 204 ? null : await response.json().catch(() => null);

    if (!response.ok) {
        throw new ApiError(
            data?.message ?? `Request failed (${response.status})`,
            response.status,
            data?.errors ?? {},
        );
    }

    return data as T;
}
