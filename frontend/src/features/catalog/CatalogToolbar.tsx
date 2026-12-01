import { motion } from 'motion/react';
import type { Category, PaginationMeta } from '@/shared/types/api';
import { CloseIcon, SearchIcon } from '@/shared/ui/Icons';

interface CatalogToolbarProps {
    categories: Category[];
    activeCategory?: Category;
    categorySlug: string;
    searchQuery: string;
    searchInput: string;
    meta: PaginationMeta | null;
    onSearchInputChange: (value: string) => void;
    onSearchSubmit: () => void;
    onClearSearch: () => void;
    onSelectCategory: (slug: string) => void;
}

export function CatalogToolbar({
    categories,
    activeCategory,
    categorySlug,
    searchQuery,
    searchInput,
    meta,
    onSearchInputChange,
    onSearchSubmit,
    onClearSearch,
    onSelectCategory,
}: CatalogToolbarProps) {
    return (
        <>
            <div className="flex flex-col gap-5 border-b border-ink/10 pb-6 md:flex-row md:items-end md:justify-between">
                <div>
                    <h2 className="text-3xl font-normal tracking-[-0.03em] text-ink">
                        {activeCategory ? activeCategory.name : 'All products'}
                    </h2>
                    <p className="mt-1 font-mono tabular-nums text-xs text-ink-muted">
                        {meta
                            ? `${meta.total} ${meta.total === 1 ? 'item' : 'items'}`
                            : 'Loading catalog…'}
                        {searchQuery ? ` · filter “${searchQuery}”` : ''}
                    </p>
                </div>

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        onSearchSubmit();
                    }}
                    className="flex w-full gap-2 md:w-auto"
                >
                    <label htmlFor="catalog-search" className="sr-only">
                        Search products
                    </label>
                    <div className="relative flex-1 md:w-64">
                        <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted" />
                        <input
                            id="catalog-search"
                            name="search"
                            type="text"
                            enterKeyHint="search"
                            value={searchInput}
                            onChange={(event) => onSearchInputChange(event.target.value)}
                            placeholder="Filter catalog…"
                            className="w-full rounded-full border border-ink/14 bg-white py-2 pr-8 pl-9 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
                        />
                        {(searchInput || searchQuery) && (
                            <button
                                type="button"
                                aria-label="Clear search"
                                onClick={onClearSearch}
                                className="absolute top-1/2 right-2.5 inline-flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink-muted hover:bg-paper-alt hover:text-ink"
                            >
                                <CloseIcon className="size-3.5" />
                            </button>
                        )}
                    </div>
                    <button
                        type="submit"
                        className="cursor-pointer rounded-full border border-ink/14 bg-paper-alt px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink/35 hover:bg-oat"
                    >
                        Filter
                    </button>
                </form>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-1.5">
                {[
                    { id: 0, slug: '', name: 'All' },
                    ...categories.map((cat) => ({ id: cat.id, slug: cat.slug, name: cat.name })),
                ].map((tab) => {
                    const selected = tab.slug === categorySlug;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => onSelectCategory(tab.slug)}
                            className={`relative isolate cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                                selected
                                    ? 'text-paper'
                                    : 'border border-ink/12 bg-white text-ink-muted hover:border-ink/30 hover:text-ink'
                            }`}
                        >
                            {selected && (
                                <motion.span
                                    layoutId="catalog-filter-pill"
                                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                    className="absolute inset-0 z-0 rounded-full bg-ink"
                                />
                            )}
                            <span className="relative z-10">{tab.name}</span>
                        </button>
                    );
                })}

                {searchQuery && (
                    <button
                        type="button"
                        onClick={onClearSearch}
                        className="ml-auto cursor-pointer font-mono text-xs text-accent hover:underline"
                    >
                        Clear search
                    </button>
                )}
            </div>
        </>
    );
}
