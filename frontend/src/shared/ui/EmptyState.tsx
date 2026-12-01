import type { ReactNode } from 'react';

interface EmptyStateProps {
    title: string;
    as?: 'h1' | 'p';
    description?: string;
    action?: ReactNode;
    bordered?: boolean;
    className?: string;
}

export function EmptyState({
    title,
    as = 'p',
    description,
    action,
    bordered = true,
    className = '',
}: EmptyStateProps) {
    const container = bordered
        ? 'rounded-2xl border border-ink/10 bg-paper-alt/80 px-6 py-14 text-center'
        : 'flex flex-col items-center justify-center py-12 text-center';
    const Heading = as;
    const headingClass =
        as === 'h1'
            ? 'text-3xl font-normal tracking-[-0.03em] text-ink'
            : 'text-base font-medium text-ink';

    return (
        <div className={`${container} ${className}`}>
            <Heading className={headingClass}>{title}</Heading>
            {description && (
                <p className="mx-auto mt-2 max-w-sm text-sm text-ink-muted">{description}</p>
            )}
            {action && <div className="mt-6 flex justify-center gap-3">{action}</div>}
        </div>
    );
}
