import type { CommandItem } from './useCommandItems';
import { ArrowRightIcon } from '@/shared/ui/Icons';

interface CommandResultsListProps {
    items: CommandItem[];
    loading: boolean;
    query: string;
    activeIndex: number;
    onHoverIndex: (index: number) => void;
}

const GROUPS = ['Products', 'Categories', 'Navigation'] as const;

export function CommandResultsList({
    items,
    loading,
    query,
    activeIndex,
    onHoverIndex,
}: CommandResultsListProps) {
    if (loading && items.length === 0) {
        return (
            <p className="px-3 py-8 text-center font-mono text-xs text-ink-muted">
                Searching inventory…
            </p>
        );
    }

    if (items.length === 0) {
        return (
            <p className="px-3 py-8 text-center text-sm text-ink-muted">
                No matches for “{query}”.
            </p>
        );
    }

    const visibleGroups = GROUPS.filter((group) => items.some((item) => item.group === group));

    return (
        <>
            {visibleGroups.map((group) => (
                <div key={group} className="mb-2 last:mb-0">
                    <p className="px-3 py-1.5 font-mono text-[10px] tracking-[0.08em] text-ink-subtle uppercase">
                        {group}
                    </p>
                    {items
                        .filter((item) => item.group === group)
                        .map((item) => {
                            const index = items.indexOf(item);
                            const active = index === activeIndex;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    role="option"
                                    aria-selected={active}
                                    onMouseEnter={() => onHoverIndex(index)}
                                    onClick={item.onSelect}
                                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                                        active
                                            ? 'bg-paper-alt text-ink'
                                            : 'text-ink/85 hover:bg-paper'
                                    }`}
                                >
                                    <span className="flex min-w-0 items-center gap-2">
                                        <span
                                            className={`size-1.5 shrink-0 rounded-full transition-colors ${
                                                active ? 'bg-accent' : 'bg-transparent'
                                            }`}
                                        />
                                        <span className="truncate font-medium">{item.title}</span>
                                        {item.accent && (
                                            <span className="hidden rounded bg-oat/80 px-1.5 py-0.5 font-mono text-[10px] text-ink-muted sm:inline">
                                                {item.accent}
                                            </span>
                                        )}
                                    </span>
                                    <span className="flex shrink-0 items-center gap-2 font-mono text-xs text-ink-muted">
                                        {item.meta && (
                                            <span className="tabular-nums">{item.meta}</span>
                                        )}
                                        {active && (
                                            <ArrowRightIcon className="size-3.5 text-accent" />
                                        )}
                                    </span>
                                </button>
                            );
                        })}
                </div>
            ))}
        </>
    );
}
