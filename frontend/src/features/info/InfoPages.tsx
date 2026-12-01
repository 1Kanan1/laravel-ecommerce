import { Link } from 'react-router';
import { buttonVariants } from '@/shared/ui/variants';

export function PricingPage() {
    const tiers = [
        {
            name: 'Standard shipping',
            price: '$8',
            note: 'Free on orders over $75',
            detail: 'Tracked 3-5 business day delivery across the continental US with carbon-neutral packaging.',
        },
        {
            name: 'Express studio dispatch',
            price: '$18',
            note: 'Next-day fulfillment',
            detail: 'Priority warehouse pick and 2-day air delivery for in-stock items ordered before 2pm.',
        },
        {
            name: 'Wholesale & studio',
            price: 'Custom',
            note: '20+ units per SKU',
            detail: 'Volume tier pricing for design teams, studios, and small independent retailers.',
        },
    ];

    return (
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
            <p className="font-mono text-[11px] tracking-[0.06em] text-ink-muted uppercase">
                Pricing & Shipping
            </p>
            <h1 className="mt-2 max-w-xl text-4xl font-normal tracking-[-0.04em] text-ink">
                Transparent pricing, zero checkout surprises.
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-muted">
                Every product price in the catalog is stored in exact cents and frozen onto your
                receipt the moment you check out.
            </p>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
                {tiers.map((tier) => (
                    <div
                        key={tier.name}
                        className="flex flex-col justify-between rounded-2xl border border-ink/10 bg-white p-6"
                    >
                        <div>
                            <p className="font-mono text-[11px] text-ink-muted uppercase">
                                {tier.note}
                            </p>
                            <h2 className="mt-2 text-lg font-medium tracking-[-0.02em] text-ink">
                                {tier.name}
                            </h2>
                            <p className="mt-3 font-mono text-3xl font-normal text-ink">
                                {tier.price}
                            </p>
                            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                                {tier.detail}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-10">
                <Link to="/" className={buttonVariants({ variant: 'primary' })}>
                    Browse catalog
                </Link>
            </div>
        </div>
    );
}

export function AboutPage() {
    return (
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
            <p className="font-mono text-[11px] tracking-[0.06em] text-ink-muted uppercase">
                About Northloom
            </p>
            <h1 className="mt-2 text-4xl font-normal tracking-[-0.04em] text-ink">
                Small-batch everyday goods, engineered from the database up.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-ink-muted">
                Northloom is a reference storefront combining tactile everyday apparel and carry
                goods with strict inventory accuracy. Every order runs inside a Postgres transaction
                with deterministic row locks so two shoppers can never buy the same last unit.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-ink/10 bg-white p-5">
                    <p className="font-mono text-xs text-accent">01 · Inventory integrity</p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                        Stock checks and deductions execute atomically at checkout with frozen line
                        snapshots on every receipt.
                    </p>
                </div>
                <div className="rounded-2xl border border-ink/10 bg-white p-5">
                    <p className="font-mono text-xs text-accent">02 · Built to last</p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                        Heavyweight combed cotton, vulcanized rubber, and waxed canvas made in
                        small numbered studio runs.
                    </p>
                </div>
            </div>
        </div>
    );
}

export function ContactPage() {
    return (
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
            <p className="font-mono text-[11px] tracking-[0.06em] text-ink-muted uppercase">
                Contact
            </p>
            <h1 className="mt-2 text-4xl font-normal tracking-[-0.04em] text-ink">
                Reach the studio team.
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-muted">
                Questions about an order receipt, wholesale quantities, or sizing? Reach us directly
                and we reply within one business day.
            </p>

            <dl className="mt-8 divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white px-6 text-sm">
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
        </div>
    );
}
