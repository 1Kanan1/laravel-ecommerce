import { useCart } from '@/features/cart/CartContext';
import type { Product } from '@/shared/types/api';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Skeleton } from '@/shared/ui/Skeleton';
import { buttonVariants } from '@/shared/ui/variants';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
    products: Product[];
    loading: boolean;
    addingId: number | null;
    onQuickAdd: (product: Product) => void;
    onClearFilters: () => void;
}

export function ProductGrid({
    products,
    loading,
    addingId,
    onQuickAdd,
    onClearFilters,
}: ProductGridProps) {
    const { busy } = useCart();

    if (loading) {
        return (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                        key={idx}
                        className="overflow-hidden rounded-2xl border border-ink/10 bg-white"
                    >
                        <Skeleton className="aspect-square bg-oat" />
                        <div className="space-y-2.5 p-4">
                            <Skeleton className="h-4 w-2/3 rounded bg-oat" />
                            <Skeleton className="h-3 w-1/3 rounded bg-oat" />
                            <Skeleton className="h-9 w-full rounded-full bg-oat" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <EmptyState
                className="mt-8"
                title="No products match that filter"
                description="Try clearing the search query or switching back to all categories."
                action={
                    <button
                        type="button"
                        onClick={onClearFilters}
                        className={buttonVariants({ variant: 'primary', size: 'sm' })}
                    >
                        Reset filters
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
