import { Link, useNavigate, useParams } from 'react-router';
import { useCart } from '@/features/cart/CartContext';
import { useFetch } from '@/shared/lib/useFetch';
import type { Product, ResourceResponse } from '@/shared/types/api';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ArrowLeftIcon } from '@/shared/ui/Icons';
import { ProductArtwork } from '@/shared/ui/ProductArtwork';
import { Skeleton } from '@/shared/ui/Skeleton';
import { buttonVariants } from '@/shared/ui/variants';
import { ProductPurchasePanel } from './ProductPurchasePanel';

export function ProductDetailPage() {
    const { productSlug } = useParams<{ productSlug: string }>();
    const navigate = useNavigate();
    const { addItem, busy } = useCart();

    const { data, loading, error, status } = useFetch<ResourceResponse<Product>>(
        productSlug ? `/api/products/${encodeURIComponent(productSlug)}` : null,
        {
            fallbackError: 'Failed to load product.',
            onSuccess(response) {
                if (response.data.url_slug !== productSlug) {
                    navigate(`/products/${response.data.url_slug}`, { replace: true });
                }
            },
        },
    );

    const product = data?.data ?? null;

    if (loading) {
        return (
            <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12">
                <Skeleton className="aspect-square rounded-2xl bg-oat lg:col-span-7" />
                <div className="space-y-4 lg:col-span-5">
                    <Skeleton className="h-8 w-3/4 rounded bg-oat" />
                    <Skeleton className="h-6 w-1/3 rounded bg-oat" />
                    <Skeleton className="h-24 w-full rounded bg-oat" />
                </div>
            </div>
        );
    }

    if (!product) {
        const isNotFound = !productSlug || status === 404 || !error;
        return (
            <EmptyState
                as="h1"
                bordered={false}
                className="mx-auto max-w-2xl px-4 py-20 sm:px-6"
                title={isNotFound ? 'Product not found' : 'Unable to load product'}
                description={
                    isNotFound
                        ? 'This item may have been removed or is no longer active.'
                        : error
                }
                action={
                    <Link to="/" className={buttonVariants({ variant: 'primary' })}>
                        <ArrowLeftIcon className="size-4" />
                        Back to catalog
                    </Link>
                }
            />
        );
    }

    return (
        <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-14">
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

            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
                <figure className="hero-atmosphere rounded-2xl border border-ink/10 p-4 sm:p-6 lg:col-span-7">
                    <div className="aspect-square overflow-hidden rounded-xl border border-ink/12 bg-white shadow-[0_20px_50px_rgb(38_37_30/0.14)]">
                        <ProductArtwork product={product} eager />
                    </div>
                </figure>

                <ProductPurchasePanel
                    key={product.id}
                    product={product}
                    busy={busy}
                    onAdd={addItem}
                />
            </div>
        </section>
    );
}
