import { useState } from 'react';
import { Link } from 'react-router';
import { AdminCategoriesTable } from '../components/admin/AdminCategoriesTable';
import { AdminProductsTable } from '../components/admin/AdminProductsTable';
import { CategoryFormModal } from '../components/admin/CategoryFormModal';
import { ProductFormModal } from '../components/admin/ProductFormModal';
import { PlusIcon } from '../components/Icons';
import { AlertBanner } from '../components/ui/AlertBanner';
import { EmptyState } from '../components/ui/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useAdminCatalog } from '../hooks/useAdminCatalog';
import type { Category, Product } from '../types/api';

interface AdminPageProps {
    categories: Category[];
    onCatalogChanged: () => Promise<void>;
}

type AdminTab = 'products' | 'categories';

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
            <div className="min-h-[60vh] bg-[#f1f1ef] px-4 py-10 sm:px-6">
                <div className="mx-auto max-w-6xl space-y-4">
                    <div className="h-8 w-48 animate-pulse rounded bg-[#e3e3dc]" />
                    <div className="h-64 animate-pulse rounded-xl bg-white" />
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
                        <Link
                            to="/login"
                            className="rounded-md bg-[#004c3f] px-4 py-2.5 text-sm font-semibold text-white"
                        >
                            Sign in
                        </Link>
                        <Link
                            to="/"
                            className="rounded-md border border-[#e3e3dc] px-4 py-2.5 text-sm font-semibold text-[#121212]"
                        >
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
        <div className="min-h-[calc(100vh-8rem)] bg-[#f1f1ef] px-4 py-8 sm:px-6">
            <div className="mx-auto max-w-6xl">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#121212]">
                            Store admin
                        </h1>
                        <p className="mt-1 text-sm text-[#595952]">
                            Manage catalog inventory, draft visibility, and storefront categories.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#121212] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#2a2a28]"
                    >
                        <PlusIcon className="size-4" />
                        {tab === 'products' ? 'Add product' : 'Add category'}
                    </button>
                </div>

                <div className="mt-6 flex gap-1 border-b border-[#e3e3dc]">
                    {(['products', 'categories'] as const).map((nextTab) => {
                        const active = tab === nextTab;
                        const count =
                            nextTab === 'products' ? catalog.products.length : categories.length;
                        return (
                            <button
                                key={nextTab}
                                type="button"
                                onClick={() => {
                                    setTab(nextTab);
                                    catalog.setBannerError(null);
                                }}
                                className={
                                    active
                                        ? 'border-b-2 border-[#121212] px-4 py-2.5 text-sm font-semibold text-[#121212] capitalize'
                                        : 'border-b-2 border-transparent px-4 py-2.5 text-sm font-medium text-[#595952] capitalize hover:text-[#121212]'
                                }
                            >
                                {nextTab} ({count})
                            </button>
                        );
                    })}
                </div>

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
