import { motion } from 'motion/react';
import { Link } from 'react-router';
import { formatMoney } from '@/shared/lib/format';
import type { Product } from '@/shared/types/api';
import { ProductArtwork } from '@/shared/ui/ProductArtwork';
import { StockStatus } from '@/shared/ui/StockStatus';
import { buttonVariants } from '@/shared/ui/variants';

interface ProductCardProps {
    product: Product;
    index: number;
    busy: boolean;
    adding: boolean;
    onQuickAdd: (product: Product) => void;
}

export function ProductCard({ product, index, busy, adding, onQuickAdd }: ProductCardProps) {
    const soldOut = product.stock_quantity === 0;

    return (
        <motion.article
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
                    <StockStatus quantity={product.stock_quantity} soldOutLabel="0 available" />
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
}
