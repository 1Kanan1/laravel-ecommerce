import { Link } from 'react-router';
import type { Product } from '@/shared/types/api';

interface ProductBreadcrumbProps {
    product: Product;
}

export function ProductBreadcrumb({ product }: ProductBreadcrumbProps) {
    return (
        <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 font-mono text-xs text-ink-muted"
        >
            <Link to="/" className="hover:text-ink">
                Catalog
            </Link>
            <span aria-hidden="true">/</span>
            {product.category && (
                <>
                    <Link
                        to={`/?category=${encodeURIComponent(product.category.slug)}`}
                        className="hover:text-ink"
                    >
                        {product.category.name}
                    </Link>
                    <span aria-hidden="true">/</span>
                </>
            )}
            <span className="truncate text-ink">{product.name}</span>
        </nav>
    );
}
