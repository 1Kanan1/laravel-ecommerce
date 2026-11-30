import { Link } from 'react-router';
import { formatMoney } from '../../lib/format';
import type { CartItem } from '../../types/api';
import { TrashIcon } from '../Icons';
import { ProductArtwork } from '../ProductArtwork';
import { QuantityStepper } from '../ui/QuantityStepper';

interface CartItemRowProps {
    item: CartItem;
    busy: boolean;
    onNavigate: () => void;
    onChangeQuantity: (itemId: number, nextQuantity: number) => void;
}

export function CartItemRow({ item, busy, onNavigate, onChangeQuantity }: CartItemRowProps) {
    return (
        <li className="flex gap-4 py-4 first:pt-0">
            <Link
                to={`/products/${item.product.url_slug}`}
                onClick={onNavigate}
                className="size-20 shrink-0 overflow-hidden rounded-lg border border-[#e3e3dc]"
            >
                <ProductArtwork product={item.product} />
            </Link>

            <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        <Link
                            to={`/products/${item.product.url_slug}`}
                            onClick={onNavigate}
                            className="block truncate text-sm font-semibold text-[#121212] hover:underline"
                        >
                            {item.product.name}
                        </Link>
                        <p className="mt-0.5 tabular-nums text-xs text-[#595952]">
                            {formatMoney(item.product.price_cents)} each
                        </p>
                    </div>
                    <p className="shrink-0 tabular-nums text-sm font-semibold text-[#121212]">
                        {formatMoney(item.line_total_cents)}
                    </p>
                </div>

                <div className="mt-3 flex items-center justify-between">
                    <QuantityStepper
                        size="sm"
                        value={item.quantity}
                        min={0}
                        max={item.product.stock_quantity}
                        disabled={busy}
                        itemLabel={item.product.name}
                        onChange={(nextQuantity) => onChangeQuantity(item.id, nextQuantity)}
                    />

                    <button
                        type="button"
                        disabled={busy}
                        aria-label={`Remove ${item.product.name}`}
                        onClick={() => onChangeQuantity(item.id, 0)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#595952] hover:text-[#b42318] disabled:opacity-40"
                    >
                        <TrashIcon className="size-3.5" />
                        Remove
                    </button>
                </div>
            </div>
        </li>
    );
}
