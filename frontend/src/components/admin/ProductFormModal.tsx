import { useEffect, useState, type FormEvent } from 'react';
import type { Category, Product } from '../../types/api';
import { FormField } from '../ui/FormField';
import { ModalDialog } from '../ui/ModalDialog';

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
    product: Product | null;
    categories: Category[];
    saving: boolean;
    errors: Record<string, string[]>;
    onClose: () => void;
    onSubmit: (payload: ProductPayload) => Promise<void>;
}

interface ProductFormState {
    categoryId: string;
    name: string;
    slug: string;
    description: string;
    priceDollars: string;
    stockQuantity: string;
    imageUrl: string;
    isActive: boolean;
}

const INPUT_CLASS =
    'w-full rounded-md border border-[#e3e3dc] bg-white px-3 py-2 text-sm focus:border-[#004c3f] focus:outline-none';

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

export function ProductFormModal({
    open,
    product,
    categories,
    saving,
    errors,
    onClose,
    onSubmit,
}: ProductFormModalProps) {
    const [form, setForm] = useState<ProductFormState>(() => initialFormState(product, categories));

    useEffect(() => {
        if (open) {
            setForm(initialFormState(product, categories));
        }
    }, [open, product, categories]);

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
        <ModalDialog open={open} onClose={onClose}>
            <ModalDialog.Header
                title={product ? 'Edit product' : 'Add product'}
                closeLabel="Close product dialog"
            />

            <form
                onSubmit={(event) => void handleSubmit(event)}
                className="flex min-h-0 flex-1 flex-col"
            >
                <ModalDialog.Body className="space-y-4">
                    <FormField
                        label="Title"
                        htmlFor="prod-name"
                        error={errors.name?.[0]}
                        errorId="prod-name-error"
                    >
                        <input
                            id="prod-name"
                            type="text"
                            required
                            autoFocus
                            aria-invalid={errors.name?.[0] ? 'true' : 'false'}
                            aria-describedby={errors.name?.[0] ? 'prod-name-error' : undefined}
                            value={form.name}
                            onChange={(e) => updateField('name', e.target.value)}
                            className={INPUT_CLASS}
                        />
                    </FormField>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField
                            label="Category"
                            htmlFor="prod-category"
                            error={errors.category_id?.[0]}
                            errorId="prod-category-error"
                        >
                            <select
                                id="prod-category"
                                required
                                aria-invalid={errors.category_id?.[0] ? 'true' : 'false'}
                                aria-describedby={
                                    errors.category_id?.[0] ? 'prod-category-error' : undefined
                                }
                                value={form.categoryId}
                                onChange={(e) => updateField('categoryId', e.target.value)}
                                className={INPUT_CLASS}
                            >
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                        </FormField>

                        <FormField
                            label="Slug (optional)"
                            htmlFor="prod-slug"
                            error={errors.slug?.[0]}
                            errorId="prod-slug-error"
                        >
                            <input
                                id="prod-slug"
                                type="text"
                                placeholder="auto-generated"
                                aria-invalid={errors.slug?.[0] ? 'true' : 'false'}
                                aria-describedby={errors.slug?.[0] ? 'prod-slug-error' : undefined}
                                value={form.slug}
                                onChange={(e) => updateField('slug', e.target.value)}
                                className={INPUT_CLASS}
                            />
                        </FormField>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField
                            label="Price (USD)"
                            htmlFor="prod-price"
                            error={errors.price_cents?.[0]}
                            errorId="prod-price-error"
                        >
                            <input
                                id="prod-price"
                                type="number"
                                step="0.01"
                                min="0"
                                required
                                aria-invalid={errors.price_cents?.[0] ? 'true' : 'false'}
                                aria-describedby={
                                    errors.price_cents?.[0] ? 'prod-price-error' : undefined
                                }
                                value={form.priceDollars}
                                onChange={(e) => updateField('priceDollars', e.target.value)}
                                className={`${INPUT_CLASS} tabular-nums`}
                            />
                        </FormField>

                        <FormField
                            label="Stock quantity"
                            htmlFor="prod-stock"
                            error={errors.stock_quantity?.[0]}
                            errorId="prod-stock-error"
                        >
                            <input
                                id="prod-stock"
                                type="number"
                                min="0"
                                step="1"
                                required
                                aria-invalid={errors.stock_quantity?.[0] ? 'true' : 'false'}
                                aria-describedby={
                                    errors.stock_quantity?.[0] ? 'prod-stock-error' : undefined
                                }
                                value={form.stockQuantity}
                                onChange={(e) => updateField('stockQuantity', e.target.value)}
                                className={`${INPUT_CLASS} tabular-nums`}
                            />
                        </FormField>
                    </div>

                    <FormField
                        label="Image URL (optional)"
                        htmlFor="prod-image"
                        error={errors.image_url?.[0]}
                        errorId="prod-image-error"
                    >
                        <input
                            id="prod-image"
                            type="url"
                            placeholder="https://…"
                            aria-invalid={errors.image_url?.[0] ? 'true' : 'false'}
                            aria-describedby={
                                errors.image_url?.[0] ? 'prod-image-error' : undefined
                            }
                            value={form.imageUrl}
                            onChange={(e) => updateField('imageUrl', e.target.value)}
                            className={INPUT_CLASS}
                        />
                    </FormField>

                    <FormField label="Description" htmlFor="prod-desc">
                        <textarea
                            id="prod-desc"
                            rows={3}
                            value={form.description}
                            onChange={(e) => updateField('description', e.target.value)}
                            className={INPUT_CLASS}
                        />
                    </FormField>

                    <label className="flex items-center gap-2.5 text-sm font-medium text-[#121212]">
                        <input
                            type="checkbox"
                            checked={form.isActive}
                            onChange={(e) => updateField('isActive', e.target.checked)}
                            className="size-4 rounded border-[#e3e3dc]"
                        />
                        Active on storefront
                    </label>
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
                        {saving ? 'Saving…' : 'Save product'}
                    </button>
                </ModalDialog.Footer>
            </form>
        </ModalDialog>
    );
}
