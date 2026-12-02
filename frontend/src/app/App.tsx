import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes } from 'react-router';
import { StoreHeader } from '@/app/layout/StoreHeader';
import { AdminPage } from '@/features/admin/AdminPage';
import { AuthProvider } from '@/features/auth/AuthContext';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { CartProvider } from '@/features/cart/CartContext';
import { CartDrawer } from '@/features/cart/CartDrawer';
import { ProductDetailPage } from '@/features/catalog/ProductDetailPage';
import { StorefrontPage } from '@/features/catalog/StorefrontPage';
import { AboutPage, ContactPage, PricingPage } from '@/features/info/InfoPages';
import { OrderDetailPage } from '@/features/orders/OrderDetailPage';
import { OrdersPage } from '@/features/orders/OrdersPage';
import { CommandPalette } from '@/features/search/CommandPalette';
import { apiRequest, isAbortError } from '@/shared/api/client';
import { initFormAriaSync } from '@/shared/lib/formValidation';
import type { Category, ResourceResponse } from '@/shared/types/api';

function StoreShell() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [commandOpen, setCommandOpen] = useState(false);

    const loadCategories = useCallback(async (signal?: AbortSignal) => {
        try {
            const response = await apiRequest<ResourceResponse<Category[]>>('/api/categories', {
                signal,
            });
            setCategories(response.data);
        } catch (err) {
            if (!isAbortError(err)) {
                return;
            }
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        void loadCategories(controller.signal);
        return () => controller.abort();
    }, [loadCategories]);

    useEffect(() => initFormAriaSync(), []);

    useEffect(() => {
        function handleShortcut(event: KeyboardEvent) {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                setCommandOpen((prev) => !prev);
            }
        }
        window.addEventListener('keydown', handleShortcut);
        return () => window.removeEventListener('keydown', handleShortcut);
    }, []);

    const openCommand = useCallback(() => setCommandOpen(true), []);
    const closeCommand = useCallback(() => setCommandOpen(false), []);
    const reloadCategories = useCallback(() => loadCategories(), [loadCategories]);

    return (
        <div className="flex min-h-screen flex-col bg-paper text-ink">
            <a
                href="#main-content"
                className="visually-hidden fixed top-2 left-2 z-50 rounded-full bg-ink px-3.5 py-2 text-xs font-medium text-paper"
            >
                Skip to main content
            </a>

            <StoreHeader onOpenCommand={openCommand} />

            <main id="main-content" className="flex-1">
                <Routes>
                    <Route
                        path="/"
                        element={
                            <StorefrontPage
                                categories={categories}
                                onOpenCommand={openCommand}
                            />
                        }
                    />
                    <Route path="/pricing" element={<PricingPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/products/:productSlug" element={<ProductDetailPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/orders" element={<OrdersPage />} />
                    <Route path="/orders/:orderId" element={<OrderDetailPage />} />
                    <Route
                        path="/admin"
                        element={
                            <AdminPage
                                categories={categories}
                                onCatalogChanged={reloadCategories}
                            />
                        }
                    />
                    <Route
                        path="*"
                        element={
                            <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
                                <h1 className="text-3xl font-normal tracking-[-0.03em] text-ink">
                                    Page not found
                                </h1>
                                <Link
                                    to="/"
                                    className="mt-6 inline-block rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper"
                                >
                                    Return to store
                                </Link>
                            </div>
                        }
                    />
                </Routes>
            </main>

            <footer className="border-t border-ink/10 bg-paper-alt px-4 py-8 text-xs text-ink-muted sm:px-6">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-2 font-medium tracking-[-0.02em] text-ink">
                        <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-accent"
                        />
                        Northloom
                    </span>
                    <span className="font-mono text-[11px]">
                        Laravel 13 JSON API · React 19 · Motion
                    </span>
                </div>
            </footer>

            <CartDrawer />
            <CommandPalette
                open={commandOpen}
                categories={categories}
                onClose={closeCommand}
            />
        </div>
    );
}

export default function App() {
    return (
        <MotionConfig reducedMotion="user">
            <AuthProvider>
                <CartProvider>
                    <StoreShell />
                </CartProvider>
            </AuthProvider>
        </MotionConfig>
    );
}
