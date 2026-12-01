export function AnnouncementBar() {
    return (
        <div className="border-b border-ink/10 bg-ink px-4 py-2 text-center font-mono text-[11px] tracking-[0.02em] text-paper/85">
            <span
                aria-hidden="true"
                className="mr-2 inline-block size-1.5 rounded-full bg-accent align-middle"
            />
            Free shipping over $75 · Real-time Postgres inventory · Press ⌘K to jump anywhere
        </div>
    );
}
