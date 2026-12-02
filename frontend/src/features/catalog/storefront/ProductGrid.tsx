import type { Product } from '@/shared/types/api';
import { EmptyState } from '@/shared/ui/EmptyState';
import { buttonVariants } from '@/shared/ui/variants';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
    products: Product[];
    loading: boolean;
    busy: boolean;
    addingId: number | null;
    onQuickAdd: (product: Product) => void;
    onClearFilters: () => void;
}

export function ProductGrid({
    products,
    loading,
    busy,
    addingId,
    onQuickAdd,
    onClearFilters,
}: ProductGridProps) {
    if (loading) {
        return (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                    <div
                        key={index}
                        className="overflow-hidden rounded-2xl border border-ink/8 bg-white p-4"
                    >
                        <div className="aspect-square animate-pulse rounded-xl bg-paper-alt" />
                        <div className="mt-4 h-4 w-2/3 animate-pulse rounded bg-paper-alt" />
                        <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-paper-alt" />
                    </div>
                ))}
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <EmptyState
                className="mt-10"
                title="No matching products"
                description="Try clearing your search term or switching to another category."
                action={
                    <button
                        type="button"
                        onClick={onClearFilters}
                        className={buttonVariants({ variant: 'primary', size: 'sm' })}
                    >
                        Show all products
                    </button>
                }
            />
        );
    }

    return (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => (
                <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    busy={busy}
                    adding={addingId === product.id}
                    onQuickAdd={onQuickAdd}
                />
            ))}
        </div>
    );
}
