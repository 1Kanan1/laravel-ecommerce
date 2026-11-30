import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { CatalogToolbar } from '../components/storefront/CatalogToolbar';
import { PaginationBar } from '../components/storefront/PaginationBar';
import { ProductGrid } from '../components/storefront/ProductGrid';
import { StoreHero } from '../components/storefront/StoreHero';
import { AlertBanner } from '../components/ui/AlertBanner';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ApiError, apiRequest } from '../lib/api';
import type { Category, PaginatedResponse, PaginationMeta, Product } from '../types/api';

interface StorefrontPageProps {
    categories: Category[];
}

export function StorefrontPage({ categories }: StorefrontPageProps) {
    const [searchParams, setSearchParams] = useSearchParams();
    const { user } = useAuth();
    const { addItem, busy } = useCart();
    const navigate = useNavigate();

    const categorySlug = searchParams.get('category') ?? '';
    const searchQuery = searchParams.get('search') ?? '';
    const page = Number(searchParams.get('page') ?? '1') || 1;

    const [searchInput, setSearchInput] = useState(searchQuery);
    const [products, setProducts] = useState<Product[]>([]);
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

    function clearFilters() {
        setSearchInput('');
        setSearchParams(new URLSearchParams());
    }

    async function handleQuickAdd(product: Product) {
        setActionError(null);
        if (!user) {
            navigate('/login');
            return;
        }
        setAddingId(product.id);
        try {
            await addItem(product.id, 1);
        } catch (err) {
            setActionError(err instanceof ApiError ? err.message : 'Could not add item to cart.');
        } finally {
            setAddingId(null);
        }
    }

    const activeCategory = categories.find((c) => c.slug === categorySlug);
    const isHome = !categorySlug && !searchQuery && page === 1;

    return (
        <div>
            {isHome && (
                <StoreHero
                    featured={products[0]}
                    firstCategory={categories[0]}
                    busy={busy}
                    addingId={addingId}
                    onBrowseCategory={(slug) => updateFilter({ category: slug })}
                    onQuickAdd={(product) => void handleQuickAdd(product)}
                />
            )}

            <section id="catalog" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
                <CatalogToolbar
                    categories={categories}
                    activeCategory={activeCategory}
                    categorySlug={categorySlug}
                    searchQuery={searchQuery}
                    searchInput={searchInput}
                    meta={meta}
                    onSearchInputChange={setSearchInput}
                    onSearchSubmit={() => updateFilter({ search: searchInput })}
                    onSelectCategory={(slug) => updateFilter({ category: slug })}
                    onClearFilters={clearFilters}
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
                    onClearFilters={clearFilters}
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
