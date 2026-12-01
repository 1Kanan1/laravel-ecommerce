import { motion } from 'motion/react';
import type { Category, Product } from '@/shared/types/api';
import { ArrowRightIcon, SearchIcon } from '@/shared/ui/Icons';
import { buttonVariants } from '@/shared/ui/variants';
import { HeroShowcaseCard } from './HeroShowcaseCard';

interface StoreHeroProps {
    featuredProducts: Product[];
    loading: boolean;
    firstCategory?: Category;
    busy: boolean;
    addingId: number | null;
    onBrowseCategory: (slug: string) => void;
    onQuickAdd: (product: Product) => void;
    onOpenCommand: () => void;
}

export function StoreHero({
    featuredProducts,
    loading,
    firstCategory,
    busy,
    addingId,
    onBrowseCategory,
    onQuickAdd,
    onOpenCommand,
}: StoreHeroProps) {
    return (
        <section className="border-b border-ink/10 bg-paper">
            <div className="mx-auto max-w-6xl px-4 pt-12 pb-14 sm:px-6 lg:pt-16 lg:pb-20">
                <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                        className="lg:col-span-6"
                    >
                        <p className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.06em] text-ink-muted uppercase">
                            <span className="size-1.5 rounded-full bg-accent" />
                            Northloom Studio · Live Postgres Inventory
                        </p>

                        <h1 className="mt-4 max-w-xl text-4xl font-normal tracking-[-0.04em] text-ink sm:text-[3.25rem] sm:leading-[1.06]">
                            Everyday goods, stocked in real time.
                        </h1>

                        <p className="mt-5 max-w-md text-base leading-relaxed text-ink-muted">
                            Small-batch fleece, canvas footwear, and studio essentials backed by
                            row-locked inventory and instant transactional receipts.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <a href="#catalog" className={buttonVariants({ variant: 'primary' })}>
                                <span>Shop catalog</span>
                                <ArrowRightIcon className="size-4" />
                            </a>

                            <button
                                type="button"
                                onClick={onOpenCommand}
                                className={buttonVariants({ variant: 'outline', size: 'sm', class: 'py-2.5 font-normal' })}
                            >
                                <SearchIcon className="size-3.5 text-ink-muted" />
                                <span>Quick search</span>
                                <kbd className="rounded bg-paper-alt px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                                    ⌘K
                                </kbd>
                            </button>

                            {firstCategory && (
                                <button
                                    type="button"
                                    onClick={() => onBrowseCategory(firstCategory.slug)}
                                    className="inline-flex items-center gap-1 px-1 text-sm font-medium text-accent transition-colors hover:text-accent-hover"
                                >
                                    <span>Browse {firstCategory.name}</span>
                                    <ArrowRightIcon className="size-3.5" />
                                </button>
                            )}
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                        className="lg:col-span-6"
                    >
                        <HeroShowcaseCard
                            products={featuredProducts}
                            loading={loading}
                            busy={busy}
                            addingId={addingId}
                            onQuickAdd={onQuickAdd}
                        />
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
