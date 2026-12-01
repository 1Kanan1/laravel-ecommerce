import { useId, type ReactNode } from 'react';

interface DataTableProps {
    caption: string;
    headers: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    className?: string;
}

export function DataTable({ caption, headers, children, footer, className = '' }: DataTableProps) {
    const captionId = useId();

    return (
        <div
            className={`overflow-hidden rounded-2xl border border-ink/10 bg-white ${className}`}
        >
            <div tabIndex={0} role="region" aria-labelledby={captionId} className="table-wrapper">
                <table className="responsive-table text-sm">
                    <caption id={captionId} className="sr-only">
                        {caption}
                    </caption>
                    <thead>
                        <tr className="font-mono text-[11px] font-medium tracking-[0.04em] text-ink-muted uppercase">
                            {headers}
                        </tr>
                    </thead>
                    <tbody>{children}</tbody>
                </table>
            </div>
            {footer}
        </div>
    );
}
