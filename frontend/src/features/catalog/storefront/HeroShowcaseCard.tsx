import { AnimatePresence, motion } from 'motion/react';
import { useId, useState } from 'react';
import { Link } from 'react-router';
import { useCart } from '@/features/cart/CartContext';
import { formatMoney } from '@/shared/lib/format';
import { useTablistKeys } from '@/shared/lib/useTablistKeys';
import type { Product } from '@/shared/types/api';
import { ProductArtwork } from '@/shared/ui/ProductArtwork';
import { Skeleton } from '@/shared/ui/Skeleton';
import { StockStatus } from '@/shared/ui/StockStatus';
import { buttonVariants } from '@/shared/ui/variants';

interface HeroShowcaseCardProps {
    products: Product[];
    loading: boolean;
    filtered: boolean;
    addingId: number | null;
    onQuickAdd: (product: Product) => void;
}

export function HeroShowcaseCard({
    products,
    loading,
    filtered,
    addingId,
    onQuickAdd,
}: HeroShowcaseCardProps) {
    const { busy } = useCart();
    const idPrefix = useId();
    const [selectedIndex, setSelectedIndex] = useState(0);

    const tabs = products.slice(0, 3);
    const activeIndex = tabs.length > 0 ? Math.min(selectedIndex, tabs.length - 1) : 0;
    const active = tabs[activeIndex];
    const soldOut = active?.stock_quantity === 0;
    const { setTabRef, onKeyDown } = useTablistKeys(tabs, (_, index) => setSelectedIndex(index));

    return (
        <aside
            aria-label="Featured products"
            className="hero-atmosphere rounded-2xl border border-ink/10 p-4 sm:p-6"
        >
            <div className="overflow-hidden rounded-xl border border-ink/12 bg-white/95 shadow-[0_24px_60px_rgb(38_37_30/0.16)] backdrop-blur-sm">
                <header className="flex items-center justify-between gap-3 border-b border-ink/10 bg-paper/90 px-3.5 py-2.5">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="size-2.5 rounded-full bg-ink/15" />
                        <span className="size-2.5 rounded-full bg-ink/15" />
                        <span className="size-2.5 rounded-full bg-ink/15" />
                    </div>

                    {tabs.length > 0 && (
                        <div
                            role="tablist"
                            aria-label="Featured items"
                            className="flex items-center gap-1 overflow-x-auto"
                        >
                            {tabs.map((item, idx) => {
                                const isCurrent = idx === activeIndex;
                                return (
                                    <button
                                        key={item.id}
                                        ref={setTabRef(idx)}
                                        id={`${idPrefix}-tab-${item.id}`}
                                        type="button"
                                        role="tab"
                                        tabIndex={isCurrent ? 0 : -1}
                                        aria-selected={isCurrent}
                                        aria-controls={`${idPrefix}-panel`}
                                        onClick={() => setSelectedIndex(idx)}
                                        onKeyDown={(event) => onKeyDown(event, idx)}
                                        className={`relative isolate shrink-0 rounded-full px-2.5 py-1 font-mono text-[11px] transition-colors ${
                                            isCurrent ? 'text-paper' : 'text-ink-muted hover:text-ink'
                                        }`}
                                    >
                                        {isCurrent && (
                                            <motion.span
                                                layoutId="hero-tab-pill"
                                                transition={{
                                                    type: 'spring',
                                                    stiffness: 420,
                                                    damping: 32,
                                                }}
                                                className="absolute inset-0 z-0 rounded-full bg-ink"
                                            />
                                        )}
                                        <span className="relative z-10">
                                            0{idx + 1} · {item.slug.split('-')[0]}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </header>

                {active ? (
                    <AnimatePresence mode="wait">
                        <motion.article
                            key={active.id}
                            id={`${idPrefix}-panel`}
                            role="tabpanel"
                            aria-labelledby={`${idPrefix}-tab-${active.id}`}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.18, ease: 'easeOut' }}
                            className="grid sm:grid-cols-12"
                        >
                            <Link
                                to={`/products/${active.url_slug}`}
                                tabIndex={-1}
                                aria-hidden="true"
                                className="block aspect-4/3 overflow-hidden border-b border-ink/10 sm:col-span-6 sm:aspect-auto sm:border-r sm:border-b-0"
                            >
                                <ProductArtwork product={active} eager />
                            </Link>

                            <section className="flex flex-col justify-between p-5 sm:col-span-6">
                                <header>
                                    <p className="flex items-center justify-between gap-2 font-mono text-[11px] text-ink-muted">
                                        <span>{active.category?.name ?? 'Catalog'}</span>
                                        <StockStatus quantity={active.stock_quantity} />
                                    </p>

                                    <Link
                                        to={`/products/${active.url_slug}`}
                                        className="mt-2 block text-lg font-medium tracking-[-0.02em] text-ink hover:text-accent"
                                    >
                                        {active.name}
                                    </Link>

                                    {active.description && (
                                        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-ink-muted">
                                            {active.description}
                                        </p>
                                    )}
                                </header>

                                <footer className="mt-5 flex items-center justify-between gap-3 border-t border-ink/10 pt-4">
                                    <span className="font-mono tabular-nums text-base font-medium text-ink">
                                        {formatMoney(active.price_cents)}
                                    </span>
                                    <motion.button
                                        type="button"
                                        whileTap={{ scale: 0.96 }}
                                        disabled={busy || addingId === active.id || soldOut}
                                        onClick={() => onQuickAdd(active)}
                                        className={buttonVariants({
                                            variant: 'accent',
                                            size: 'xs',
                                            class: 'px-4',
                                        })}
                                    >
                                        {soldOut
                                            ? 'Sold out'
                                            : addingId === active.id
                                              ? 'Adding…'
                                              : 'Add to cart'}
                                    </motion.button>
                                </footer>
                            </section>
                        </motion.article>
                    </AnimatePresence>
                ) : loading ? (
                    <Skeleton className="h-64 bg-paper-alt" />
                ) : (
                    <section className="flex h-64 flex-col items-center justify-center p-6 text-center">
                        <p className="font-mono text-xs text-ink-muted uppercase">
                            {filtered ? 'No matching items' : 'Catalog empty'}
                        </p>
                        <p className="mt-1.5 max-w-xs text-sm text-ink">
                            {filtered
                                ? 'Clear your active filter or search term to see featured products.'
                                : 'Add an active product in Store admin or re-run the database seeder.'}
                        </p>
                    </section>
                )}
            </div>
        </aside>
    );
}
