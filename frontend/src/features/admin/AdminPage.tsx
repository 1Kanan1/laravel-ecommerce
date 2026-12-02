import { motion } from 'motion/react';
import { useId, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '@/features/auth/AuthContext';
import type { Category, Product } from '@/shared/types/api';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { EmptyState } from '@/shared/ui/EmptyState';
import { PlusIcon } from '@/shared/ui/Icons';
import { PaginationBar } from '@/shared/ui/PaginationBar';
import { Skeleton } from '@/shared/ui/Skeleton';
import { buttonVariants } from '@/shared/ui/variants';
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

type ActiveModal =
    | { kind: 'product'; open: boolean; item: Product | null; session: number }
    | { kind: 'category'; open: boolean; item: Category | null; session: number };

type PendingDelete =
    | { kind: 'product'; item: Product }
    | { kind: 'category'; item: Category };

export function AdminPage({ categories, onCatalogChanged }: AdminPageProps) {
    const { user, loading: authLoading } = useAuth();
    const isAdmin = !authLoading && user?.role === 'admin';
    const panelId = useId();
    const [tab, setTab] = useState<AdminTab>('products');
    const [modal, setModal] = useState<ActiveModal | null>(null);
    const [sessionSeq, setSessionSeq] = useState(0);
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

    function openModal(next: { kind: 'product'; item: Product | null } | { kind: 'category'; item: Category | null }) {
        const nextSession = sessionSeq + 1;
        setSessionSeq(nextSession);
        catalog.setFormErrors({});
        setModal({ ...next, open: true, session: nextSession });
    }

    const closeModal = () => setModal((prev) => (prev ? { ...prev, open: false } : null));

    async function confirmDelete() {
        if (!pendingDelete) return;
        const target = pendingDelete;
        setPendingDelete(null);
        if (target.kind === 'product') await catalog.deleteProduct(target.item);
        else await catalog.deleteCategory(target.item);
    }

    const productModal = modal?.kind === 'product' ? modal : null;
    const categoryModal = modal?.kind === 'category' ? modal : null;

    return (
        <div className="min-h-[calc(100vh-8rem)] bg-paper-alt px-4 py-10 sm:px-6">
            <div className="mx-auto max-w-6xl">
                <header className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="font-mono text-[11px] tracking-[0.06em] text-ink-muted uppercase">
                            Operations Console
                        </p>
                        <h1 className="mt-1 text-3xl font-normal tracking-[-0.03em] text-ink">
                            Store admin
                        </h1>
                        <p className="mt-1 text-sm text-ink-muted">
                            Manage catalog inventory, draft visibility, and storefront categories.
                        </p>
                    </div>
                    <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() =>
                            openModal(
                                tab === 'products'
                                    ? { kind: 'product', item: null }
                                    : { kind: 'category', item: null },
                            )
                        }
                        className={buttonVariants({ variant: 'accent', size: 'sm' })}
                    >
                        <PlusIcon className="size-4" />
                        {tab === 'products' ? 'Add product' : 'Add category'}
                    </motion.button>
                </header>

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
                                onEdit={(item) => openModal({ kind: 'product', item })}
                                onDelete={(item) => setPendingDelete({ kind: 'product', item })}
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
                            onEdit={(item) => openModal({ kind: 'category', item })}
                            onDelete={(item) => setPendingDelete({ kind: 'category', item })}
                        />
                    )}
                </div>
            </div>

            <ProductFormModal
                open={Boolean(productModal?.open)}
                sessionKey={productModal?.session ?? 0}
                product={productModal?.item ?? null}
                categories={categories}
                saving={catalog.saving}
                errors={catalog.formErrors}
                onClose={closeModal}
                onSubmit={async (payload) => {
                    if (await catalog.saveProduct(productModal?.item ?? null, payload)) {
                        closeModal();
                    }
                }}
            />

            <CategoryFormModal
                open={Boolean(categoryModal?.open)}
                sessionKey={categoryModal?.session ?? 0}
                category={categoryModal?.item ?? null}
                saving={catalog.saving}
                errors={catalog.formErrors}
                onClose={closeModal}
                onSubmit={async (payload) => {
                    if (await catalog.saveCategory(categoryModal?.item ?? null, payload)) {
                        closeModal();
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
