import type { FormEvent, ReactNode } from 'react';
import { ModalDialog } from '@/shared/ui/ModalDialog';
import { buttonVariants } from '@/shared/ui/variants';

interface AdminFormBodyProps {
    submitLabel: string;
    saving: boolean;
    onClose: () => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    children: ReactNode;
}

export function AdminFormBody({
    submitLabel,
    saving,
    onClose,
    onSubmit,
    children,
}: AdminFormBodyProps) {
    return (
        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
            <ModalDialog.Body className="space-y-4">{children}</ModalDialog.Body>
            <ModalDialog.Footer className="flex justify-end gap-2">
                <button
                    type="button"
                    onClick={onClose}
                    className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={saving}
                    className={buttonVariants({ variant: 'primary', size: 'sm' })}
                >
                    {saving ? 'Saving…' : submitLabel}
                </button>
            </ModalDialog.Footer>
        </form>
    );
}
