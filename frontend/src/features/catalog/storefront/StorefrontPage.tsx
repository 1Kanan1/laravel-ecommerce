import { useRef, useState } from 'react';
import { useCart } from '@/features/cart/CartContext';
import { extractErrorMessage } from '@/shared/api/client';
import type { Category, Product } from '@/shared/types/api';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { CatalogToolbar } from './CatalogToolbar';
import { HeroShowcaseCard } from './HeroShowcaseCard';
import { PaginationBar } from './PaginationBar';
import { ProductGrid } from './ProductGrid';
import { StoreHero } from './StoreHero';
import { useStorefrontCatalog } from './useStorefrontCatalog';

interface StorefrontPageProps {
    categories: Category[];
    onOpenCommand: () => void;
}

export function StorefrontPage({ categories, onOpenCommand }: StorefrontPageProps) {
    const { addItem, busy } = useCart();
    const catalogRef = useRef<HTMLElement>(null);
    const catalog = useStorefrontCatalog();

    const [actionError, setActionError] = useState<string | null>(null);
    const [addingId, setAddingId] = useState<number | null>(null);

    const filterSignature = `${catalog.categorySlug}|${catalog.searchQuery}|${catalog.page}`;
    const [prevSignature, setPrevSignature] = useState(filterSignature);
    if (prevSignature !== filterSignature) {
        setPrevSignature(filterSignature);
        setActionError(null);
    }

    function scrollToCatalog(smooth: boolean) {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const behavior: ScrollBehavior = smooth && !reduceMotion ? 'smooth' : 'instant';
        window.requestAnimationFrame(() => {
            catalogRef.current?.scrollIntoView({ behavior });
        });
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

    return (
        <div>
            <StoreHero
                firstCategory={categories[0]}
                onBrowseCategory={(slug) => {
                    catalog.updateFilter({ category: slug });
                    scrollToCatalog(true);
                }}
                onOpenCommand={onOpenCommand}
                showcase={
                    <HeroShowcaseCard
                        products={catalog.showcaseProducts}
                        loading={catalog.loading}
                        filtered={catalog.isFiltered}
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
                    categorySlug={catalog.categorySlug}
                    searchQuery={catalog.searchQuery}
                    searchInput={catalog.searchInput}
                    meta={catalog.meta}
                    onSearchInputChange={catalog.setSearchInput}
                    onSearchSubmit={() => catalog.updateFilter({ search: catalog.searchInput })}
                    onClearSearch={() => {
                        catalog.clearSearchOnly();
                        scrollToCatalog(false);
                    }}
                    onSelectCategory={(slug) => catalog.updateFilter({ category: slug })}
                />

                {catalog.error && <AlertBanner message={catalog.error} className="mt-6" />}
                {actionError && <AlertBanner message={actionError} className="mt-6" />}

                <ProductGrid
                    products={catalog.products}
                    loading={catalog.loading}
                    busy={busy}
                    addingId={addingId}
                    onQuickAdd={(item) => void handleQuickAdd(item)}
                    onClearFilters={catalog.clearAllFilters}
                />

                {catalog.meta && (
                    <PaginationBar
                        meta={catalog.meta}
                        onPageChange={(nextPage) => catalog.updateFilter({ page: nextPage })}
                    />
                )}
            </section>
        </div>
    );
}
