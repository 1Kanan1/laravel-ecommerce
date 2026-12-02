import type { Category, PaginationMeta } from '@/shared/types/api';
import { CatalogSearchForm } from './CatalogSearchForm';
import { CategoryFilterPills } from './CategoryFilterPills';

interface CatalogToolbarProps {
    categories: Category[];
    categorySlug: string;
    searchQuery: string;
    meta: PaginationMeta | null;
    onSearch: (query: string) => void;
    onClearSearch: () => void;
    onSelectCategory: (slug: string) => void;
}

export function CatalogToolbar({
    categories,
    categorySlug,
    searchQuery,
    meta,
    onSearch,
    onClearSearch,
    onSelectCategory,
}: CatalogToolbarProps) {
    const activeCategory = categories.find((cat) => cat.slug === categorySlug);

    return (
        <>
            <header className="flex flex-col gap-5 border-b border-ink/10 pb-6 md:flex-row md:items-end md:justify-between">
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

                <CatalogSearchForm
                    query={searchQuery}
                    onSubmit={onSearch}
                    onClear={onClearSearch}
                />
            </header>

            <CategoryFilterPills
                categories={categories}
                activeSlug={categorySlug}
                onSelect={onSelectCategory}
            />
        </>
    );
}
