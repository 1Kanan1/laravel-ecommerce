import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { ApiError, apiRequest, extractErrorMessage, isAbortError } from '@/shared/api/client';
import type { Product, ResourceResponse } from '@/shared/types/api';

export function useProductDetail(productSlug: string | undefined) {
    const navigate = useNavigate();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!productSlug) {
            setProduct(null);
            setNotFound(true);
            setError(null);
            setLoading(false);
            return;
        }

        const controller = new AbortController();
        setProduct(null);
        setLoading(true);
        setNotFound(false);
        setError(null);

        apiRequest<ResourceResponse<Product>>(`/api/products/${encodeURIComponent(productSlug)}`, {
            signal: controller.signal,
        })
            .then((response) => {
                setProduct(response.data);
                if (response.data.url_slug !== productSlug) {
                    navigate(`/products/${response.data.url_slug}`, { replace: true });
                }
            })
            .catch((err) => {
                if (isAbortError(err)) return;
                if (err instanceof ApiError && err.status === 404) {
                    setNotFound(true);
                } else {
                    setError(extractErrorMessage(err, 'Failed to load product.'));
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [productSlug, navigate]);

    return { product, loading, notFound, error };
}
