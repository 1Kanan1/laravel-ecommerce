import { motion } from 'motion/react';
import { useRef, type KeyboardEvent } from 'react';
import type { Product } from '@/shared/types/api';

interface HeroShowcaseTabsProps {
    tabs: Product[];
    activeIndex: number;
    idPrefix: string;
    onSelect: (index: number) => void;
}

function WindowChromeDots() {
    return (
        <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-ink/15" />
            <span className="size-2.5 rounded-full bg-ink/15" />
            <span className="size-2.5 rounded-full bg-ink/15" />
        </div>
    );
}

export function HeroShowcaseTabs({
    tabs,
    activeIndex,
    idPrefix,
    onSelect,
}: HeroShowcaseTabsProps) {
    const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

    function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, idx: number) {
        if (tabs.length < 2) return;
        let nextIndex = idx;
        if (event.key === 'ArrowRight') nextIndex = (idx + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') nextIndex = (idx - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = tabs.length - 1;
        else return;

        event.preventDefault();
        onSelect(nextIndex);
        tabRefs.current[nextIndex]?.focus();
    }

    return (
        <header className="flex items-center justify-between gap-3 border-b border-ink/10 bg-paper/90 px-3.5 py-2.5">
            <WindowChromeDots />

            {tabs.length > 0 && (
                <div
                    role="tablist"
                    aria-label="Featured items"
                    className="flex items-center gap-1 overflow-x-auto"
                >
                    {tabs.map((item, idx) => {
                        const isCurrent = idx === activeIndex;
                        return (
                            <button
                                key={item.id}
                                ref={(el) => {
                                    tabRefs.current[idx] = el;
                                }}
                                id={`${idPrefix}-tab-${item.id}`}
                                type="button"
                                role="tab"
                                tabIndex={isCurrent ? 0 : -1}
                                aria-selected={isCurrent}
                                aria-controls={`${idPrefix}-panel`}
                                onClick={() => onSelect(idx)}
                                onKeyDown={(event) => handleTabKeyDown(event, idx)}
                                className={`relative isolate shrink-0 rounded-full px-2.5 py-1 font-mono text-[11px] transition-colors ${
                                    isCurrent ? 'text-paper' : 'text-ink-muted hover:text-ink'
                                }`}
                            >
                                {isCurrent && (
                                    <motion.span
                                        layoutId="hero-tab-pill"
                                        transition={{
                                            type: 'spring',
                                            stiffness: 420,
                                            damping: 32,
                                        }}
                                        className="absolute inset-0 z-0 rounded-full bg-ink"
                                    />
                                )}
                                <span className="relative z-10">
                                    0{idx + 1} · {item.slug.split('-')[0]}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}
        </header>
    );
}
