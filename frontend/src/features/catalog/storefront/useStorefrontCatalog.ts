import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { apiRequest, extractErrorMessage, isAbortError } from '@/shared/api/client';
import type { PaginatedResponse, PaginationMeta, Product } from '@/shared/types/api';

function parsePageParam(raw: string | null): number {
    const parsed = Number(raw);
    return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}

export function useStorefrontCatalog() {
    const [searchParams, setSearchParams] = useSearchParams();

    const categorySlug = searchParams.get('category') ?? '';
    const searchQuery = searchParams.get('search') ?? '';
    const page = parsePageParam(searchParams.get('page'));
    const isFiltered = Boolean(categorySlug || searchQuery);

    const [searchInput, setSearchInput] = useState(searchQuery);
    const [syncedQuery, setSyncedQuery] = useState(searchQuery);
    if (syncedQuery !== searchQuery) {
        setSyncedQuery(searchQuery);
        setSearchInput(searchQuery);
    }

    const [products, setProducts] = useState<Product[]>([]);
    const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
    const [meta, setMeta] = useState<PaginationMeta | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError(null);

        const params = new URLSearchParams();
        if (categorySlug) params.set('category', categorySlug);
        if (searchQuery) params.set('search', searchQuery);
        params.set('page', String(page));
        params.set('per_page', '12');

        apiRequest<PaginatedResponse<Product>>(`/api/products?${params.toString()}`, {
            signal: controller.signal,
        })
            .then((response) => {
                setProducts(response.data);
                setMeta(response.meta);
                if (!categorySlug && !searchQuery && page === 1 && response.data.length > 0) {
                    setFeaturedProducts(response.data.slice(0, 3));
                }
            })
            .catch((err) => {
                if (!isAbortError(err)) {
                    setError(extractErrorMessage(err, 'Unable to load catalog.'));
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [categorySlug, searchQuery, page]);

    function updateFilter(next: { category?: string; search?: string; page?: number }) {
        const params = new URLSearchParams(searchParams);
        if (next.category !== undefined) {
            if (next.category) params.set('category', next.category);
            else params.delete('category');
            params.delete('page');
        }
        if (next.search !== undefined) {
            if (next.search.trim()) params.set('search', next.search.trim());
            else params.delete('search');
            params.delete('page');
        }
        if (next.page !== undefined) {
            if (next.page > 1) params.set('page', String(next.page));
            else params.delete('page');
        }
        setSearchParams(params);
    }

    function clearSearchOnly() {
        setSearchInput('');
        const params = new URLSearchParams(searchParams);
        params.delete('search');
        params.delete('page');
        setSearchParams(params);
    }

    function clearAllFilters() {
        setSearchInput('');
        setSearchParams(new URLSearchParams());
    }

    return {
        categorySlug,
        searchQuery,
        searchInput,
        setSearchInput,
        page,
        isFiltered,
        products,
        showcaseProducts: featuredProducts.length > 0 ? featuredProducts : products,
        meta,
        loading,
        error,
        updateFilter,
        clearSearchOnly,
        clearAllFilters,
    };
}
