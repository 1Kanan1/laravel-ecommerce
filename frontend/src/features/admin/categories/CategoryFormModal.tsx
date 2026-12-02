import { useState, type FormEvent } from 'react';
import type { Category } from '@/shared/types/api';
import { FormField } from '@/shared/ui/FormField';
import { ModalDialog } from '@/shared/ui/ModalDialog';
import { buttonVariants, inputVariants } from '@/shared/ui/variants';

export interface CategoryPayload {
    name: string;
    slug?: string;
}

interface CategoryFormModalProps {
    open: boolean;
    sessionKey: number;
    category: Category | null;
    saving: boolean;
    errors: Record<string, string[]>;
    onClose: () => void;
    onSubmit: (payload: CategoryPayload) => Promise<void>;
}

function CategoryFormBody({
    category,
    saving,
    errors,
    onClose,
    onSubmit,
}: Omit<CategoryFormModalProps, 'open' | 'sessionKey'>) {
    const [name, setName] = useState(category?.name ?? '');
    const [slug, setSlug] = useState(category?.slug ?? '');

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        await onSubmit({
            name,
            slug: slug || undefined,
        });
    }

    return (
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
                        data-autofocus=""
                        aria-invalid={Boolean(errors.name?.[0])}
                        aria-describedby={errors.name?.[0] ? 'cat-name-error' : undefined}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={inputVariants({ size: 'sm' })}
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
                        aria-invalid={Boolean(errors.slug?.[0])}
                        aria-describedby={errors.slug?.[0] ? 'cat-slug-error' : undefined}
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        className={inputVariants({ size: 'sm' })}
                    />
                </FormField>
            </ModalDialog.Body>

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
                    {saving ? 'Saving…' : 'Save category'}
                </button>
            </ModalDialog.Footer>
        </form>
    );
}

export function CategoryFormModal({
    open,
    sessionKey,
    category,
    saving,
    errors,
    onClose,
    onSubmit,
}: CategoryFormModalProps) {
    return (
        <ModalDialog open={open} onClose={onClose}>
            <ModalDialog.Header
                title={category ? 'Edit category' : 'Add category'}
                closeLabel="Close category dialog"
            />
            <CategoryFormBody
                key={sessionKey}
                category={category}
                saving={saving}
                errors={errors}
                onClose={onClose}
                onSubmit={onSubmit}
            />
        </ModalDialog>
    );
}
