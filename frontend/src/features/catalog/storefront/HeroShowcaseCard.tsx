import { useId, useState } from 'react';
import { useCart } from '@/features/cart/CartContext';
import type { Product } from '@/shared/types/api';
import { Skeleton } from '@/shared/ui/Skeleton';
import { HeroFeaturedProduct } from './HeroFeaturedProduct';
import { HeroShowcaseTabs } from './HeroShowcaseTabs';

interface HeroShowcaseCardProps {
    products: Product[];
    loading: boolean;
    filtered: boolean;
    addingId: number | null;
    onQuickAdd: (product: Product) => void;
}

function HeroEmptyState({ filtered }: { filtered: boolean }) {
    return (
        <section className="flex h-64 flex-col items-center justify-center p-6 text-center">
            <p className="font-mono text-xs text-ink-muted uppercase">
                {filtered ? 'No matching items' : 'Catalog empty'}
            </p>
            <p className="mt-1.5 max-w-xs text-sm text-ink">
                {filtered
                    ? 'Clear your active filter or search term to see featured products.'
                    : 'Add an active product in Store admin or re-run the database seeder.'}
            </p>
        </section>
    );
}

export function HeroShowcaseCard({
    products,
    loading,
    filtered,
    addingId,
    onQuickAdd,
}: HeroShowcaseCardProps) {
    const { busy } = useCart();
    const idPrefix = useId();
    const [selectedIndex, setSelectedIndex] = useState(0);

    const tabs = products.slice(0, 3);
    const activeIndex = tabs.length > 0 ? Math.min(selectedIndex, tabs.length - 1) : 0;
    const active = tabs[activeIndex];

    return (
        <aside
            aria-label="Featured products"
            className="hero-atmosphere rounded-2xl border border-ink/10 p-4 sm:p-6"
        >
            <div className="overflow-hidden rounded-xl border border-ink/12 bg-white/95 shadow-[0_24px_60px_rgb(38_37_30/0.16)] backdrop-blur-sm">
                <HeroShowcaseTabs
                    tabs={tabs}
                    activeIndex={activeIndex}
                    idPrefix={idPrefix}
                    onSelect={setSelectedIndex}
                />

                {active ? (
                    <HeroFeaturedProduct
                        product={active}
                        idPrefix={idPrefix}
                        disabled={busy || addingId === active.id}
                        adding={addingId === active.id}
                        onQuickAdd={onQuickAdd}
                    />
                ) : loading ? (
                    <Skeleton className="h-64 bg-paper-alt" />
                ) : (
                    <HeroEmptyState filtered={filtered} />
                )}
            </div>
        </aside>
    );
}
