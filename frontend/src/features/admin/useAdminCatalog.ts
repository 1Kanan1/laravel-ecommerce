import { useEffect, useRef, useState } from 'react';
import { ApiError, apiRequest, extractErrorMessage, isAbortError } from '@/shared/api/client';
import type {
    Category,
    PaginatedResponse,
    PaginationMeta,
    Product,
} from '@/shared/types/api';
import type { CategoryPayload } from './categories/CategoryFormModal';
import type { ProductPayload } from './products/ProductFormModal';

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
    const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);
    const [deletingKey, setDeletingKey] = useState<string | null>(null);

    const loadControllerRef = useRef<AbortController | null>(null);

    async function fetchProductsPage(targetPage: number) {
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
            if (!controller.signal.aborted) setLoadingProducts(false);
        }
    }

    useEffect(() => {
        if (!enabled) return;
        void fetchProductsPage(page);
        return () => loadControllerRef.current?.abort();
    }, [enabled, page]);

    async function runSave(
        url: string,
        method: 'POST' | 'PUT',
        payload: ProductPayload | CategoryPayload,
        fallbackError: string,
        afterSave: () => Promise<unknown>,
    ): Promise<boolean> {
        setSaving(true);
        setFormErrors({});
        setBannerError(null);
        try {
            await apiRequest(url, { method, csrf: true, body: JSON.stringify(payload) });
            await afterSave();
            return true;
        } catch (err) {
            if (err instanceof ApiError && Object.keys(err.errors).length > 0) {
                setFormErrors(err.errors);
            } else {
                setBannerError(extractErrorMessage(err, fallbackError));
            }
            return false;
        } finally {
            setSaving(false);
        }
    }

    async function runDelete(
        key: string,
        url: string,
        fallbackError: string,
        afterDelete: () => Promise<unknown>,
    ): Promise<boolean> {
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

    return {
        products,
        productsMeta,
        page,
        setPage,
        loadingProducts,
        bannerError,
        setBannerError,
        formErrors,
        setFormErrors,
        saving,
        deletingKey,
        saveProduct(editing: Product | null, payload: ProductPayload) {
            return runSave(
                editing ? `/api/admin/products/${editing.id}` : '/api/admin/products',
                editing ? 'PUT' : 'POST',
                payload,
                'Could not save product.',
                () => Promise.all([fetchProductsPage(page), onCatalogChanged()]),
            );
        },
        saveCategory(editing: Category | null, payload: CategoryPayload) {
            return runSave(
                editing ? `/api/admin/categories/${editing.id}` : '/api/admin/categories',
                editing ? 'PUT' : 'POST',
                payload,
                'Could not save category.',
                onCatalogChanged,
            );
        },
        deleteProduct(product: Product) {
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
                        await Promise.all([fetchProductsPage(page), onCatalogChanged()]);
                    }
                },
            );
        },
        deleteCategory(category: Category) {
            return runDelete(
                `category-${category.id}`,
                `/api/admin/categories/${category.id}`,
                'Could not delete category.',
                onCatalogChanged,
            );
        },
    };
}
