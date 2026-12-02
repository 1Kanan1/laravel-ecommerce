import { formatMoney } from '@/shared/lib/format';
import type { Product } from '@/shared/types/api';
import { DataTable } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import { TableSkeleton } from '@/shared/ui/Skeleton';
import { badgeVariants } from '@/shared/ui/variants';
import { TableRowActions } from '../TableRowActions';

interface AdminProductsTableProps {
    products: Product[];
    loading: boolean;
    deletingKey: string | null;
    onEdit: (product: Product) => void;
    onDelete: (product: Product) => void;
}

export function AdminProductsTable({
    products,
    loading,
    deletingKey,
    onEdit,
    onDelete,
}: AdminProductsTableProps) {
    if (loading) {
        return <TableSkeleton rows={4} rowHeight="h-10" boxed className="mt-5" />;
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
                        <TableRowActions
                            itemName={product.name}
                            deleting={deletingKey === `product-${product.id}`}
                            deleteDisabled={Boolean(deletingKey)}
                            onEdit={() => onEdit(product)}
                            onDelete={() => onDelete(product)}
                        />
                    </td>
                </tr>
            ))}
        </DataTable>
    );
}
