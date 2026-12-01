import { motion } from 'motion/react';
import { formatMoney } from '@/shared/lib/format';
import type { Product } from '@/shared/types/api';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { QuantityStepper } from '@/shared/ui/QuantityStepper';
import { badgeVariants, buttonVariants } from '@/shared/ui/variants';

interface ProductPurchasePanelProps {
    product: Product;
    quantity: number;
    busy: boolean;
    error: string | null;
    onQuantityChange: (next: number) => void;
    onAdd: () => void;
}

export function ProductPurchasePanel({
    product,
    quantity,
    busy,
    error,
    onQuantityChange,
    onAdd,
}: ProductPurchasePanelProps) {
    const soldOut = product.stock_quantity === 0;

    return (
        <div className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-7 lg:sticky lg:top-24 lg:col-span-5">
            <h1 className="text-3xl font-normal tracking-[-0.03em] text-ink">
                {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-3">
                <span className="font-mono tabular-nums text-2xl font-medium text-ink">
                    {formatMoney(product.price_cents)}
                </span>
                <span className={badgeVariants({ tone: soldOut ? 'danger' : 'moss', tabular: true })}>
                    {soldOut ? 'Out of stock' : `${product.stock_quantity} in stock`}
                </span>
            </div>

            {product.description && (
                <p className="mt-5 max-w-[65ch] text-sm leading-relaxed text-ink-muted">
                    {product.description}
                </p>
            )}

            {error && <AlertBanner message={error} className="mt-5" />}

            <div className="mt-7 space-y-4 border-t border-ink/10 pt-6">
                <div className="flex items-center justify-between">
                    <span className="text-sm text-ink-muted">Quantity</span>
                    <QuantityStepper
                        value={quantity}
                        min={1}
                        max={product.stock_quantity}
                        disabled={soldOut}
                        onChange={(next) =>
                            onQuantityChange(Math.min(product.stock_quantity, Math.max(1, next)))
                        }
                    />
                </div>

                <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    disabled={busy || soldOut}
                    onClick={onAdd}
                    className={buttonVariants({ variant: 'accent', size: 'lg', fullWidth: true, class: 'py-3.5' })}
                >
                    {soldOut
                        ? 'Sold out'
                        : busy
                          ? 'Adding to cart…'
                          : `Add to cart · ${formatMoney(product.price_cents * quantity)}`}
                </motion.button>
            </div>

            <dl className="mt-8 divide-y divide-ink/10 border-y border-ink/10 text-sm">
                <div className="flex justify-between py-3">
                    <dt className="text-ink-muted">Category</dt>
                    <dd className="font-medium text-ink">
                        {product.category?.name ?? 'Uncategorized'}
                    </dd>
                </div>
                <div className="flex justify-between py-3">
                    <dt className="text-ink-muted">Catalog key</dt>
                    <dd className="font-mono text-xs text-ink">{product.url_slug}</dd>
                </div>
            </dl>
        </div>
    );
}
