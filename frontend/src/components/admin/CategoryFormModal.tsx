import { useEffect, useState, type FormEvent } from 'react';
import type { Category } from '../../types/api';
import { FormField } from '../ui/FormField';
import { ModalDialog } from '../ui/ModalDialog';

export interface CategoryPayload {
    name: string;
    slug?: string;
}

interface CategoryFormModalProps {
    open: boolean;
    category: Category | null;
    saving: boolean;
    errors: Record<string, string[]>;
    onClose: () => void;
    onSubmit: (payload: CategoryPayload) => Promise<void>;
}

const INPUT_CLASS =
    'w-full rounded-md border border-[#e3e3dc] bg-white px-3 py-2 text-sm focus:border-[#004c3f] focus:outline-none';

export function CategoryFormModal({
    open,
    category,
    saving,
    errors,
    onClose,
    onSubmit,
}: CategoryFormModalProps) {
    const [name, setName] = useState('');
    const [slug, setSlug] = useState('');

    useEffect(() => {
        if (!open) return;
        setName(category?.name ?? '');
        setSlug(category?.slug ?? '');
    }, [open, category]);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        await onSubmit({
            name,
            slug: slug || undefined,
        });
    }

    return (
        <ModalDialog open={open} onClose={onClose}>
            <ModalDialog.Header
                title={category ? 'Edit category' : 'Add category'}
                closeLabel="Close category dialog"
            />

            <form
                onSubmit={(event) => void handleSubmit(event)}
                className="flex min-h-0 flex-1 flex-col"
            >
                <ModalDialog.Body className="space-y-4">
                    <FormField
                        label="Name"
                        htmlFor="cat-name"
                        error={errors.name?.[0]}
                        errorId="cat-name-error"
                    >
                        <input
                            id="cat-name"
                            type="text"
                            required
                            autoFocus
                            aria-invalid={errors.name?.[0] ? 'true' : 'false'}
                            aria-describedby={errors.name?.[0] ? 'cat-name-error' : undefined}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className={INPUT_CLASS}
                        />
                    </FormField>

                    <FormField
                        label="Slug (optional)"
                        htmlFor="cat-slug"
                        error={errors.slug?.[0]}
                        errorId="cat-slug-error"
                    >
                        <input
                            id="cat-slug"
                            type="text"
                            placeholder="auto-generated"
                            aria-invalid={errors.slug?.[0] ? 'true' : 'false'}
                            aria-describedby={errors.slug?.[0] ? 'cat-slug-error' : undefined}
                            value={slug}
                            onChange={(e) => setSlug(e.target.value)}
                            className={INPUT_CLASS}
                        />
                    </FormField>
                </ModalDialog.Body>

                <ModalDialog.Footer className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-md border border-[#e3e3dc] px-4 py-2 text-sm font-medium text-[#121212] hover:bg-[#f4f4f0]"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-md bg-[#121212] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2a2a28] disabled:opacity-50"
                    >
                        {saving ? 'Saving…' : 'Save category'}
                    </button>
                </ModalDialog.Footer>
            </form>
        </ModalDialog>
    );
}
