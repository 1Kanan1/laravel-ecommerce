import { useState } from 'react';
import { CloseIcon, SearchIcon } from '@/shared/ui/Icons';

interface CatalogSearchFormProps {
    query: string;
    onSubmit: (query: string) => void;
    onClear: () => void;
}

export function CatalogSearchForm({ query, onSubmit, onClear }: CatalogSearchFormProps) {
    const [draft, setDraft] = useState(query);
    const [syncedQuery, setSyncedQuery] = useState(query);
    if (syncedQuery !== query) {
        setSyncedQuery(query);
        setDraft(query);
    }

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit(draft);
            }}
            className="flex w-full gap-2 md:w-auto"
        >
            <label htmlFor="catalog-search" className="sr-only">
                Search products
            </label>
            <div className="relative flex-1 md:w-64">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted" />
                <input
                    id="catalog-search"
                    name="search"
                    type="text"
                    enterKeyHint="search"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Filter catalog…"
                    className="w-full rounded-full border border-ink/14 bg-white py-2 pr-8 pl-9 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
                />
                {(draft || query) && (
                    <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                            setDraft('');
                            onClear();
                        }}
                        className="absolute top-1/2 right-2.5 inline-flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink-muted hover:bg-paper-alt hover:text-ink"
                    >
                        <CloseIcon className="size-3.5" />
                    </button>
                )}
            </div>
            <button
                type="submit"
                className="cursor-pointer rounded-full border border-ink/14 bg-paper-alt px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink/35 hover:bg-oat"
            >
                Filter
            </button>
        </form>
    );
}
