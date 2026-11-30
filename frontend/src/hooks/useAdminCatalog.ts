import { useCallback, useEffect, useState } from 'react';
import type { CategoryPayload } from '../components/admin/CategoryFormModal';
import type { ProductPayload } from '../components/admin/ProductFormModal';
import { ApiError, apiRequest, ensureCsrfCookie } from '../lib/api';
import type { Category, PaginatedResponse, Product, ResourceResponse } from '../types/api';

interface UseAdminCatalogOptions {
    enabled: boolean;
    onCatalogChanged: () => Promise<void>;
}

export function useAdminCatalog({ enabled, onCatalogChanged }: UseAdminCatalogOptions) {
    const [products, setProducts] = useState<Product[]>([]);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [bannerError, setBannerError] = useState<string | null>(null);

    const [productErrors, setProductErrors] = useState<Record<string, string[]>>({});
    const [savingProduct, setSavingProduct] = useState(false);

    const [categoryErrors, setCategoryErrors] = useState<Record<string, string[]>>({});
    const [savingCategory, setSavingCategory] = useState(false);

    const loadProducts = useCallback(async () => {
        if (!enabled) return;
        setLoadingProducts(true);
        try {
            const response = await apiRequest<PaginatedResponse<Product>>('/api/admin/products');
            setProducts(response.data);
        } catch (err) {
            setBannerError(err instanceof Error ? err.message : 'Failed to load products.');
        } finally {
            setLoadingProducts(false);
        }
    }, [enabled]);

    useEffect(() => {
        if (enabled) {
            void loadProducts();
        }
    }, [enabled, loadProducts]);

    async function saveProduct(editing: Product | null, payload: ProductPayload): Promise<boolean> {
        setSavingProduct(true);
        setProductErrors({});
        setBannerError(null);
        try {
            await ensureCsrfCookie();
            const url = editing ? `/api/admin/products/${editing.id}` : '/api/admin/products';
            await apiRequest<ResourceResponse<Product>>(url, {
                method: editing ? 'PUT' : 'POST',
                body: JSON.stringify(payload),
            });
            await Promise.all([loadProducts(), onCatalogChanged()]);
            return true;
        } catch (err) {
            if (err instanceof ApiError) {
                setProductErrors(err.errors);
                if (Object.keys(err.errors).length === 0) setBannerError(err.message);
            } else {
                setBannerError('Could not save product.');
            }
            return false;
        } finally {
            setSavingProduct(false);
        }
    }

    async function deleteProduct(product: Product) {
        setBannerError(null);
        try {
            await ensureCsrfCookie();
            await apiRequest<null>(`/api/admin/products/${product.id}`, { method: 'DELETE' });
            await Promise.all([loadProducts(), onCatalogChanged()]);
        } catch (err) {
            setBannerError(err instanceof ApiError ? err.message : 'Could not delete product.');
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
            await ensureCsrfCookie();
            const url = editing ? `/api/admin/categories/${editing.id}` : '/api/admin/categories';
            await apiRequest<ResourceResponse<Category>>(url, {
                method: editing ? 'PUT' : 'POST',
                body: JSON.stringify(payload),
            });
            await onCatalogChanged();
            return true;
        } catch (err) {
            if (err instanceof ApiError) {
                setCategoryErrors(err.errors);
                if (Object.keys(err.errors).length === 0) setBannerError(err.message);
            } else {
                setBannerError('Could not save category.');
            }
            return false;
        } finally {
            setSavingCategory(false);
        }
    }

    async function deleteCategory(category: Category) {
        setBannerError(null);
        try {
            await ensureCsrfCookie();
            await apiRequest<null>(`/api/admin/categories/${category.id}`, { method: 'DELETE' });
            await onCatalogChanged();
        } catch (err) {
            setBannerError(err instanceof ApiError ? err.message : 'Could not delete category.');
        }
    }

    return {
        products,
        loadingProducts,
        bannerError,
        setBannerError,
        productErrors,
        setProductErrors,
        savingProduct,
        categoryErrors,
        setCategoryErrors,
        savingCategory,
        saveProduct,
        deleteProduct,
        saveCategory,
        deleteCategory,
    };
}
