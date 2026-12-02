import { useEffect, useRef, useState } from 'react';
import { ApiError, apiRequest, extractErrorMessage, isAbortError } from '@/shared/api/client';
import type {
    Category,
    PaginatedResponse,
    PaginationMeta,
    Product,
    ResourceResponse,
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

    const [productErrors, setProductErrors] = useState<Record<string, string[]>>({});
    const [savingProduct, setSavingProduct] = useState(false);

    const [categoryErrors, setCategoryErrors] = useState<Record<string, string[]>>({});
    const [savingCategory, setSavingCategory] = useState(false);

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
            if (!controller.signal.aborted) {
                setLoadingProducts(false);
            }
        }
    }

    useEffect(() => {
        if (!enabled) return;
        void fetchProductsPage(page);
        return () => loadControllerRef.current?.abort();
    }, [enabled, page]);

    async function saveProduct(editing: Product | null, payload: ProductPayload): Promise<boolean> {
        setSavingProduct(true);
        setProductErrors({});
        setBannerError(null);
        try {
            const url = editing ? `/api/admin/products/${editing.id}` : '/api/admin/products';
            await apiRequest<ResourceResponse<Product>>(url, {
                method: editing ? 'PUT' : 'POST',
                csrf: true,
                body: JSON.stringify(payload),
            });
            await Promise.all([fetchProductsPage(page), onCatalogChanged()]);
            return true;
        } catch (err) {
            if (err instanceof ApiError && Object.keys(err.errors).length > 0) {
                setProductErrors(err.errors);
            } else {
                setBannerError(extractErrorMessage(err, 'Could not save product.'));
            }
            return false;
        } finally {
            setSavingProduct(false);
        }
    }

    async function saveCategory(
        editing: Category | null,
        payload: CategoryPayload,
    ): Promise<boolean> {
        setSavingCategory(true);
        setCategoryErrors({});
        setBannerError(null);
        try {
            const url = editing ? `/api/admin/categories/${editing.id}` : '/api/admin/categories';
            await apiRequest<ResourceResponse<Category>>(url, {
                method: editing ? 'PUT' : 'POST',
                csrf: true,
                body: JSON.stringify(payload),
            });
            await onCatalogChanged();
            return true;
        } catch (err) {
            if (err instanceof ApiError && Object.keys(err.errors).length > 0) {
                setCategoryErrors(err.errors);
            } else {
                setBannerError(extractErrorMessage(err, 'Could not save category.'));
            }
            return false;
        } finally {
            setSavingCategory(false);
        }
    }

    async function runDelete(
        key: string,
        url: string,
        fallbackError: string,
        afterDelete: () => Promise<void>,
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
                    await Promise.all([fetchProductsPage(page), onCatalogChanged()]);
                }
            },
        );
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
