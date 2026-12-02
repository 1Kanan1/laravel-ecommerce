import type { Category } from '@/shared/types/api';
import { DataTable } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import { TableRowActions } from '../TableRowActions';

interface AdminCategoriesTableProps {
    categories: Category[];
    deletingKey: string | null;
    onEdit: (category: Category) => void;
    onDelete: (category: Category) => void;
}

export function AdminCategoriesTable({
    categories,
    deletingKey,
    onEdit,
    onDelete,
}: AdminCategoriesTableProps) {
    if (categories.length === 0) {
        return (
            <EmptyState
                className="mt-5"
                title="No categories yet"
                description="Create a category before organizing storefront products."
            />
        );
    }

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
                        <TableRowActions
                            itemName={category.name}
                            deleting={deletingKey === `category-${category.id}`}
                            deleteDisabled={Boolean(deletingKey)}
                            onEdit={() => onEdit(category)}
                            onDelete={() => onDelete(category)}
                        />
                    </td>
                </tr>
            ))}
        </DataTable>
    );
}
