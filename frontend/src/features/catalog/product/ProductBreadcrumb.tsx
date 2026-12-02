import { Link } from 'react-router';
import type { Product } from '@/shared/types/api';

interface ProductBreadcrumbProps {
    product: Product;
}

export function ProductBreadcrumb({ product }: ProductBreadcrumbProps) {
    return (
        <nav aria-label="Breadcrumb" className="mb-6 font-mono text-xs text-ink-muted">
            <ol className="flex items-center gap-2">
                <li>
                    <Link to="/" className="hover:text-ink">
                        Catalog
                    </Link>
                </li>
                <li aria-hidden="true">/</li>
                {product.category && (
                    <>
                        <li>
                            <Link
                                to={`/?category=${encodeURIComponent(product.category.slug)}`}
                                className="hover:text-ink"
                            >
                                {product.category.name}
                            </Link>
                        </li>
                        <li aria-hidden="true">/</li>
                    </>
                )}
                <li aria-current="page" className="truncate text-ink">
                    {product.name}
                </li>
            </ol>
        </nav>
    );
}
