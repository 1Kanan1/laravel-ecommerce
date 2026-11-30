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
        <div className={`overflow-hidden rounded-xl border border-[#e3e3dc] bg-white ${className}`}>
            <div tabIndex={0} role="region" aria-labelledby={captionId} className="table-wrapper">
                <table className="responsive-table text-sm">
                    <caption id={captionId} className="sr-only">
                        {caption}
                    </caption>
                    <thead>
                        <tr className="text-xs font-semibold tracking-wide text-[#595952] uppercase">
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
