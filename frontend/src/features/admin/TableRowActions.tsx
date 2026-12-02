interface TableRowActionsProps {
    itemName: string;
    deleting: boolean;
    deleteDisabled: boolean;
    onEdit: () => void;
    onDelete: () => void;
}

export function TableRowActions({
    itemName,
    deleting,
    deleteDisabled,
    onEdit,
    onDelete,
}: TableRowActionsProps) {
    return (
        <div className="inline-flex items-center gap-3">
            <button
                type="button"
                aria-label={`Edit ${itemName}`}
                onClick={onEdit}
                className="font-medium text-accent hover:underline"
            >
                Edit
            </button>
            <button
                type="button"
                aria-label={`Delete ${itemName}`}
                disabled={deleteDisabled}
                onClick={onDelete}
                className="text-ink-muted hover:text-danger hover:underline disabled:cursor-not-allowed disabled:opacity-45"
            >
                {deleting ? 'Deleting…' : 'Delete'}
            </button>
        </div>
    );
}
