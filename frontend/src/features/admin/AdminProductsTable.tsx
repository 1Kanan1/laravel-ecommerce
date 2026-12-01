import { formatMoney } from '@/shared/lib/format';
import type { Product } from '@/shared/types/api';
import { DataTable } from '@/shared/ui/DataTable';
import { badgeVariants } from '@/shared/ui/variants';

interface AdminProductsTableProps {
    products: Product[];
    loading: boolean;
    onEdit: (product: Product) => void;
    onDelete: (product: Product) => void;
}

export function AdminProductsTable({
    products,
    loading,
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

    return (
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
            {products.map((product) => (
                <tr key={product.id} className="hover:bg-paper">
                    <th scope="row" className="font-medium text-ink">
                        <div>{product.name}</div>
                        <div className="font-mono text-[11px] font-normal text-ink-muted">
                            {product.url_slug}
                        </div>
                    </th>
                    <td data-label="Status">
                        <span className={badgeVariants({ tone: product.is_active ? 'moss' : 'neutral' })}>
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
                                onClick={() => onEdit(product)}
                                className="font-medium text-accent hover:underline"
                            >
                                Edit
                            </button>
                            <button
                                type="button"
                                onClick={() => onDelete(product)}
                                className="text-ink-muted hover:text-danger hover:underline"
                            >
                                Delete
                            </button>
                        </div>
                    </td>
                </tr>
            ))}
        </DataTable>
    );
}
