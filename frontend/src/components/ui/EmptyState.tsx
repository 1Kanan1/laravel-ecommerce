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
        ? 'rounded-xl border border-[#e3e3dc] bg-[#f4f4f0]/60 px-6 py-14 text-center'
        : 'flex flex-col items-center justify-center py-12 text-center';
    const Heading = as;
    const headingClass =
        as === 'h1' ? 'text-2xl font-bold text-[#121212]' : 'text-base font-semibold text-[#121212]';

    return (
        <div className={`${container} ${className}`}>
            <Heading className={headingClass}>{title}</Heading>
            {description && (
                <p className="mx-auto mt-1.5 max-w-sm text-sm text-[#595952]">{description}</p>
            )}
            {action && <div className="mt-5 flex justify-center gap-3">{action}</div>}
        </div>
    );
}
