import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { useFetch } from '@/shared/lib/useFetch';
import type { PaginatedResponse, Product } from '@/shared/types/api';

function parsePageParam(raw: string | null): number {
    const parsed = Number(raw);
    return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}

export function useStorefrontCatalog() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);

    const categorySlug = searchParams.get('category') ?? '';
    const searchQuery = searchParams.get('search') ?? '';
    const page = parsePageParam(searchParams.get('page'));
    const isFiltered = Boolean(categorySlug || searchQuery);

    const params = new URLSearchParams({ page: String(page), per_page: '12' });
    if (categorySlug) params.set('category', categorySlug);
    if (searchQuery) params.set('search', searchQuery);

    const { data, loading, error } = useFetch<PaginatedResponse<Product>>(
        `/api/products?${params.toString()}`,
        {
            fallbackError: 'Unable to load catalog.',
            onSuccess(response) {
                if (!categorySlug && !searchQuery && page === 1 && response.data.length > 0) {
                    setFeaturedProducts(response.data.slice(0, 3));
                }
            },
        },
    );

    const products = data?.data ?? [];

    function updateFilter(next: { category?: string; search?: string; page?: number }) {
        const nextParams = new URLSearchParams(searchParams);
        if (next.category !== undefined) {
            if (next.category) nextParams.set('category', next.category);
            else nextParams.delete('category');
            nextParams.delete('page');
        }
        if (next.search !== undefined) {
            if (next.search.trim()) nextParams.set('search', next.search.trim());
            else nextParams.delete('search');
            nextParams.delete('page');
        }
        if (next.page !== undefined) {
            if (next.page > 1) nextParams.set('page', String(next.page));
            else nextParams.delete('page');
        }
        setSearchParams(nextParams);
    }

    function clearSearchOnly() {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete('search');
        nextParams.delete('page');
        setSearchParams(nextParams);
    }

    return {
        categorySlug,
        searchQuery,
        page,
        isFiltered,
        products,
        showcaseProducts: featuredProducts.length > 0 ? featuredProducts : products,
        meta: data?.meta ?? null,
        loading,
        error,
        updateFilter,
        clearSearchOnly,
        clearAllFilters: () => setSearchParams(new URLSearchParams()),
    };
}
