export function ContactPage() {
    return (
        <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
            <header>
                <p className="font-mono text-[11px] tracking-[0.06em] text-ink-muted uppercase">
                    Contact
                </p>
                <h1 className="mt-2 text-4xl font-normal tracking-[-0.04em] text-ink">
                    Reach the studio team.
                </h1>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-muted">
                    Questions about an order receipt, wholesale quantities, or sizing? Reach us
                    directly and we reply within one business day.
                </p>
            </header>

            <address className="mt-8 not-italic">
                <dl className="divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white px-6 text-sm">
                    <div className="flex flex-wrap justify-between gap-2 py-4">
                        <dt className="text-ink-muted">Support email</dt>
                        <dd className="font-mono text-ink">support@shop.test</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 py-4">
                        <dt className="text-ink-muted">Studio hours</dt>
                        <dd className="font-mono text-ink">Mon-Fri · 09:00-18:00 UTC</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 py-4">
                        <dt className="text-ink-muted">Dispatch warehouse</dt>
                        <dd className="font-mono text-ink">Unit 4, Northloom Works</dd>
                    </div>
                </dl>
            </address>
        </section>
    );
}
