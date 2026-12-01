import type { PaginationMeta } from '@/shared/types/api';
import { buttonVariants } from '@/shared/ui/variants';

interface PaginationBarProps {
    meta: PaginationMeta;
    onPageChange: (page: number) => void;
}

export function PaginationBar({ meta, onPageChange }: PaginationBarProps) {
    if (meta.last_page <= 1) {
        return null;
    }

    return (
        <nav
            aria-label="Catalog pagination"
            className="mt-10 flex items-center justify-between border-t border-ink/10 pt-6 text-sm"
        >
            <button
                type="button"
                disabled={meta.current_page <= 1}
                onClick={() => onPageChange(meta.current_page - 1)}
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
                Previous
            </button>
            <span className="font-mono tabular-nums text-xs text-ink-muted">
                Page {meta.current_page} of {meta.last_page}
            </span>
            <button
                type="button"
                disabled={meta.current_page >= meta.last_page}
                onClick={() => onPageChange(meta.current_page + 1)}
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
                Next
            </button>
        </nav>
    );
}
