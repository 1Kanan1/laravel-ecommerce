import { useId, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '@/features/auth/AuthContext';
import type { Category, Product } from '@/shared/types/api';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { EmptyState } from '@/shared/ui/EmptyState';
import { PaginationBar } from '@/shared/ui/PaginationBar';
import { Skeleton } from '@/shared/ui/Skeleton';
import { buttonVariants } from '@/shared/ui/variants';
import { AdminHeader } from './AdminHeader';
import { AdminTabs, type AdminTab } from './AdminTabs';
import { ConfirmDeleteDialog } from './ConfirmDeleteDialog';
import { AdminCategoriesTable } from './categories/AdminCategoriesTable';
import { CategoryFormModal } from './categories/CategoryFormModal';
import { AdminProductsTable } from './products/AdminProductsTable';
import { ProductFormModal } from './products/ProductFormModal';
import { useAdminCatalog } from './useAdminCatalog';

interface AdminPageProps {
    categories: Category[];
    onCatalogChanged: () => Promise<void>;
}

type PendingDelete =
    | { kind: 'product'; item: Product }
    | { kind: 'category'; item: Category };

export function AdminPage({ categories, onCatalogChanged }: AdminPageProps) {
    const { user, loading: authLoading } = useAuth();
    const isAdmin = !authLoading && user?.role === 'admin';
    const panelId = useId();
    const [tab, setTab] = useState<AdminTab>('products');

    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [productModalOpen, setProductModalOpen] = useState(false);
    const [productSession, setProductSession] = useState(0);

    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [categoryModalOpen, setCategoryModalOpen] = useState(false);
    const [categorySession, setCategorySession] = useState(0);

    const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

    const catalog = useAdminCatalog({ enabled: isAdmin, onCatalogChanged });

    if (authLoading) {
        return (
            <div className="min-h-[60vh] bg-paper-alt px-4 py-10 sm:px-6">
                <div className="mx-auto max-w-6xl space-y-4">
                    <Skeleton className="h-8 w-48 rounded bg-line" />
                    <Skeleton className="h-64 rounded-2xl bg-white" />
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

    function openProductModal(product: Product | null) {
        setEditingProduct(product);
        catalog.setProductErrors({});
        setProductSession((prev) => prev + 1);
        setProductModalOpen(true);
    }

    function openCategoryModal(category: Category | null) {
        setEditingCategory(category);
        catalog.setCategoryErrors({});
        setCategorySession((prev) => prev + 1);
        setCategoryModalOpen(true);
    }

    function openCreateModal() {
        if (tab === 'products') {
            openProductModal(null);
        } else {
            openCategoryModal(null);
        }
    }

    async function confirmDelete() {
        if (!pendingDelete) return;
        const target = pendingDelete;
        setPendingDelete(null);
        if (target.kind === 'product') {
            await catalog.deleteProduct(target.item);
        } else {
            await catalog.deleteCategory(target.item);
        }
    }

    return (
        <div className="min-h-[calc(100vh-8rem)] bg-paper-alt px-4 py-10 sm:px-6">
            <div className="mx-auto max-w-6xl">
                <AdminHeader tab={tab} onCreate={openCreateModal} />

                <AdminTabs
                    tab={tab}
                    productCount={catalog.productsMeta?.total ?? catalog.products.length}
                    categoryCount={categories.length}
                    panelId={panelId}
                    onSelect={(nextTab) => {
                        setTab(nextTab);
                        catalog.setBannerError(null);
                    }}
                />

                {catalog.bannerError && (
                    <AlertBanner message={catalog.bannerError} className="mt-5" />
                )}

                <div id={panelId} role="tabpanel" aria-labelledby={`admin-tab-${tab}`}>
                    {tab === 'products' ? (
                        <>
                            <AdminProductsTable
                                products={catalog.products}
                                loading={catalog.loadingProducts}
                                deletingKey={catalog.deletingKey}
                                onEdit={openProductModal}
                                onDelete={(product) =>
                                    setPendingDelete({ kind: 'product', item: product })
                                }
                            />
                            {catalog.productsMeta && (
                                <PaginationBar
                                    label="Admin products pagination"
                                    meta={catalog.productsMeta}
                                    onPageChange={catalog.setPage}
                                    className="mt-5"
                                />
                            )}
                        </>
                    ) : (
                        <AdminCategoriesTable
                            categories={categories}
                            deletingKey={catalog.deletingKey}
                            onEdit={openCategoryModal}
                            onDelete={(category) =>
                                setPendingDelete({ kind: 'category', item: category })
                            }
                        />
                    )}
                </div>
            </div>

            <ProductFormModal
                open={productModalOpen}
                sessionKey={productSession}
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
                sessionKey={categorySession}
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

            <ConfirmDeleteDialog
                open={Boolean(pendingDelete)}
                itemKind={pendingDelete?.kind ?? 'product'}
                itemName={pendingDelete?.item.name ?? ''}
                deleting={Boolean(catalog.deletingKey)}
                onCancel={() => setPendingDelete(null)}
                onConfirm={() => void confirmDelete()}
            />
        </div>
    );
}
