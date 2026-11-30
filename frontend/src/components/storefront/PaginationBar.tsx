import type { PaginationMeta } from '../../types/api';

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
            className="mt-10 flex items-center justify-between border-t border-[#e3e3dc] pt-6 text-sm"
        >
            <button
                type="button"
                disabled={meta.current_page <= 1}
                onClick={() => onPageChange(meta.current_page - 1)}
                className="rounded-md border border-[#e3e3dc] px-3.5 py-2 font-medium text-[#121212] hover:border-[#121212] disabled:opacity-40"
            >
                Previous
            </button>
            <span className="tabular-nums text-[#595952]">
                Page {meta.current_page} of {meta.last_page}
            </span>
            <button
                type="button"
                disabled={meta.current_page >= meta.last_page}
                onClick={() => onPageChange(meta.current_page + 1)}
                className="rounded-md border border-[#e3e3dc] px-3.5 py-2 font-medium text-[#121212] hover:border-[#121212] disabled:opacity-40"
            >
                Next
            </button>
        </nav>
    );
}
