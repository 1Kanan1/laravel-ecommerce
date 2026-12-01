import { useEffect, useState } from 'react';
import { ApiError, apiRequest } from '@/shared/api/client';
import type { Product, ResourceResponse } from '@/shared/types/api';

export function useProductDetail(productSlug: string | undefined) {
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!productSlug) return;
        let cancelled = false;
        setLoading(true);
        setNotFound(false);
        setError(null);

        apiRequest<ResourceResponse<Product>>(`/api/products/${encodeURIComponent(productSlug)}`)
            .then((response) => {
                if (cancelled) return;
                setProduct(response.data);
                if (response.data.url_slug !== productSlug) {
                    window.history.replaceState(null, '', `/products/${response.data.url_slug}`);
                }
            })
            .catch((err) => {
                if (cancelled) return;
                if (err instanceof ApiError && err.status === 404) {
                    setNotFound(true);
                } else {
                    setError(err instanceof Error ? err.message : 'Failed to load product.');
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [productSlug]);

    return { product, loading, notFound, error, setError };
}
