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
    const fieldA11y = (field: string, errorId: string) => ({
        'aria-invalid': Boolean(errors[field]?.[0]),
        'aria-describedby': errors[field]?.[0] ? errorId : undefined,
    });

    return (
        <>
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
                    data-autofocus=""
                    {...fieldA11y('name', 'prod-name-error')}
                    value={form.name}
                    onChange={(e) => onChange('name', e.target.value)}
                    className={inputVariants({ size: 'sm' })}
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
                        {...fieldA11y('category_id', 'prod-category-error')}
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
                        {...fieldA11y('slug', 'prod-slug-error')}
                        value={form.slug}
                        onChange={(e) => onChange('slug', e.target.value)}
                        className={inputVariants({ size: 'sm' })}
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
                        {...fieldA11y('price_cents', 'prod-price-error')}
                        value={form.priceDollars}
                        onChange={(e) => onChange('priceDollars', e.target.value)}
                        className={inputVariants({ size: 'sm', mono: true })}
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
                        {...fieldA11y('stock_quantity', 'prod-stock-error')}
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
                errorId="prod-image-error"
            >
                <input
                    id="prod-image"
                    type="url"
                    placeholder="https://…"
                    {...fieldA11y('image_url', 'prod-image-error')}
                    value={form.imageUrl}
                    onChange={(e) => onChange('imageUrl', e.target.value)}
                    className={inputVariants({ size: 'sm' })}
                />
            </FormField>

            <FormField
                label="Description"
                htmlFor="prod-desc"
                error={errors.description?.[0]}
                errorId="prod-desc-error"
            >
                <textarea
                    id="prod-desc"
                    rows={3}
                    {...fieldA11y('description', 'prod-desc-error')}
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
