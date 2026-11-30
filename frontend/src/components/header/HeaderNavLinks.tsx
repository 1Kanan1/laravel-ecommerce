import { Link } from 'react-router';
import type { Category } from '../../types/api';

interface HeaderNavLinksProps {
    categories: Category[];
    activeCategory: string | null;
    isAllCatalog: boolean;
}

function linkClass(active: boolean): string {
    return active
        ? 'inline-flex items-center gap-1.5 border-b-2 border-[#004c3f] py-1 text-sm font-semibold text-[#121212]'
        : 'inline-flex items-center gap-1.5 border-b-2 border-transparent py-1 text-sm font-medium text-[#595952] transition-colors hover:text-[#121212]';
}

export function HeaderNavLinks({
    categories,
    activeCategory,
    isAllCatalog,
}: HeaderNavLinksProps) {
    return (
        <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
            <Link to="/" aria-current={isAllCatalog ? 'page' : undefined} className={linkClass(isAllCatalog)}>
                Shop All
            </Link>

            {categories.map((category) => {
                const isActive = activeCategory === category.slug;
                return (
                    <Link
                        key={category.id}
                        to={`/?category=${encodeURIComponent(category.slug)}`}
                        aria-current={isActive ? 'page' : undefined}
                        className={linkClass(isActive)}
                    >
                        <span>{category.name}</span>
                        {category.products_count !== undefined && (
                            <span className="tabular-nums text-xs text-[#595952]">
                                {category.products_count}
                            </span>
                        )}
                    </Link>
                );
            })}
        </nav>
    );
}
