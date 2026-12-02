import { ArrowRightIcon } from '@/shared/ui/Icons';
import type { CommandItem } from './useCommandItems';

interface CommandResultsListProps {
    items: CommandItem[];
    loading: boolean;
    error: string | null;
    query: string;
    activeIndex: number;
    onHoverIndex: (index: number) => void;
}

const GROUPS = ['Products', 'Categories', 'Navigation'] as const;

export function commandOptionId(itemId: string): string {
    return `command-option-${itemId}`;
}

export function CommandResultsList({
    items,
    loading,
    error,
    query,
    activeIndex,
    onHoverIndex,
}: CommandResultsListProps) {
    if (error && items.length === 0) {
        return <p className="px-3 py-8 text-center text-sm text-danger">{error}</p>;
    }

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

    const grouped = new Map<CommandItem['group'], Array<{ item: CommandItem; index: number }>>();
    items.forEach((item, index) => {
        const bucket = grouped.get(item.group) ?? [];
        bucket.push({ item, index });
        grouped.set(item.group, bucket);
    });

    return (
        <>
            {error && <p className="px-3 py-1.5 text-xs text-danger">{error}</p>}
            {GROUPS.map((group) => {
                const entries = grouped.get(group);
                if (!entries || entries.length === 0) return null;
                const headingId = `command-group-${group.toLowerCase()}`;

                return (
                    <div
                        key={group}
                        role="group"
                        aria-labelledby={headingId}
                        className="mb-2 last:mb-0"
                    >
                        <p
                            id={headingId}
                            className="px-3 py-1.5 font-mono text-[10px] tracking-[0.08em] text-ink-subtle uppercase"
                        >
                            {group}
                        </p>
                        {entries.map(({ item, index }) => {
                            const active = index === activeIndex;
                            return (
                                <button
                                    key={item.id}
                                    id={commandOptionId(item.id)}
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
                                            aria-hidden="true"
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
                );
            })}
        </>
    );
}
