import { motion } from 'motion/react';
import type { Category } from '@/shared/types/api';

interface CategoryFilterPillsProps {
    categories: Category[];
    activeSlug: string;
    onSelect: (slug: string) => void;
}

export function CategoryFilterPills({
    categories,
    activeSlug,
    onSelect,
}: CategoryFilterPillsProps) {
    const tabs = [
        { id: 0, slug: '', name: 'All' },
        ...categories.map((cat) => ({ id: cat.id, slug: cat.slug, name: cat.name })),
    ];

    return (
        <div className="mt-5 flex flex-wrap items-center gap-1.5">
            {tabs.map((tab) => {
                const selected = tab.slug === activeSlug;
                return (
                    <button
                        key={tab.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onSelect(tab.slug)}
                        className={`relative isolate cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                            selected
                                ? 'text-paper'
                                : 'border border-ink/12 bg-white text-ink-muted hover:border-ink/30 hover:text-ink'
                        }`}
                    >
                        {selected && (
                            <motion.span
                                layoutId="catalog-filter-pill"
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                className="absolute inset-0 z-0 rounded-full bg-ink"
                            />
                        )}
                        <span className="relative z-10">{tab.name}</span>
                    </button>
                );
            })}
        </div>
    );
}
