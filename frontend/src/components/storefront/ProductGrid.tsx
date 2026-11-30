import type { Product } from '../../types/api';
import { EmptyState } from '../ui/EmptyState';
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
                    <div key={index} className="space-y-3">
                        <div className="aspect-[4/5] animate-pulse rounded-xl bg-[#f4f4f0]" />
                        <div className="h-4 w-2/3 animate-pulse rounded bg-[#f4f4f0]" />
                        <div className="h-4 w-1/4 animate-pulse rounded bg-[#f4f4f0]" />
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
                        className="rounded-md bg-[#121212] px-4 py-2 text-sm font-semibold text-white"
                    >
                        Show all products
                    </button>
                }
            />
        );
    }

    return (
        <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
                <ProductCard
                    key={product.id}
                    product={product}
                    busy={busy}
                    adding={addingId === product.id}
                    onQuickAdd={onQuickAdd}
                />
            ))}
        </div>
    );
}
