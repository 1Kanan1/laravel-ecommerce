import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeftIcon } from '../components/Icons';
import { ProductArtwork } from '../components/ProductArtwork';
import { AlertBanner } from '../components/ui/AlertBanner';
import { EmptyState } from '../components/ui/EmptyState';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ApiError, apiRequest } from '../lib/api';
import { formatMoney } from '../lib/format';
import type { Product, ResourceResponse } from '../types/api';

export function ProductDetailPage() {
    const { productSlug } = useParams<{ productSlug: string }>();
    const { user } = useAuth();
    const { addItem, busy } = useCart();
    const navigate = useNavigate();

    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [quantity, setQuantity] = useState(1);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!productSlug) return;
        let cancelled = false;
        setLoading(true);
        setNotFound(false);
        setError(null);
        setQuantity(1);

        apiRequest<ResourceResponse<Product>>(`/api/products/${encodeURIComponent(productSlug)}`)
            .then((response) => {
                if (cancelled) return;
                setProduct(response.data);
                if (response.data.url_slug !== productSlug) {
                    window.history.replaceState(null, '', `/products/${response.data.url_slug}`);
                }
            })
            .catch((err) => {
                if (cancelled) return;
                if (err instanceof ApiError && err.status === 404) {
                    setNotFound(true);
                } else {
                    setError(err instanceof Error ? err.message : 'Failed to load product.');
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [productSlug]);

    async function handleAdd() {
        if (!product) return;
        setError(null);
        if (!user) {
            navigate('/login');
            return;
        }
        try {
            await addItem(product.id, quantity);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Could not add item to cart.');
        }
    }

    if (loading) {
        return (
            <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12">
                <div className="aspect-[4/5] animate-pulse rounded-xl bg-[#f4f4f0] lg:col-span-7" />
                <div className="space-y-4 lg:col-span-5">
                    <div className="h-8 w-3/4 animate-pulse rounded bg-[#f4f4f0]" />
                    <div className="h-6 w-1/3 animate-pulse rounded bg-[#f4f4f0]" />
                    <div className="h-24 w-full animate-pulse rounded bg-[#f4f4f0]" />
                </div>
            </div>
        );
    }

    if (notFound || !product) {
        return (
            <EmptyState
                as="h1"
                bordered={false}
                className="mx-auto max-w-2xl px-4 py-20 sm:px-6"
                title="Product not found"
                description="This item may have been removed or is no longer active."
                action={
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 rounded-md bg-[#004c3f] px-4 py-2.5 text-sm font-semibold text-white"
                    >
                        <ArrowLeftIcon className="size-4" />
                        Back to catalog
                    </Link>
                }
            />
        );
    }

    const soldOut = product.stock_quantity === 0;

    return (
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
            <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm text-[#595952]">
                <Link to="/" className="hover:text-[#121212] hover:underline">
                    Catalog
                </Link>
                <span aria-hidden="true">/</span>
                {product.category && (
                    <>
                        <Link
                            to={`/?category=${encodeURIComponent(product.category.slug)}`}
                            className="hover:text-[#121212] hover:underline"
                        >
                            {product.category.name}
                        </Link>
                        <span aria-hidden="true">/</span>
                    </>
                )}
                <span className="truncate text-[#121212]">{product.name}</span>
            </nav>

            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
                <div className="aspect-[4/5] overflow-hidden rounded-xl border border-[#e3e3dc] bg-[#f4f4f0] lg:col-span-7">
                    <ProductArtwork product={product} />
                </div>

                <div className="lg:sticky lg:top-24 lg:col-span-5">
                    <h1 className="text-3xl font-bold tracking-[-0.02em] text-[#121212]">
                        {product.name}
                    </h1>

                    <div className="mt-3 flex items-center gap-3">
                        <span className="tabular-nums text-2xl font-semibold text-[#121212]">
                            {formatMoney(product.price_cents)}
                        </span>
                        <span
                            className={
                                soldOut
                                    ? 'rounded-full bg-[#fef3f2] px-2.5 py-0.5 text-xs font-semibold text-[#b42318]'
                                    : 'rounded-full bg-[#eaf3f0] px-2.5 py-0.5 tabular-nums text-xs font-semibold text-[#004c3f]'
                            }
                        >
                            {soldOut ? 'Out of stock' : `${product.stock_quantity} in stock`}
                        </span>
                    </div>

                    {product.description && (
                        <p className="mt-5 max-w-[65ch] text-sm leading-relaxed text-[#595952]">
                            {product.description}
                        </p>
                    )}

                    {error && <AlertBanner message={error} className="mt-5" />}

                    <div className="mt-7 space-y-4 border-t border-[#e3e3dc] pt-6">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-[#121212]">Quantity</span>
                            <QuantityStepper
                                value={quantity}
                                min={1}
                                max={product.stock_quantity}
                                disabled={soldOut}
                                onChange={(next) =>
                                    setQuantity(Math.min(product.stock_quantity, Math.max(1, next)))
                                }
                            />
                        </div>

                        <button
                            type="button"
                            disabled={busy || soldOut}
                            onClick={() => void handleAdd()}
                            className="w-full rounded-md bg-[#004c3f] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#00382e] disabled:bg-[#e3e3dc] disabled:text-[#595952]"
                        >
                            {soldOut
                                ? 'Sold out'
                                : busy
                                  ? 'Adding to cart…'
                                  : `Add to cart · ${formatMoney(product.price_cents * quantity)}`}
                        </button>
                    </div>

                    <dl className="mt-8 divide-y divide-[#e3e3dc] border-y border-[#e3e3dc] text-sm">
                        <div className="flex justify-between py-3">
                            <dt className="text-[#595952]">Category</dt>
                            <dd className="font-medium text-[#121212]">
                                {product.category?.name ?? 'Uncategorized'}
                            </dd>
                        </div>
                        <div className="flex justify-between py-3">
                            <dt className="text-[#595952]">Catalog URL key</dt>
                            <dd className="font-mono text-xs text-[#121212]">{product.url_slug}</dd>
                        </div>
                    </dl>
                </div>
            </div>
        </div>
    );
}
