import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useCart } from '@/features/cart/CartContext';
import { apiRequest, extractErrorMessage, isAbortError } from '@/shared/api/client';
import type { Category, PaginatedResponse, PaginationMeta, Product } from '@/shared/types/api';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { CatalogToolbar } from './CatalogToolbar';
import { HeroShowcaseCard } from './HeroShowcaseCard';
import { PaginationBar } from './PaginationBar';
import { ProductGrid } from './ProductGrid';
import { StoreHero } from './StoreHero';

interface StorefrontPageProps {
    categories: Category[];
    onOpenCommand: () => void;
}

function parsePageParam(raw: string | null): number {
    const parsed = Number(raw);
    return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}

export function StorefrontPage({ categories, onOpenCommand }: StorefrontPageProps) {
    const [searchParams, setSearchParams] = useSearchParams();
    const { addItem, busy } = useCart();
    const catalogRef = useRef<HTMLElement>(null);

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
    const [actionError, setActionError] = useState<string | null>(null);
    const [addingId, setAddingId] = useState<number | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError(null);
        setActionError(null);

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

    function scrollToCatalog(smooth: boolean) {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const behavior: ScrollBehavior = smooth && !reduceMotion ? 'smooth' : 'instant';
        window.requestAnimationFrame(() => {
            catalogRef.current?.scrollIntoView({ behavior });
        });
    }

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
        scrollToCatalog(false);
    }

    function clearAllFilters() {
        setSearchInput('');
        setSearchParams(new URLSearchParams());
    }

    async function handleQuickAdd(product: Product) {
        setActionError(null);
        setAddingId(product.id);
        try {
            await addItem(product, 1);
        } catch (err) {
            setActionError(extractErrorMessage(err, 'Could not add item to cart.'));
        } finally {
            setAddingId(null);
        }
    }

    const showcaseProducts = featuredProducts.length > 0 ? featuredProducts : products;

    return (
        <div>
            <StoreHero
                firstCategory={categories[0]}
                onBrowseCategory={(slug) => {
                    updateFilter({ category: slug });
                    scrollToCatalog(true);
                }}
                onOpenCommand={onOpenCommand}
                showcase={
                    <HeroShowcaseCard
                        products={showcaseProducts}
                        loading={loading}
                        filtered={isFiltered}
                        busy={busy}
                        addingId={addingId}
                        onQuickAdd={(product) => void handleQuickAdd(product)}
                    />
                }
            />

            <section
                ref={catalogRef}
                id="catalog"
                className="mx-auto max-w-6xl scroll-mt-16 px-4 py-12 sm:px-6 lg:py-16"
            >
                <CatalogToolbar
                    categories={categories}
                    categorySlug={categorySlug}
                    searchQuery={searchQuery}
                    searchInput={searchInput}
                    meta={meta}
                    onSearchInputChange={setSearchInput}
                    onSearchSubmit={() => updateFilter({ search: searchInput })}
                    onClearSearch={clearSearchOnly}
                    onSelectCategory={(slug) => updateFilter({ category: slug })}
                />

                {error && <AlertBanner message={error} className="mt-6" />}
                {actionError && <AlertBanner message={actionError} className="mt-6" />}

                <ProductGrid
                    products={products}
                    loading={loading}
                    busy={busy}
                    addingId={addingId}
                    onQuickAdd={(item) => void handleQuickAdd(item)}
                    onClearFilters={clearAllFilters}
                />

                {meta && (
                    <PaginationBar
                        meta={meta}
                        onPageChange={(nextPage) => updateFilter({ page: nextPage })}
                    />
                )}
            </section>
        </div>
    );
}
