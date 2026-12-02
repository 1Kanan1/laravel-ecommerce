import { useState, type FormEvent } from 'react';
import type { Category } from '@/shared/types/api';
import { fieldA11yProps, FormField } from '@/shared/ui/FormField';
import { ModalDialog } from '@/shared/ui/ModalDialog';
import { inputVariants } from '@/shared/ui/variants';
import { AdminFormBody } from '../AdminFormDialog';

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

function CategoryFormContent({
    category,
    saving,
    errors,
    onClose,
    onSubmit,
}: Omit<CategoryFormModalProps, 'open' | 'sessionKey'>) {
    const [name, setName] = useState(category?.name ?? '');
    const [slug, setSlug] = useState(category?.slug ?? '');

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        void onSubmit({ name, slug: slug || undefined });
    }

    return (
        <AdminFormBody
            submitLabel="Save category"
            saving={saving}
            onClose={onClose}
            onSubmit={handleSubmit}
        >
            <FormField label="Name" htmlFor="cat-name" error={errors.name?.[0]}>
                <input
                    id="cat-name"
                    type="text"
                    required
                    data-autofocus=""
                    {...fieldA11yProps('cat-name', errors.name?.[0])}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputVariants({ size: 'sm' })}
                />
            </FormField>

            <FormField label="Slug (optional)" htmlFor="cat-slug" error={errors.slug?.[0]}>
                <input
                    id="cat-slug"
                    type="text"
                    placeholder="auto-generated"
                    {...fieldA11yProps('cat-slug', errors.slug?.[0])}
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className={inputVariants({ size: 'sm' })}
                />
            </FormField>
        </AdminFormBody>
    );
}

export function CategoryFormModal({ open, sessionKey, ...props }: CategoryFormModalProps) {
    return (
        <ModalDialog open={open} onClose={props.onClose}>
            <ModalDialog.Header
                title={props.category ? 'Edit category' : 'Add category'}
                closeLabel="Close category dialog"
            />
            <CategoryFormContent key={sessionKey} {...props} />
        </ModalDialog>
    );
}
