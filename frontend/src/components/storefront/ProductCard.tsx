import { Link } from 'react-router';
import { formatMoney } from '../../lib/format';
import type { Product } from '../../types/api';
import { ProductArtwork } from '../ProductArtwork';

interface ProductCardProps {
    product: Product;
    busy: boolean;
    adding: boolean;
    onQuickAdd: (product: Product) => void;
}

export function ProductCard({ product, busy, adding, onQuickAdd }: ProductCardProps) {
    const soldOut = product.stock_quantity === 0;

    return (
        <article className="group flex flex-col">
            <Link
                to={`/products/${product.url_slug}`}
                className="relative aspect-[4/5] overflow-hidden rounded-xl border border-[#e3e3dc] bg-[#f4f4f0] transition-colors group-hover:border-[#121212]/40"
            >
                <ProductArtwork
                    product={product}
                    className="transition-transform duration-300 group-hover:scale-[1.02]"
                />
                {soldOut && (
                    <span className="absolute top-3 left-3 rounded-full bg-[#121212] px-2.5 py-1 text-[11px] font-semibold text-white">
                        Sold out
                    </span>
                )}
            </Link>

            <div className="mt-3.5 flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                    <Link
                        to={`/products/${product.url_slug}`}
                        className="text-sm font-semibold text-[#121212] hover:underline"
                    >
                        {product.name}
                    </Link>
                    <span className="shrink-0 tabular-nums text-sm font-semibold text-[#121212]">
                        {formatMoney(product.price_cents)}
                    </span>
                </div>

                <p className="mt-1 text-xs text-[#595952]">
                    {product.category?.name ?? 'Catalog'} ·{' '}
                    <span className="tabular-nums">
                        {soldOut ? 'Out of stock' : `${product.stock_quantity} in stock`}
                    </span>
                </p>

                <button
                    type="button"
                    disabled={busy || adding || soldOut}
                    onClick={() => onQuickAdd(product)}
                    className="mt-3.5 w-full rounded-md border border-[#121212] bg-white px-3.5 py-2 text-xs font-semibold text-[#121212] transition-colors hover:bg-[#121212] hover:text-white disabled:border-[#e3e3dc] disabled:bg-[#f4f4f0] disabled:text-[#595952]"
                >
                    {soldOut ? 'Sold out' : adding ? 'Adding…' : 'Add to cart'}
                </button>
            </div>
        </article>
    );
}
