import { ModalDialog } from '@/shared/ui/ModalDialog';
import { buttonVariants } from '@/shared/ui/variants';

interface ConfirmDeleteDialogProps {
    open: boolean;
    itemKind: 'product' | 'category';
    itemName: string;
    deleting: boolean;
    onCancel: () => void;
    onConfirm: () => void;
}

export function ConfirmDeleteDialog({
    open,
    itemKind,
    itemName,
    deleting,
    onCancel,
    onConfirm,
}: ConfirmDeleteDialogProps) {
    return (
        <ModalDialog open={open} onClose={onCancel}>
            <ModalDialog.Header
                title={itemKind === 'category' ? 'Delete category?' : 'Delete product?'}
                closeLabel="Close delete confirmation"
            />
            <ModalDialog.Body>
                <p className="text-sm text-ink-muted">
                    Permanently remove <span className="font-medium text-ink">{itemName}</span>?
                    This action cannot be undone.
                </p>
            </ModalDialog.Body>
            <ModalDialog.Footer className="flex justify-end gap-2">
                <button
                    type="button"
                    data-autofocus=""
                    onClick={onCancel}
                    className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                    Cancel
                </button>
                <button
                    type="button"
                    disabled={deleting}
                    onClick={onConfirm}
                    className={buttonVariants({ variant: 'accent', size: 'sm' })}
                >
                    Delete
                </button>
            </ModalDialog.Footer>
        </ModalDialog>
    );
}
