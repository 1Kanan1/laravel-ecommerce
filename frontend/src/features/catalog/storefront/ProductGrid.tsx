import { motion } from 'motion/react';
import { Link } from 'react-router';
import { useCart } from '@/features/cart/CartContext';
import { formatMoney } from '@/shared/lib/format';
import type { Product } from '@/shared/types/api';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ProductArtwork } from '@/shared/ui/ProductArtwork';
import { Skeleton } from '@/shared/ui/Skeleton';
import { StockStatus } from '@/shared/ui/StockStatus';
import { buttonVariants } from '@/shared/ui/variants';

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
            {products.map((product, index) => {
                const soldOut = product.stock_quantity === 0;
                const adding = addingId === product.id;

                return (
                    <motion.article
                        key={product.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 0.28,
                            delay: Math.min(index * 0.04, 0.2),
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white transition-colors hover:border-ink/25"
                    >
                        <Link
                            to={`/products/${product.url_slug}`}
                            tabIndex={-1}
                            aria-hidden="true"
                            className="relative aspect-square overflow-hidden border-b border-ink/8 bg-paper-alt"
                        >
                            <ProductArtwork
                                product={product}
                                className="transition-transform duration-300 ease-out group-hover:scale-[1.025]"
                            />
                        </Link>

                        <section className="flex flex-1 flex-col p-4">
                            <header className="flex items-start justify-between gap-3">
                                <Link
                                    to={`/products/${product.url_slug}`}
                                    className="text-[15px] font-medium tracking-[-0.015em] text-ink transition-colors group-hover:text-accent"
                                >
                                    {product.name}
                                </Link>
                                <span className="shrink-0 font-mono tabular-nums text-sm text-ink">
                                    {formatMoney(product.price_cents)}
                                </span>
                            </header>

                            <p className="mt-1.5 font-mono text-[11px] text-ink-muted">
                                {product.category?.name ?? 'Catalog'} ·{' '}
                                <StockStatus
                                    quantity={product.stock_quantity}
                                    soldOutLabel="0 available"
                                />
                            </p>

                            <footer className="mt-4">
                                <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.97 }}
                                    disabled={busy || adding || soldOut}
                                    onClick={() => onQuickAdd(product)}
                                    className={buttonVariants({
                                        variant: 'subtle',
                                        size: 'xs',
                                        fullWidth: true,
                                    })}
                                >
                                    {soldOut ? 'Sold out' : adding ? 'Adding…' : 'Add to cart'}
                                </motion.button>
                            </footer>
                        </section>
                    </motion.article>
                );
            })}
        </div>
    );
}
