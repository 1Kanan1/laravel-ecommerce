interface SkeletonProps {
    className: string;
}

export function Skeleton({ className }: SkeletonProps) {
    return <div aria-hidden="true" className={`animate-pulse ${className}`} />;
}

interface TableSkeletonProps {
    rows?: number;
    rowHeight?: string;
    boxed?: boolean;
    className?: string;
}

export function TableSkeleton({
    rows = 3,
    rowHeight = 'h-12',
    boxed = false,
    className = '',
}: TableSkeletonProps) {
    const containerClass = boxed
        ? `space-y-3 rounded-2xl border border-ink/10 bg-white p-5 ${className}`
        : `space-y-3 ${className}`;
    const barTone = boxed ? 'rounded-lg bg-paper-alt' : 'rounded-xl bg-oat';

    return (
        <div aria-busy="true" className={containerClass}>
            {Array.from({ length: rows }).map((_, idx) => (
                <Skeleton key={idx} className={`${rowHeight} ${barTone}`} />
            ))}
        </div>
    );
}
