import { formatMoney } from '@/shared/lib/format';
import type { PaginationMeta, Product } from '@/shared/types/api';
import { DataTable } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import { badgeVariants, buttonVariants } from '@/shared/ui/variants';

interface AdminProductsTableProps {
    products: Product[];
    meta: PaginationMeta | null;
    loading: boolean;
    deletingKey: string | null;
    onPageChange: (page: number) => void;
    onEdit: (product: Product) => void;
    onDelete: (product: Product) => void;
}

export function AdminProductsTable({
    products,
    meta,
    loading,
    deletingKey,
    onPageChange,
    onEdit,
    onDelete,
}: AdminProductsTableProps) {
    if (loading) {
        return (
            <div className="mt-5 space-y-3 rounded-2xl border border-ink/10 bg-white p-5">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-10 animate-pulse rounded-lg bg-paper-alt" />
                ))}
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <EmptyState
                className="mt-5"
                title="No products yet"
                description="Add a product to start populating the storefront catalog."
            />
        );
    }

    return (
        <>
            <DataTable
                className="mt-5"
                caption="Store products inventory"
                headers={
                    <>
                        <th scope="col">Product</th>
                        <th scope="col">Status</th>
                        <th scope="col">Category</th>
                        <th scope="col" className="text-right">
                            Inventory
                        </th>
                        <th scope="col" className="text-right">
                            Price
                        </th>
                        <th scope="col" className="text-right">
                            Actions
                        </th>
                    </>
                }
            >
                {products.map((product) => {
                    const isDeleting = deletingKey === `product-${product.id}`;
                    return (
                        <tr key={product.id} className="hover:bg-paper">
                            <th scope="row" className="font-medium text-ink">
                                <div>{product.name}</div>
                                <div className="font-mono text-[11px] font-normal text-ink-muted">
                                    {product.url_slug}
                                </div>
                            </th>
                            <td data-label="Status">
                                <span
                                    className={badgeVariants({
                                        tone: product.is_active ? 'moss' : 'neutral',
                                    })}
                                >
                                    {product.is_active ? 'Active' : 'Draft'}
                                </span>
                            </td>
                            <td data-label="Category" className="text-ink-muted">
                                {product.category?.name ?? '—'}
                            </td>
                            <td
                                data-label="Inventory"
                                className="font-mono tabular-nums text-right text-ink"
                            >
                                {product.stock_quantity} in stock
                            </td>
                            <td
                                data-label="Price"
                                className="font-mono tabular-nums text-right font-medium text-ink"
                            >
                                {formatMoney(product.price_cents)}
                            </td>
                            <td data-label="Actions" className="text-right">
                                <div className="inline-flex items-center gap-3">
                                    <button
                                        type="button"
                                        aria-label={`Edit ${product.name}`}
                                        onClick={() => onEdit(product)}
                                        className="font-medium text-accent hover:underline"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={`Delete ${product.name}`}
                                        disabled={Boolean(deletingKey)}
                                        onClick={() => onDelete(product)}
                                        className="text-ink-muted hover:text-danger hover:underline disabled:cursor-not-allowed disabled:opacity-45"
                                    >
                                        {isDeleting ? 'Deleting…' : 'Delete'}
                                    </button>
                                </div>
                            </td>
                        </tr>
                    );
                })}
            </DataTable>

            {meta && meta.last_page > 1 && (
                <nav
                    aria-label="Admin products pagination"
                    className="mt-5 flex items-center justify-between gap-3"
                >
                    <p className="font-mono tabular-nums text-xs text-ink-muted">
                        Page {meta.current_page} of {meta.last_page} ({meta.total} products)
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={meta.current_page <= 1}
                            onClick={() => onPageChange(meta.current_page - 1)}
                            className={buttonVariants({ variant: 'outline', size: 'xs' })}
                        >
                            Previous
                        </button>
                        <button
                            type="button"
                            disabled={meta.current_page >= meta.last_page}
                            onClick={() => onPageChange(meta.current_page + 1)}
                            className={buttonVariants({ variant: 'outline', size: 'xs' })}
                        >
                            Next
                        </button>
                    </div>
                </nav>
            )}
        </>
    );
}
