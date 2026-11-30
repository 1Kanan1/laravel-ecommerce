import { Link } from 'react-router';
import { formatMoney } from '../../lib/format';
import type { Category, Product } from '../../types/api';
import { ArrowRightIcon } from '../Icons';
import { ProductArtwork } from '../ProductArtwork';

interface StoreHeroProps {
    featured?: Product;
    firstCategory?: Category;
    busy: boolean;
    addingId: number | null;
    onBrowseCategory: (slug: string) => void;
    onQuickAdd: (product: Product) => void;
}

export function StoreHero({
    featured,
    firstCategory,
    busy,
    addingId,
    onBrowseCategory,
    onQuickAdd,
}: StoreHeroProps) {
    return (
        <section className="border-b border-[#e3e3dc] bg-[#f4f4f0]">
            <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-16">
                <div className="lg:col-span-7">
                    <h1 className="max-w-xl text-4xl font-bold tracking-[-0.03em] text-[#121212] sm:text-5xl">
                        Built for everyday wear, stocked in real time.
                    </h1>
                    <p className="mt-4 max-w-lg text-base leading-relaxed text-[#595952]">
                        Small-batch fleece, canvas footwear, and daily essentials backed by live
                        inventory checks and instant transactional checkout.
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                        <a
                            href="#catalog"
                            className="inline-flex items-center gap-2 rounded-md bg-[#004c3f] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#00382e]"
                        >
                            <span>Shop catalog</span>
                            <ArrowRightIcon className="size-4" />
                        </a>
                        {firstCategory && (
                            <button
                                type="button"
                                onClick={() => onBrowseCategory(firstCategory.slug)}
                                className="rounded-md border border-[#121212]/20 bg-white px-5 py-3 text-sm font-semibold text-[#121212] transition-colors hover:border-[#121212]"
                            >
                                Browse {firstCategory.name}
                            </button>
                        )}
                    </div>
                </div>

                <div className="lg:col-span-5">
                    {featured ? (
                        <div className="overflow-hidden rounded-xl border border-[#e3e3dc] bg-white">
                            <Link
                                to={`/products/${featured.url_slug}`}
                                className="block aspect-[4/3] overflow-hidden"
                            >
                                <ProductArtwork product={featured} />
                            </Link>
                            <div className="flex items-center justify-between gap-4 border-t border-[#e3e3dc] p-4">
                                <div className="min-w-0">
                                    <Link
                                        to={`/products/${featured.url_slug}`}
                                        className="block truncate text-sm font-semibold text-[#121212] hover:underline"
                                    >
                                        {featured.name}
                                    </Link>
                                    <p className="mt-0.5 tabular-nums text-sm text-[#595952]">
                                        {formatMoney(featured.price_cents)} ·{' '}
                                        {featured.stock_quantity > 0
                                            ? `${featured.stock_quantity} available`
                                            : 'Sold out'}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    disabled={
                                        busy ||
                                        addingId === featured.id ||
                                        featured.stock_quantity === 0
                                    }
                                    onClick={() => onQuickAdd(featured)}
                                    className="shrink-0 rounded-md bg-[#121212] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2a2a28] disabled:opacity-40"
                                >
                                    {addingId === featured.id ? 'Adding…' : 'Add to cart'}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="aspect-[4/3] animate-pulse rounded-xl border border-[#e3e3dc] bg-white/70" />
                    )}
                </div>
            </div>
        </section>
    );
}
