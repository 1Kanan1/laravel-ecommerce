import { motion } from 'motion/react';
import { useState } from 'react';
import { extractErrorMessage } from '@/shared/api/client';
import { formatMoney } from '@/shared/lib/format';
import type { Product } from '@/shared/types/api';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { QuantityStepper } from '@/shared/ui/QuantityStepper';
import { StockStatus } from '@/shared/ui/StockStatus';
import { buttonVariants } from '@/shared/ui/variants';

interface ProductPurchasePanelProps {
    product: Product;
    busy: boolean;
    onAdd: (product: Product, quantity: number) => Promise<void>;
}

export function ProductPurchasePanel({ product, busy, onAdd }: ProductPurchasePanelProps) {
    const soldOut = product.stock_quantity === 0;
    const [quantity, setQuantity] = useState(1);
    const [addError, setAddError] = useState<string | null>(null);

    async function handleAdd() {
        setAddError(null);
        try {
            await onAdd(product, quantity);
        } catch (err) {
            setAddError(extractErrorMessage(err, 'Could not add item to cart.'));
        }
    }

    return (
        <article className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-7 lg:sticky lg:top-24 lg:col-span-5">
            <header>
                <h1 className="text-3xl font-normal tracking-[-0.03em] text-ink">
                    {product.name}
                </h1>

                <p className="mt-3 flex items-center gap-3">
                    <span className="font-mono tabular-nums text-2xl font-medium text-ink">
                        {formatMoney(product.price_cents)}
                    </span>
                    <StockStatus
                        quantity={product.stock_quantity}
                        variant="badge"
                        soldOutLabel="Out of stock"
                    />
                </p>

                {product.description && (
                    <p className="mt-5 max-w-[65ch] text-sm leading-relaxed text-ink-muted">
                        {product.description}
                    </p>
                )}
            </header>

            {addError && <AlertBanner message={addError} className="mt-5" />}

            <section className="mt-7 space-y-4 border-t border-ink/10 pt-6">
                <div className="flex items-center justify-between">
                    <span className="text-sm text-ink-muted">Quantity</span>
                    <QuantityStepper
                        value={soldOut ? 0 : quantity}
                        min={1}
                        max={product.stock_quantity}
                        disabled={soldOut}
                        itemLabel={product.name}
                        onChange={(next) =>
                            setQuantity(Math.min(product.stock_quantity, Math.max(1, next)))
                        }
                    />
                </div>

                <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    disabled={busy || soldOut}
                    onClick={() => void handleAdd()}
                    className={buttonVariants({
                        variant: 'accent',
                        size: 'lg',
                        fullWidth: true,
                        class: 'py-3.5',
                    })}
                >
                    {soldOut
                        ? 'Sold out'
                        : busy
                          ? 'Adding to cart…'
                          : `Add to cart · ${formatMoney(product.price_cents * quantity)}`}
                </motion.button>
            </section>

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
        </article>
    );
}
