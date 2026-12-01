import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useCart } from '@/features/cart/CartContext';
import { ApiError } from '@/shared/api/client';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ArrowLeftIcon } from '@/shared/ui/Icons';
import { buttonVariants } from '@/shared/ui/variants';
import { ProductArtwork } from './ProductArtwork';
import { ProductBreadcrumb } from './ProductBreadcrumb';
import { ProductPurchasePanel } from './ProductPurchasePanel';
import { useProductDetail } from './useProductDetail';

export function ProductDetailPage() {
    const { productSlug } = useParams<{ productSlug: string }>();
    const { addItem, busy } = useCart();

    const { product, loading, notFound, error, setError } = useProductDetail(productSlug);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        setQuantity(1);
    }, [productSlug]);

    async function handleAdd() {
        if (!product) return;
        setError(null);
        try {
            await addItem(product, quantity);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Could not add item to cart.');
        }
    }

    if (loading) {
        return (
            <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12">
                <div className="aspect-square animate-pulse rounded-2xl bg-oat lg:col-span-7" />
                <div className="space-y-4 lg:col-span-5">
                    <div className="h-8 w-3/4 animate-pulse rounded bg-oat" />
                    <div className="h-6 w-1/3 animate-pulse rounded bg-oat" />
                    <div className="h-24 w-full animate-pulse rounded bg-oat" />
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
                    <Link to="/" className={buttonVariants({ variant: 'primary' })}>
                        <ArrowLeftIcon className="size-4" />
                        Back to catalog
                    </Link>
                }
            />
        );
    }

    return (
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-14">
            <ProductBreadcrumb product={product} />

            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
                <div className="hero-atmosphere rounded-2xl border border-ink/10 p-4 sm:p-6 lg:col-span-7">
                    <div className="aspect-square overflow-hidden rounded-xl border border-ink/12 bg-white shadow-[0_20px_50px_rgb(38_37_30/0.14)]">
                        <ProductArtwork product={product} />
                    </div>
                </div>

                <ProductPurchasePanel
                    product={product}
                    quantity={quantity}
                    busy={busy}
                    error={error}
                    onQuantityChange={setQuantity}
                    onAdd={() => void handleAdd()}
                />
            </div>
        </div>
    );
}
