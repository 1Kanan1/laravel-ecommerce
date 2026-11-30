import type { Category } from '../../types/api';
import { DataTable } from '../ui/DataTable';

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
                <tr key={category.id} className="hover:bg-[#f4f4f0]/40">
                    <th scope="row" className="font-semibold text-[#121212]">
                        {category.name}
                    </th>
                    <td data-label="Slug" className="font-mono text-xs text-[#595952]">
                        {category.slug}
                    </td>
                    <td
                        data-label="Active products"
                        className="tabular-nums text-right text-[#121212]"
                    >
                        {category.products_count ?? 0}
                    </td>
                    <td data-label="Actions" className="text-right">
                        <div className="inline-flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => onEdit(category)}
                                className="font-semibold text-[#004c3f] hover:underline"
                            >
                                Edit
                            </button>
                            <button
                                type="button"
                                onClick={() => onDelete(category)}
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
