import type { Category, PaginationMeta } from '../../types/api';
import { SearchIcon } from '../Icons';

interface CatalogToolbarProps {
    categories: Category[];
    activeCategory?: Category;
    categorySlug: string;
    searchQuery: string;
    searchInput: string;
    meta: PaginationMeta | null;
    onSearchInputChange: (value: string) => void;
    onSearchSubmit: () => void;
    onSelectCategory: (slug: string) => void;
    onClearFilters: () => void;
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
    onSelectCategory,
    onClearFilters,
}: CatalogToolbarProps) {
    return (
        <>
            <div className="flex flex-col gap-5 border-b border-[#e3e3dc] pb-6 md:flex-row md:items-end md:justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#121212]">
                        {activeCategory ? activeCategory.name : 'All products'}
                    </h2>
                    <p className="mt-1 tabular-nums text-sm text-[#595952]">
                        {meta
                            ? `${meta.total} ${meta.total === 1 ? 'product' : 'products'}`
                            : 'Loading catalog…'}
                        {searchQuery ? ` matching “${searchQuery}”` : ''}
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
                        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#595952]" />
                        <input
                            id="catalog-search"
                            name="search"
                            type="search"
                            enterKeyHint="search"
                            value={searchInput}
                            onChange={(event) => onSearchInputChange(event.target.value)}
                            placeholder="Search products…"
                            className="w-full rounded-md border border-[#e3e3dc] bg-white py-2 pr-3 pl-9 text-sm text-[#121212] placeholder:text-[#595952] focus:border-[#004c3f] focus:outline-none"
                        />
                    </div>
                    <button
                        type="submit"
                        className="rounded-md border border-[#e3e3dc] bg-[#f4f4f0] px-3.5 py-2 text-sm font-medium text-[#121212] transition-colors hover:border-[#121212]"
                    >
                        Search
                    </button>
                </form>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={() => onSelectCategory('')}
                    className={
                        !categorySlug
                            ? 'rounded-full bg-[#121212] px-3.5 py-1.5 text-xs font-semibold text-white'
                            : 'rounded-full border border-[#e3e3dc] bg-white px-3.5 py-1.5 text-xs font-medium text-[#595952] hover:border-[#121212] hover:text-[#121212]'
                    }
                >
                    All
                </button>
                {categories.map((category) => {
                    const selected = category.slug === categorySlug;
                    return (
                        <button
                            key={category.id}
                            type="button"
                            onClick={() => onSelectCategory(category.slug)}
                            className={
                                selected
                                    ? 'rounded-full bg-[#121212] px-3.5 py-1.5 text-xs font-semibold text-white'
                                    : 'rounded-full border border-[#e3e3dc] bg-white px-3.5 py-1.5 text-xs font-medium text-[#595952] hover:border-[#121212] hover:text-[#121212]'
                            }
                        >
                            {category.name}
                        </button>
                    );
                })}

                {(categorySlug || searchQuery) && (
                    <button
                        type="button"
                        onClick={onClearFilters}
                        className="ml-auto text-xs font-medium text-[#004c3f] underline"
                    >
                        Clear filters
                    </button>
                )}
            </div>
        </>
    );
}
