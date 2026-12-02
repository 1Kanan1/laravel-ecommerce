import { AnimatePresence, motion } from 'motion/react';
import { Link } from 'react-router';
import { formatMoney } from '@/shared/lib/format';
import type { Product } from '@/shared/types/api';
import { ProductArtwork } from '@/shared/ui/ProductArtwork';
import { buttonVariants } from '@/shared/ui/variants';

interface HeroFeaturedProductProps {
    product: Product;
    idPrefix: string;
    disabled: boolean;
    adding: boolean;
    onQuickAdd: (product: Product) => void;
}

export function HeroFeaturedProduct({
    product,
    idPrefix,
    disabled,
    adding,
    onQuickAdd,
}: HeroFeaturedProductProps) {
    const soldOut = product.stock_quantity === 0;

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={product.id}
                id={`${idPrefix}-panel`}
                role="tabpanel"
                aria-labelledby={`${idPrefix}-tab-${product.id}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="grid sm:grid-cols-12"
            >
                <Link
                    to={`/products/${product.url_slug}`}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="block aspect-4/3 overflow-hidden border-b border-ink/10 sm:col-span-6 sm:aspect-auto sm:border-r sm:border-b-0"
                >
                    <ProductArtwork product={product} eager />
                </Link>

                <div className="flex flex-col justify-between p-5 sm:col-span-6">
                    <div>
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-ink-muted">
                            <span>{product.category?.name ?? 'Catalog'}</span>
                            <span
                                className={`tabular-nums ${soldOut ? 'text-danger' : 'text-moss'}`}
                            >
                                {soldOut ? 'Sold out' : `${product.stock_quantity} in stock`}
                            </span>
                        </div>

                        <Link
                            to={`/products/${product.url_slug}`}
                            className="mt-2 block text-lg font-medium tracking-[-0.02em] text-ink hover:text-accent"
                        >
                            {product.name}
                        </Link>

                        {product.description && (
                            <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-ink-muted">
                                {product.description}
                            </p>
                        )}
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-ink/10 pt-4">
                        <span className="font-mono tabular-nums text-base font-medium text-ink">
                            {formatMoney(product.price_cents)}
                        </span>
                        <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            disabled={disabled || soldOut}
                            onClick={() => onQuickAdd(product)}
                            className={buttonVariants({
                                variant: 'accent',
                                size: 'xs',
                                class: 'px-4',
                            })}
                        >
                            {soldOut ? 'Sold out' : adding ? 'Adding…' : 'Add to cart'}
                        </motion.button>
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
