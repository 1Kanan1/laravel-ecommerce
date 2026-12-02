import { useCallback, useId, useState, type KeyboardEvent } from 'react';
import type { Category } from '@/shared/types/api';
import { SearchIcon } from '@/shared/ui/Icons';
import { ModalDialog } from '@/shared/ui/ModalDialog';
import { CommandResultsList, commandOptionId } from './CommandResultsList';
import { useCommandItems } from './useCommandItems';

interface CommandPaletteProps {
    open: boolean;
    categories: Category[];
    onClose: () => void;
}

export function CommandPalette({ open, categories, onClose }: CommandPaletteProps) {
    const listboxId = useId();
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);

    const handleClose = useCallback(() => {
        setQuery('');
        setActiveIndex(0);
        onClose();
    }, [onClose]);

    const { items, loading, error } = useCommandItems({
        open,
        query,
        categories,
        onClose: handleClose,
    });

    const clampedActiveIndex =
        items.length > 0 ? Math.min(activeIndex, items.length - 1) : 0;
    const activeItem = items[clampedActiveIndex];

    function handleQueryChange(nextQuery: string) {
        setQuery(nextQuery);
        setActiveIndex(0);
    }

    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (items.length === 0) return;
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActiveIndex((prev) => (prev + 1) % items.length);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
        } else if (event.key === 'Enter') {
            event.preventDefault();
            activeItem?.onSelect();
        }
    }

    return (
        <ModalDialog
            open={open}
            variant="command"
            ariaLabel="Quick search catalog and commands"
            lightDismiss
            onClose={handleClose}
        >
            <div className="flex items-center gap-3 border-b border-ink/10 px-4 py-3.5">
                <SearchIcon className="size-4 shrink-0 text-ink-muted" />
                <label htmlFor="command-search" className="sr-only">
                    Search products, categories, or commands
                </label>
                <input
                    id="command-search"
                    data-autofocus=""
                    type="search"
                    role="combobox"
                    aria-expanded={open}
                    aria-controls={listboxId}
                    aria-autocomplete="list"
                    aria-activedescendant={activeItem ? commandOptionId(activeItem.id) : undefined}
                    value={query}
                    onChange={(event) => handleQueryChange(event.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Search catalog, categories, or jump to a page…"
                    className="w-full bg-transparent text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
                />
                <kbd className="rounded border border-ink/15 bg-paper-alt px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                    ESC
                </kbd>
            </div>

            <div
                id={listboxId}
                className="flex-1 overflow-y-auto p-2"
                role="listbox"
                aria-label="Search results"
            >
                <CommandResultsList
                    items={items}
                    loading={loading}
                    error={error}
                    query={query}
                    activeIndex={clampedActiveIndex}
                    onHoverIndex={setActiveIndex}
                />
            </div>

            <div className="flex items-center justify-between border-t border-ink/10 bg-paper px-4 py-2 font-mono text-[10px] text-ink-muted">
                <span>↑↓ navigate · ↵ open</span>
                <span>Northloom Quick Jump</span>
            </div>
        </ModalDialog>
    );
}
