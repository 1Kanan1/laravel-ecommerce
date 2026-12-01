import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useCart } from '@/features/cart/CartContext';
import { ApiError, apiRequest } from '@/shared/api/client';
import type { Category, PaginatedResponse, PaginationMeta, Product } from '@/shared/types/api';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { CatalogToolbar } from './CatalogToolbar';
import { PaginationBar } from './PaginationBar';
import { ProductGrid } from './ProductGrid';
import { StoreHero } from './StoreHero';

interface StorefrontPageProps {
    categories: Category[];
    onOpenCommand: () => void;
}

export function StorefrontPage({ categories, onOpenCommand }: StorefrontPageProps) {
    const [searchParams, setSearchParams] = useSearchParams();
    const { addItem, busy } = useCart();

    const categorySlug = searchParams.get('category') ?? '';
    const searchQuery = searchParams.get('search') ?? '';
    const page = Number(searchParams.get('page') ?? '1') || 1;

    const [searchInput, setSearchInput] = useState(searchQuery);
    const [products, setProducts] = useState<Product[]>([]);
    const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
    const [meta, setMeta] = useState<PaginationMeta | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const [addingId, setAddingId] = useState<number | null>(null);

    useEffect(() => {
        setSearchInput(searchQuery);
    }, [searchQuery]);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(null);

        const params = new URLSearchParams();
        if (categorySlug) params.set('category', categorySlug);
        if (searchQuery) params.set('search', searchQuery);
        params.set('page', String(page));
        params.set('per_page', '12');

        apiRequest<PaginatedResponse<Product>>(`/api/products?${params.toString()}`)
            .then((response) => {
                if (cancelled) return;
                setProducts(response.data);
                setMeta(response.meta);
                if (!categorySlug && !searchQuery && page === 1 && response.data.length > 0) {
                    setFeaturedProducts(response.data.slice(0, 3));
                }
            })
            .catch((err: Error) => {
                if (!cancelled) setError(err.message);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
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
        window.requestAnimationFrame(() => {
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'instant' });
        });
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
            setActionError(err instanceof ApiError ? err.message : 'Could not add item to cart.');
        } finally {
            setAddingId(null);
        }
    }

    const activeCategory = categories.find((c) => c.slug === categorySlug);

    return (
        <div>
            <StoreHero
                featuredProducts={featuredProducts.length > 0 ? featuredProducts : products}
                loading={loading}
                firstCategory={categories[0]}
                busy={busy}
                addingId={addingId}
                onBrowseCategory={(slug) => {
                    updateFilter({ category: slug });
                    window.requestAnimationFrame(() => {
                        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                    });
                }}
                onQuickAdd={(product) => void handleQuickAdd(product)}
                onOpenCommand={onOpenCommand}
            />

            <section id="catalog" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-12 sm:px-6 lg:py-16">
                <CatalogToolbar
                    categories={categories}
                    activeCategory={activeCategory}
                    categorySlug={categorySlug}
                    searchQuery={searchQuery}
                    searchInput={searchInput}
                    meta={meta}
                    onSearchInputChange={setSearchInput}
                    onSearchSubmit={() => updateFilter({ search: searchInput })}
                    onClearSearch={clearSearchOnly}
                    onSelectCategory={(slug) => updateFilter({ category: slug })}
                />

                {(error || actionError) && (
                    <AlertBanner message={error ?? actionError ?? ''} className="mt-6" />
                )}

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
