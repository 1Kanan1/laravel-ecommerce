export function AboutPage() {
    return (
        <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
            <header>
                <p className="font-mono text-[11px] tracking-[0.06em] text-ink-muted uppercase">
                    About Northloom
                </p>
                <h1 className="mt-2 text-4xl font-normal tracking-[-0.04em] text-ink">
                    Small-batch everyday goods, engineered from the database up.
                </h1>
                <p className="mt-5 text-base leading-relaxed text-ink-muted">
                    Northloom is a reference storefront combining tactile everyday apparel and carry
                    goods with strict inventory accuracy. Every order runs inside a Postgres
                    transaction with deterministic row locks so two shoppers can never buy the same
                    last unit.
                </p>
            </header>

            <section className="mt-8 grid gap-4 sm:grid-cols-2">
                <article className="rounded-2xl border border-ink/10 bg-white p-5">
                    <h2 className="font-mono text-xs text-accent">01 · Inventory integrity</h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                        Stock checks and deductions execute atomically at checkout with frozen line
                        snapshots on every receipt.
                    </p>
                </article>
                <article className="rounded-2xl border border-ink/10 bg-white p-5">
                    <h2 className="font-mono text-xs text-accent">02 · Built to last</h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                        Heavyweight combed cotton, vulcanized rubber, and waxed canvas made in
                        small numbered studio runs.
                    </p>
                </article>
            </section>
        </article>
    );
}
