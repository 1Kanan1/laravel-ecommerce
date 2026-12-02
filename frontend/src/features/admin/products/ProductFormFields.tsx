import type { Category } from '@/shared/types/api';
import { FormField } from '@/shared/ui/FormField';
import { inputVariants } from '@/shared/ui/variants';

export interface ProductFormState {
    categoryId: string;
    name: string;
    slug: string;
    description: string;
    priceDollars: string;
    stockQuantity: string;
    imageUrl: string;
    isActive: boolean;
}

interface ProductFormFieldsProps {
    form: ProductFormState;
    categories: Category[];
    errors: Record<string, string[]>;
    onChange: <K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) => void;
}

export function ProductFormFields({ form, categories, errors, onChange }: ProductFormFieldsProps) {
    const fieldA11y = (field: string, htmlFor: string) => ({
        'aria-invalid': Boolean(errors[field]?.[0]),
        'aria-describedby': errors[field]?.[0] ? `${htmlFor}-error` : undefined,
    });

    return (
        <>
            <FormField label="Title" htmlFor="prod-name" error={errors.name?.[0]}>
                <input
                    id="prod-name"
                    type="text"
                    required
                    data-autofocus=""
                    {...fieldA11y('name', 'prod-name')}
                    value={form.name}
                    onChange={(e) => onChange('name', e.target.value)}
                    className={inputVariants({ size: 'sm' })}
                />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Category" htmlFor="prod-category" error={errors.category_id?.[0]}>
                    <select
                        id="prod-category"
                        required
                        {...fieldA11y('category_id', 'prod-category')}
                        value={form.categoryId}
                        onChange={(e) => onChange('categoryId', e.target.value)}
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
                        {...fieldA11y('slug', 'prod-slug')}
                        value={form.slug}
                        onChange={(e) => onChange('slug', e.target.value)}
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
                        {...fieldA11y('price_cents', 'prod-price')}
                        value={form.priceDollars}
                        onChange={(e) => onChange('priceDollars', e.target.value)}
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
                        {...fieldA11y('stock_quantity', 'prod-stock')}
                        value={form.stockQuantity}
                        onChange={(e) => onChange('stockQuantity', e.target.value)}
                        className={inputVariants({ size: 'sm', mono: true })}
                    />
                </FormField>
            </div>

            <FormField
                label="Image URL (optional)"
                htmlFor="prod-image"
                error={errors.image_url?.[0]}
            >
                <input
                    id="prod-image"
                    type="url"
                    placeholder="https://…"
                    {...fieldA11y('image_url', 'prod-image')}
                    value={form.imageUrl}
                    onChange={(e) => onChange('imageUrl', e.target.value)}
                    className={inputVariants({ size: 'sm' })}
                />
            </FormField>

            <FormField label="Description" htmlFor="prod-desc" error={errors.description?.[0]}>
                <textarea
                    id="prod-desc"
                    rows={3}
                    {...fieldA11y('description', 'prod-desc')}
                    value={form.description}
                    onChange={(e) => onChange('description', e.target.value)}
                    className={inputVariants({ size: 'sm' })}
                />
            </FormField>

            <label className="flex items-center gap-2.5 text-sm font-medium text-ink">
                <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => onChange('isActive', e.target.checked)}
                    className="size-4 rounded border-ink/20"
                />
                Active on storefront
            </label>
        </>
    );
}
