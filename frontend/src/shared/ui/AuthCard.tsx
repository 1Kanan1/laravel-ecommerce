import type { ReactNode } from 'react';
import { AlertBanner } from './AlertBanner';

interface AuthCardProps {
    title: string;
    subtitle: string;
    error: string | null;
    children: ReactNode;
    footer: ReactNode;
    belowCard?: ReactNode;
}

export function AuthCard({ title, subtitle, error, children, footer, belowCard }: AuthCardProps) {
    return (
        <section className="mx-auto max-w-md px-4 py-12 sm:px-6 lg:py-16">
            <article className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8">
                <header>
                    <h1 className="text-3xl font-normal tracking-[-0.03em] text-ink">{title}</h1>
                    <p className="mt-1.5 text-sm text-ink-muted">{subtitle}</p>
                </header>
                {error && <AlertBanner message={error} className="mt-5" />}
                {children}
                <footer className="mt-6 text-center text-sm text-ink-muted">{footer}</footer>
            </article>
            {belowCard}
        </section>
    );
}
