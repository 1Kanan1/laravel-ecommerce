import { formatMoney } from '../../lib/format';
import type { Product } from '../../types/api';
import { DataTable } from '../ui/DataTable';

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
            <div className="mt-5 space-y-3 rounded-xl border border-[#e3e3dc] bg-white p-5">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-10 animate-pulse rounded bg-[#f4f4f0]" />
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
                <tr key={product.id} className="hover:bg-[#f4f4f0]/40">
                    <th scope="row" className="font-semibold text-[#121212]">
                        <div>{product.name}</div>
                        <div className="font-mono text-xs font-normal text-[#595952]">
                            {product.url_slug}
                        </div>
                    </th>
                    <td data-label="Status">
                        <span
                            className={
                                product.is_active
                                    ? 'inline-flex rounded-full bg-[#eaf3f0] px-2.5 py-0.5 text-xs font-semibold text-[#004c3f]'
                                    : 'inline-flex rounded-full bg-[#f4f4f0] px-2.5 py-0.5 text-xs font-semibold text-[#595952]'
                            }
                        >
                            {product.is_active ? 'Active' : 'Draft'}
                        </span>
                    </td>
                    <td data-label="Category" className="text-[#595952]">
                        {product.category?.name ?? '—'}
                    </td>
                    <td
                        data-label="Inventory"
                        className="tabular-nums text-right text-[#121212]"
                    >
                        {product.stock_quantity} in stock
                    </td>
                    <td
                        data-label="Price"
                        className="tabular-nums text-right font-semibold text-[#121212]"
                    >
                        {formatMoney(product.price_cents)}
                    </td>
                    <td data-label="Actions" className="text-right">
                        <div className="inline-flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => onEdit(product)}
                                className="font-semibold text-[#004c3f] hover:underline"
                            >
                                Edit
                            </button>
                            <button
                                type="button"
                                onClick={() => onDelete(product)}
                                className="font-medium text-[#b42318] hover:underline"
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
