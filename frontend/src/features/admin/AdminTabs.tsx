import { motion } from 'motion/react';

export type AdminTab = 'products' | 'categories';

interface AdminTabsProps {
    tab: AdminTab;
    productCount: number;
    categoryCount: number;
    onSelect: (tab: AdminTab) => void;
}

export function AdminTabs({ tab, productCount, categoryCount, onSelect }: AdminTabsProps) {
    const counts: Record<AdminTab, number> = {
        products: productCount,
        categories: categoryCount,
    };

    return (
        <div className="mt-7 flex gap-2 border-b border-ink/10">
            {(['products', 'categories'] as const).map((nextTab) => {
                const active = tab === nextTab;
                return (
                    <button
                        key={nextTab}
                        type="button"
                        onClick={() => onSelect(nextTab)}
                        className={`relative px-3.5 py-2.5 text-sm capitalize transition-colors ${
                            active
                                ? 'font-medium text-ink'
                                : 'text-ink-muted hover:text-ink'
                        }`}
                    >
                        <span>
                            {nextTab}{' '}
                            <span className="font-mono text-xs text-ink-subtle">
                                ({counts[nextTab]})
                            </span>
                        </span>
                        {active && (
                            <motion.span
                                layoutId="admin-tab-indicator"
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                className="absolute inset-x-0 bottom-0 h-0.5 bg-accent"
                            />
                        )}
                    </button>
                );
            })}
        </div>
    );
}
