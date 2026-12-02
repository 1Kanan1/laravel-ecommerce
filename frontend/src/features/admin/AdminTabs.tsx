import { motion } from 'motion/react';
import { useRef, type KeyboardEvent } from 'react';

export type AdminTab = 'products' | 'categories';

const TABS: readonly AdminTab[] = ['products', 'categories'];

interface AdminTabsProps {
    tab: AdminTab;
    productCount: number;
    categoryCount: number;
    panelId: string;
    onSelect: (tab: AdminTab) => void;
}

export function AdminTabs({
    tab,
    productCount,
    categoryCount,
    panelId,
    onSelect,
}: AdminTabsProps) {
    const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const counts: Record<AdminTab, number> = {
        products: productCount,
        categories: categoryCount,
    };

    function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, idx: number) {
        let nextIndex = idx;
        if (event.key === 'ArrowRight') nextIndex = (idx + 1) % TABS.length;
        else if (event.key === 'ArrowLeft') nextIndex = (idx - 1 + TABS.length) % TABS.length;
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = TABS.length - 1;
        else return;

        event.preventDefault();
        onSelect(TABS[nextIndex]);
        tabRefs.current[nextIndex]?.focus();
    }

    return (
        <div
            role="tablist"
            aria-label="Admin sections"
            className="mt-7 flex gap-2 border-b border-ink/10"
        >
            {TABS.map((nextTab, idx) => {
                const active = tab === nextTab;
                return (
                    <button
                        key={nextTab}
                        ref={(el) => {
                            tabRefs.current[idx] = el;
                        }}
                        id={`admin-tab-${nextTab}`}
                        type="button"
                        role="tab"
                        tabIndex={active ? 0 : -1}
                        aria-selected={active}
                        aria-controls={panelId}
                        onClick={() => onSelect(nextTab)}
                        onKeyDown={(event) => handleKeyDown(event, idx)}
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
