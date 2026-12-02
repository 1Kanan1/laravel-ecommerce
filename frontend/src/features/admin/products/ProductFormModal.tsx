import { useState, type FormEvent } from 'react';
import type { Category, Product } from '@/shared/types/api';
import { fieldA11yProps, FormField } from '@/shared/ui/FormField';
import { ModalDialog } from '@/shared/ui/ModalDialog';
import { inputVariants } from '@/shared/ui/variants';
import { AdminFormBody } from '../AdminFormDialog';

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

function initialFormState(product: Product | null, categories: Category[]) {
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

function ProductFormContent({
    product,
    categories,
    saving,
    errors,
    onClose,
    onSubmit,
}: Omit<ProductFormModalProps, 'open' | 'sessionKey'>) {
    const [form, setForm] = useState(() => initialFormState(product, categories));
    const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
        setForm((prev) => ({ ...prev, [key]: value }));

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const parsedDollars = Number.parseFloat(form.priceDollars);
        void onSubmit({
            category_id: Number(form.categoryId),
            name: form.name,
            slug: form.slug || undefined,
            description: form.description || null,
            price_cents: Number.isFinite(parsedDollars) ? Math.round(parsedDollars * 100) : -1,
            stock_quantity: Number(form.stockQuantity),
            image_url: form.imageUrl.trim() || null,
            is_active: form.isActive,
        });
    }

    return (
        <AdminFormBody
            submitLabel="Save product"
            saving={saving}
            onClose={onClose}
            onSubmit={handleSubmit}
        >
            <FormField label="Title" htmlFor="prod-name" error={errors.name?.[0]}>
                <input
                    id="prod-name"
                    type="text"
                    required
                    data-autofocus=""
                    {...fieldA11yProps('prod-name', errors.name?.[0])}
                    value={form.name}
                    onChange={(e) => set('name', e.target.value)}
                    className={inputVariants({ size: 'sm' })}
                />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Category" htmlFor="prod-category" error={errors.category_id?.[0]}>
                    <select
                        id="prod-category"
                        required
                        {...fieldA11yProps('prod-category', errors.category_id?.[0])}
                        value={form.categoryId}
                        onChange={(e) => set('categoryId', e.target.value)}
                        className={inputVariants({ size: 'sm' })}
                    >
                        <option value="" disabled>
                            Select a category…
                        </option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </FormField>

                <FormField label="Slug (optional)" htmlFor="prod-slug" error={errors.slug?.[0]}>
                    <input
                        id="prod-slug"
                        type="text"
                        placeholder="auto-generated"
                        {...fieldA11yProps('prod-slug', errors.slug?.[0])}
                        value={form.slug}
                        onChange={(e) => set('slug', e.target.value)}
                        className={inputVariants({ size: 'sm' })}
                    />
                </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Price (USD)" htmlFor="prod-price" error={errors.price_cents?.[0]}>
                    <input
                        id="prod-price"
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        {...fieldA11yProps('prod-price', errors.price_cents?.[0])}
                        value={form.priceDollars}
                        onChange={(e) => set('priceDollars', e.target.value)}
                        className={inputVariants({ size: 'sm', mono: true })}
                    />
                </FormField>

                <FormField
                    label="Stock quantity"
                    htmlFor="prod-stock"
                    error={errors.stock_quantity?.[0]}
                >
                    <input
                        id="prod-stock"
                        type="number"
                        min="0"
                        step="1"
                        required
                        {...fieldA11yProps('prod-stock', errors.stock_quantity?.[0])}
                        value={form.stockQuantity}
                        onChange={(e) => set('stockQuantity', e.target.value)}
                        className={inputVariants({ size: 'sm', mono: true })}
                    />
                </FormField>
            </div>

            <FormField label="Image URL (optional)" htmlFor="prod-image" error={errors.image_url?.[0]}>
                <input
                    id="prod-image"
                    type="url"
                    placeholder="https://…"
                    {...fieldA11yProps('prod-image', errors.image_url?.[0])}
                    value={form.imageUrl}
                    onChange={(e) => set('imageUrl', e.target.value)}
                    className={inputVariants({ size: 'sm' })}
                />
            </FormField>

            <FormField label="Description" htmlFor="prod-desc" error={errors.description?.[0]}>
                <textarea
                    id="prod-desc"
                    rows={3}
                    {...fieldA11yProps('prod-desc', errors.description?.[0])}
                    value={form.description}
                    onChange={(e) => set('description', e.target.value)}
                    className={inputVariants({ size: 'sm' })}
                />
            </FormField>

            <label className="flex items-center gap-2.5 text-sm font-medium text-ink">
                <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => set('isActive', e.target.checked)}
                    className="size-4 rounded border-ink/20"
                />
                Active on storefront
            </label>
        </AdminFormBody>
    );
}

export function ProductFormModal({ open, sessionKey, ...props }: ProductFormModalProps) {
    return (
        <ModalDialog open={open} onClose={props.onClose}>
            <ModalDialog.Header
                title={props.product ? 'Edit product' : 'Add product'}
                closeLabel="Close product dialog"
            />
            <ProductFormContent key={sessionKey} {...props} />
        </ModalDialog>
    );
}
