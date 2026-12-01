import { useEffect, useRef, useState } from 'react';
import { useCommandItems } from './useCommandItems';
import type { Category } from '@/shared/types/api';
import { CommandResultsList } from './CommandResultsList';
import { SearchIcon } from '@/shared/ui/Icons';
import { ModalDialog } from '@/shared/ui/ModalDialog';

interface CommandPaletteProps {
    open: boolean;
    categories: Category[];
    onClose: () => void;
}

export function CommandPalette({ open, categories, onClose }: CommandPaletteProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);

    const { items, loading } = useCommandItems({ open, query, categories, onClose });

    useEffect(() => {
        if (!open) return;
        setQuery('');
        setActiveIndex(0);
        const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
        return () => window.clearTimeout(timer);
    }, [open]);

    useEffect(() => {
        setActiveIndex(0);
    }, [items.length, query]);

    function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        if (items.length === 0) return;
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActiveIndex((prev) => (prev + 1) % items.length);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
        } else if (event.key === 'Enter') {
            event.preventDefault();
            items[activeIndex]?.onSelect();
        }
    }

    return (
        <ModalDialog
            open={open}
            variant="command"
            ariaLabel="Quick search catalog and commands"
            lightDismiss
            onClose={onClose}
        >
            <div className="flex items-center gap-3 border-b border-ink/10 px-4 py-3.5">
                <SearchIcon className="size-4 shrink-0 text-ink-muted" />
                <label htmlFor="command-search" className="sr-only">
                    Search products, categories, or commands
                </label>
                <input
                    ref={inputRef}
                    id="command-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Search catalog, categories, or jump to a page…"
                    className="w-full bg-transparent text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
                />
                <kbd className="rounded border border-ink/15 bg-paper-alt px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                    ESC
                </kbd>
            </div>

            <div className="flex-1 overflow-y-auto p-2" role="listbox" aria-label="Search results">
                <CommandResultsList
                    items={items}
                    loading={loading}
                    query={query}
                    activeIndex={activeIndex}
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
