import { useState, type FormEvent } from 'react';
import type { Category, Product } from '@/shared/types/api';
import { ModalDialog } from '@/shared/ui/ModalDialog';
import { buttonVariants } from '@/shared/ui/variants';
import { ProductFormFields, type ProductFormState } from './ProductFormFields';

export interface ProductPayload {
    category_id: number;
    name: string;
    slug?: string;
    description: string | null;
    price_cents: number;
    stock_quantity: number;
    image_url: string | null;
    is_active: boolean;
}

interface ProductFormModalProps {
    open: boolean;
    sessionKey: number;
    product: Product | null;
    categories: Category[];
    saving: boolean;
    errors: Record<string, string[]>;
    onClose: () => void;
    onSubmit: (payload: ProductPayload) => Promise<void>;
}

function initialFormState(product: Product | null, categories: Category[]): ProductFormState {
    if (!product) {
        return {
            categoryId: categories[0] ? String(categories[0].id) : '',
            name: '',
            slug: '',
            description: '',
            priceDollars: '25.00',
            stockQuantity: '10',
            imageUrl: '',
            isActive: true,
        };
    }

    return {
        categoryId: product.category ? String(product.category.id) : '',
        name: product.name,
        slug: product.slug,
        description: product.description ?? '',
        priceDollars: (product.price_cents / 100).toFixed(2),
        stockQuantity: String(product.stock_quantity),
        imageUrl: product.image_url ?? '',
        isActive: product.is_active,
    };
}

function ProductFormBody({
    product,
    categories,
    saving,
    errors,
    onClose,
    onSubmit,
}: Omit<ProductFormModalProps, 'open' | 'sessionKey'>) {
    const [form, setForm] = useState<ProductFormState>(() => initialFormState(product, categories));

    function updateField<K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) {
        setForm((prev) => ({ ...prev, [key]: value }));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const parsedDollars = Number.parseFloat(form.priceDollars);
        const priceCents = Number.isFinite(parsedDollars) ? Math.round(parsedDollars * 100) : -1;

        await onSubmit({
            category_id: Number(form.categoryId),
            name: form.name,
            slug: form.slug || undefined,
            description: form.description || null,
            price_cents: priceCents,
            stock_quantity: Number(form.stockQuantity),
            image_url: form.imageUrl.trim() || null,
            is_active: form.isActive,
        });
    }

    return (
        <form
            onSubmit={(event) => void handleSubmit(event)}
            className="flex min-h-0 flex-1 flex-col"
        >
            <ModalDialog.Body className="space-y-4">
                <ProductFormFields
                    form={form}
                    categories={categories}
                    errors={errors}
                    onChange={updateField}
                />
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
                    {saving ? 'Saving…' : 'Save product'}
                </button>
            </ModalDialog.Footer>
        </form>
    );
}

export function ProductFormModal({
    open,
    sessionKey,
    product,
    categories,
    saving,
    errors,
    onClose,
    onSubmit,
}: ProductFormModalProps) {
    return (
        <ModalDialog open={open} onClose={onClose}>
            <ModalDialog.Header
                title={product ? 'Edit product' : 'Add product'}
                closeLabel="Close product dialog"
            />
            <ProductFormBody
                key={sessionKey}
                product={product}
                categories={categories}
                saving={saving}
                errors={errors}
                onClose={onClose}
                onSubmit={onSubmit}
            />
        </ModalDialog>
    );
}
