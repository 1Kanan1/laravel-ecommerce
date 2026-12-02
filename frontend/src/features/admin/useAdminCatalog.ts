import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, apiRequest, extractErrorMessage, isAbortError } from '@/shared/api/client';
import type {
    Category,
    PaginatedResponse,
    PaginationMeta,
    Product,
    ResourceResponse,
} from '@/shared/types/api';
import type { CategoryPayload } from './CategoryFormModal';
import type { ProductPayload } from './ProductFormModal';

interface UseAdminCatalogOptions {
    enabled: boolean;
    onCatalogChanged: () => Promise<void>;
}

export function useAdminCatalog({ enabled, onCatalogChanged }: UseAdminCatalogOptions) {
    const [products, setProducts] = useState<Product[]>([]);
    const [productsMeta, setProductsMeta] = useState<PaginationMeta | null>(null);
    const [page, setPage] = useState(1);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [bannerError, setBannerError] = useState<string | null>(null);

    const [productErrors, setProductErrors] = useState<Record<string, string[]>>({});
    const [savingProduct, setSavingProduct] = useState(false);

    const [categoryErrors, setCategoryErrors] = useState<Record<string, string[]>>({});
    const [savingCategory, setSavingCategory] = useState(false);

    const [deletingKey, setDeletingKey] = useState<string | null>(null);

    const loadControllerRef = useRef<AbortController | null>(null);

    const loadProducts = useCallback(
        async (targetPage = page) => {
            if (!enabled) return;
            loadControllerRef.current?.abort();
            const controller = new AbortController();
            loadControllerRef.current = controller;

            setLoadingProducts(true);
            try {
                const response = await apiRequest<PaginatedResponse<Product>>(
                    `/api/admin/products?page=${targetPage}`,
                    { signal: controller.signal },
                );
                setProducts(response.data);
                setProductsMeta(response.meta);
                setBannerError(null);
            } catch (err) {
                if (!isAbortError(err)) {
                    setBannerError(extractErrorMessage(err, 'Failed to load products.'));
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingProducts(false);
                }
            }
        },
        [enabled, page],
    );

    useEffect(() => {
        if (!enabled) return;
        void loadProducts(page);
        return () => loadControllerRef.current?.abort();
    }, [enabled, page, loadProducts]);

    async function runSave<T>(options: {
        url: string;
        method: 'POST' | 'PUT';
        payload: unknown;
        fallbackError: string;
        setSaving: (saving: boolean) => void;
        setFieldErrors: (errors: Record<string, string[]>) => void;
        afterSave: () => Promise<void>;
    }): Promise<boolean> {
        options.setSaving(true);
        options.setFieldErrors({});
        setBannerError(null);
        try {
            await apiRequest<ResourceResponse<T>>(options.url, {
                method: options.method,
                csrf: true,
                body: JSON.stringify(options.payload),
            });
            await options.afterSave();
            return true;
        } catch (err) {
            if (err instanceof ApiError && Object.keys(err.errors).length > 0) {
                options.setFieldErrors(err.errors);
            } else {
                setBannerError(extractErrorMessage(err, options.fallbackError));
            }
            return false;
        } finally {
            options.setSaving(false);
        }
    }

    async function runDelete(key: string, url: string, fallbackError: string, afterDelete: () => Promise<void>) {
        if (deletingKey) return false;
        setDeletingKey(key);
        setBannerError(null);
        try {
            await apiRequest<null>(url, { method: 'DELETE', csrf: true });
            await afterDelete();
            return true;
        } catch (err) {
            setBannerError(extractErrorMessage(err, fallbackError));
            return false;
        } finally {
            setDeletingKey(null);
        }
    }

    function saveProduct(editing: Product | null, payload: ProductPayload): Promise<boolean> {
        return runSave<Product>({
            url: editing ? `/api/admin/products/${editing.id}` : '/api/admin/products',
            method: editing ? 'PUT' : 'POST',
            payload,
            fallbackError: 'Could not save product.',
            setSaving: setSavingProduct,
            setFieldErrors: setProductErrors,
            afterSave: async () => {
                await Promise.all([loadProducts(page), onCatalogChanged()]);
            },
        });
    }

    function deleteProduct(product: Product): Promise<boolean> {
        const nextPage = products.length === 1 && page > 1 ? page - 1 : page;
        return runDelete(
            `product-${product.id}`,
            `/api/admin/products/${product.id}`,
            'Could not delete product.',
            async () => {
                if (nextPage !== page) {
                    setPage(nextPage);
                    await onCatalogChanged();
                } else {
                    await Promise.all([loadProducts(page), onCatalogChanged()]);
                }
            },
        );
    }

    function saveCategory(editing: Category | null, payload: CategoryPayload): Promise<boolean> {
        return runSave<Category>({
            url: editing ? `/api/admin/categories/${editing.id}` : '/api/admin/categories',
            method: editing ? 'PUT' : 'POST',
            payload,
            fallbackError: 'Could not save category.',
            setSaving: setSavingCategory,
            setFieldErrors: setCategoryErrors,
            afterSave: onCatalogChanged,
        });
    }

    function deleteCategory(category: Category): Promise<boolean> {
        return runDelete(
            `category-${category.id}`,
            `/api/admin/categories/${category.id}`,
            'Could not delete category.',
            onCatalogChanged,
        );
    }

    return {
        products,
        productsMeta,
        page,
        setPage,
        loadingProducts,
        bannerError,
        setBannerError,
        productErrors,
        setProductErrors,
        savingProduct,
        categoryErrors,
        setCategoryErrors,
        savingCategory,
        deletingKey,
        saveProduct,
        deleteProduct,
        saveCategory,
        deleteCategory,
    };
}
