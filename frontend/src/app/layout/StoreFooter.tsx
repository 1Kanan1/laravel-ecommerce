export function StoreFooter() {
    return (
        <footer className="border-t border-ink/10 bg-paper-alt px-4 py-8 text-xs text-ink-muted sm:px-6">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 font-medium tracking-[-0.02em] text-ink">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                    Northloom
                </span>
                <span className="font-mono text-[11px]">
                    Laravel 13 JSON API · React 19 · Motion
                </span>
            </div>
        </footer>
    );
}
