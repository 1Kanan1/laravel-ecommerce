import { Link } from 'react-router';
import { buttonVariants } from '@/shared/ui/variants';

const SHIPPING_TIERS = [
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
] as const;

export function PricingPage() {
    return (
        <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
            <header>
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
            </header>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
                {SHIPPING_TIERS.map((tier) => (
                    <article
                        key={tier.name}
                        className="flex flex-col justify-between rounded-2xl border border-ink/10 bg-white p-6"
                    >
                        <header>
                            <p className="font-mono text-[11px] text-ink-muted uppercase">
                                {tier.note}
                            </p>
                            <h2 className="mt-2 text-lg font-medium tracking-[-0.02em] text-ink">
                                {tier.name}
                            </h2>
                            <p className="mt-3 font-mono text-3xl font-normal text-ink">
                                {tier.price}
                            </p>
                        </header>
                        <p className="mt-3 text-sm leading-relaxed text-ink-muted">{tier.detail}</p>
                    </article>
                ))}
            </div>

            <footer className="mt-10">
                <Link to="/" className={buttonVariants({ variant: 'primary' })}>
                    Browse catalog
                </Link>
            </footer>
        </section>
    );
}
