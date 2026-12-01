import { useState } from 'react';
import { Link } from 'react-router';
import { AdminCategoriesTable } from './AdminCategoriesTable';
import { AdminHeader } from './AdminHeader';
import { AdminProductsTable } from './AdminProductsTable';
import { AdminTabs, type AdminTab } from './AdminTabs';
import { CategoryFormModal } from './CategoryFormModal';
import { ProductFormModal } from './ProductFormModal';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { EmptyState } from '@/shared/ui/EmptyState';
import { buttonVariants } from '@/shared/ui/variants';
import { useAuth } from '@/features/auth/AuthContext';
import { useAdminCatalog } from './useAdminCatalog';
import type { Category, Product } from '@/shared/types/api';

interface AdminPageProps {
    categories: Category[];
    onCatalogChanged: () => Promise<void>;
}

export function AdminPage({ categories, onCatalogChanged }: AdminPageProps) {
    const { user, loading: authLoading } = useAuth();
    const isAdmin = !authLoading && user?.role === 'admin';
    const [tab, setTab] = useState<AdminTab>('products');

    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [productModalOpen, setProductModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [categoryModalOpen, setCategoryModalOpen] = useState(false);

    const catalog = useAdminCatalog({ enabled: isAdmin, onCatalogChanged });

    if (authLoading) {
        return (
            <div className="min-h-[60vh] bg-paper-alt px-4 py-10 sm:px-6">
                <div className="mx-auto max-w-6xl space-y-4">
                    <div className="h-8 w-48 animate-pulse rounded bg-line" />
                    <div className="h-64 animate-pulse rounded-2xl bg-white" />
                </div>
            </div>
        );
    }

    if (!user || user.role !== 'admin') {
        return (
            <EmptyState
                as="h1"
                bordered={false}
                className="mx-auto max-w-2xl px-4 py-16 sm:px-6"
                title="Admin access required"
                description="Sign in with an administrator account to manage categories and inventory."
                action={
                    <>
                        <Link to="/login" className={buttonVariants({ variant: 'primary' })}>
                            Sign in
                        </Link>
                        <Link to="/" className={buttonVariants({ variant: 'outline' })}>
                            Return to store
                        </Link>
                    </>
                }
            />
        );
    }

    function openCreateModal() {
        if (tab === 'products') {
            setEditingProduct(null);
            catalog.setProductErrors({});
            setProductModalOpen(true);
        } else {
            setEditingCategory(null);
            catalog.setCategoryErrors({});
            setCategoryModalOpen(true);
        }
    }

    return (
        <div className="min-h-[calc(100vh-8rem)] bg-paper-alt px-4 py-10 sm:px-6">
            <div className="mx-auto max-w-6xl">
                <AdminHeader tab={tab} onCreate={openCreateModal} />

                <AdminTabs
                    tab={tab}
                    productCount={catalog.products.length}
                    categoryCount={categories.length}
                    onSelect={(nextTab) => {
                        setTab(nextTab);
                        catalog.setBannerError(null);
                    }}
                />

                {catalog.bannerError && (
                    <AlertBanner message={catalog.bannerError} className="mt-5" />
                )}

                {tab === 'products' ? (
                    <AdminProductsTable
                        products={catalog.products}
                        loading={catalog.loadingProducts}
                        onEdit={(product) => {
                            setEditingProduct(product);
                            catalog.setProductErrors({});
                            setProductModalOpen(true);
                        }}
                        onDelete={(product) => void catalog.deleteProduct(product)}
                    />
                ) : (
                    <AdminCategoriesTable
                        categories={categories}
                        onEdit={(category) => {
                            setEditingCategory(category);
                            catalog.setCategoryErrors({});
                            setCategoryModalOpen(true);
                        }}
                        onDelete={(category) => void catalog.deleteCategory(category)}
                    />
                )}
            </div>

            <ProductFormModal
                open={productModalOpen}
                product={editingProduct}
                categories={categories}
                saving={catalog.savingProduct}
                errors={catalog.productErrors}
                onClose={() => setProductModalOpen(false)}
                onSubmit={async (payload) => {
                    if (await catalog.saveProduct(editingProduct, payload)) {
                        setProductModalOpen(false);
                    }
                }}
            />

            <CategoryFormModal
                open={categoryModalOpen}
                category={editingCategory}
                saving={catalog.savingCategory}
                errors={catalog.categoryErrors}
                onClose={() => setCategoryModalOpen(false)}
                onSubmit={async (payload) => {
                    if (await catalog.saveCategory(editingCategory, payload)) {
                        setCategoryModalOpen(false);
                    }
                }}
            />
        </div>
    );
}
