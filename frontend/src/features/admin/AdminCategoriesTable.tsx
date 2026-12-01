import type { Category } from '@/shared/types/api';
import { DataTable } from '@/shared/ui/DataTable';

interface AdminCategoriesTableProps {
    categories: Category[];
    onEdit: (category: Category) => void;
    onDelete: (category: Category) => void;
}

export function AdminCategoriesTable({
    categories,
    onEdit,
    onDelete,
}: AdminCategoriesTableProps) {
    return (
        <DataTable
            className="mt-5"
            caption="Store categories"
            headers={
                <>
                    <th scope="col">Name</th>
                    <th scope="col">Slug</th>
                    <th scope="col" className="text-right">
                        Active products
                    </th>
                    <th scope="col" className="text-right">
                        Actions
                    </th>
                </>
            }
        >
            {categories.map((category) => (
                <tr key={category.id} className="hover:bg-paper">
                    <th scope="row" className="font-medium text-ink">
                        {category.name}
                    </th>
                    <td data-label="Slug" className="font-mono text-xs text-ink-muted">
                        {category.slug}
                    </td>
                    <td
                        data-label="Active products"
                        className="font-mono tabular-nums text-right text-ink"
                    >
                        {category.products_count ?? 0}
                    </td>
                    <td data-label="Actions" className="text-right">
                        <div className="inline-flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => onEdit(category)}
                                className="font-medium text-accent hover:underline"
                            >
                                Edit
                            </button>
                            <button
                                type="button"
                                onClick={() => onDelete(category)}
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
