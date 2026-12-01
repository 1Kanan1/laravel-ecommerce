import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router';
import { formatMoney } from '@/shared/lib/format';
import type { Product } from '@/shared/types/api';
import { buttonVariants } from '@/shared/ui/variants';
import { ProductArtwork } from './ProductArtwork';

interface HeroShowcaseCardProps {
    products: Product[];
    loading: boolean;
    busy: boolean;
    addingId: number | null;
    onQuickAdd: (product: Product) => void;
}

export function HeroShowcaseCard({
    products,
    loading,
    busy,
    addingId,
    onQuickAdd,
}: HeroShowcaseCardProps) {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const tabs = products.slice(0, 3);
    const active = tabs[selectedIndex] ?? tabs[0];

    return (
        <div className="hero-atmosphere rounded-2xl border border-ink/10 p-4 sm:p-6">
            <div className="overflow-hidden rounded-xl border border-ink/12 bg-white/95 shadow-[0_24px_60px_rgb(38_37_30/0.16)] backdrop-blur-sm">
                <div className="flex items-center justify-between gap-3 border-b border-ink/10 bg-paper/90 px-3.5 py-2.5">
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
                                const isCurrent = idx === selectedIndex;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isCurrent}
                                        onClick={() => setSelectedIndex(idx)}
                                        className={`relative isolate shrink-0 rounded-full px-2.5 py-1 font-mono text-[11px] transition-colors ${
                                            isCurrent
                                                ? 'text-paper'
                                                : 'text-ink-muted hover:text-ink'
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
                </div>

                {active ? (
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={active.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.18, ease: 'easeOut' }}
                            className="grid sm:grid-cols-12"
                        >
                            <Link
                                to={`/products/${active.url_slug}`}
                                className="block aspect-4/3 overflow-hidden border-b border-ink/10 sm:col-span-6 sm:aspect-auto sm:border-r sm:border-b-0"
                            >
                                <ProductArtwork product={active} />
                            </Link>

                            <div className="flex flex-col justify-between p-5 sm:col-span-6">
                                <div>
                                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-ink-muted">
                                        <span>{active.category?.name ?? 'Catalog'}</span>
                                        <span className="tabular-nums text-moss">
                                            {active.stock_quantity > 0
                                                ? `${active.stock_quantity} in stock`
                                                : 'Sold out'}
                                        </span>
                                    </div>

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
                                </div>

                                <div className="mt-5 flex items-center justify-between gap-3 border-t border-ink/10 pt-4">
                                    <span className="font-mono tabular-nums text-base font-medium text-ink">
                                        {formatMoney(active.price_cents)}
                                    </span>
                                    <motion.button
                                        type="button"
                                        whileTap={{ scale: 0.96 }}
                                        disabled={
                                            busy ||
                                            addingId === active.id ||
                                            active.stock_quantity === 0
                                        }
                                        onClick={() => onQuickAdd(active)}
                                        className={buttonVariants({ variant: 'accent', size: 'xs', class: 'px-4' })}
                                    >
                                        {addingId === active.id ? 'Adding…' : 'Add to cart'}
                                    </motion.button>
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                ) : loading ? (
                    <div className="h-64 animate-pulse bg-paper-alt" />
                ) : (
                    <div className="flex h-64 flex-col items-center justify-center p-6 text-center">
                        <p className="font-mono text-xs text-ink-muted uppercase">Catalog empty</p>
                        <p className="mt-1.5 max-w-xs text-sm text-ink">
                            Add an active product in Store admin or re-run the database seeder.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
