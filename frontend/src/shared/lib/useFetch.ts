import { useEffect, useEffectEvent, useState } from 'react';
import { ApiError, apiRequest, extractErrorMessage, isAbortError } from '@/shared/api/client';

interface UseFetchOptions<T> {
    fallbackError?: string;
    debounceMs?: number;
    keepPreviousData?: boolean;
    onSuccess?: (data: T) => void;
}

export function useFetch<T>(url: string | null, options: UseFetchOptions<T> = {}) {
    const {
        fallbackError = 'Request failed.',
        debounceMs = 0,
        keepPreviousData = false,
        onSuccess,
    } = options;

    const [state, setState] = useState<{
        url: string | null;
        data: T | null;
        error: string | null;
        status: number | null;
        loading: boolean;
    }>({ url, data: null, error: null, status: null, loading: Boolean(url) });

    const handleSuccess = useEffectEvent((data: T) => onSuccess?.(data));

    useEffect(() => {
        if (!url) {
            setState({ url: null, data: null, error: null, status: null, loading: false });
            return;
        }

        const controller = new AbortController();
        setState((prev) => ({
            url,
            data: keepPreviousData || prev.url === url ? prev.data : null,
            error: null,
            status: null,
            loading: true,
        }));

        const run = () => {
            apiRequest<T>(url, { signal: controller.signal })
                .then((data) => {
                    setState({ url, data, error: null, status: null, loading: false });
                    handleSuccess(data);
                })
                .catch((err) => {
                    if (isAbortError(err)) return;
                    setState({
                        url,
                        data: null,
                        error: extractErrorMessage(err, fallbackError),
                        status: err instanceof ApiError ? err.status : null,
                        loading: false,
                    });
                });
        };

        const timer = debounceMs > 0 ? window.setTimeout(run, debounceMs) : undefined;
        if (timer === undefined) run();

        return () => {
            if (timer !== undefined) window.clearTimeout(timer);
            controller.abort();
        };
    }, [url, debounceMs, fallbackError, keepPreviousData]);

    const stale = state.url !== url;
    return {
        data: stale && !keepPreviousData ? null : state.data,
        loading: Boolean(url) && (state.loading || stale),
        error: stale ? null : state.error,
        status: stale ? null : state.status,
    };
}
