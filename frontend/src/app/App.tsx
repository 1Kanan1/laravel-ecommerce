import { MotionConfig } from 'motion/react';
import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router';
import { NotFoundPage } from '@/app/layout/NotFoundPage';
import { StoreFooter } from '@/app/layout/StoreFooter';
import { StoreHeader } from '@/app/layout/StoreHeader';
import { AdminPage } from '@/features/admin/AdminPage';
import { AuthProvider } from '@/features/auth/AuthContext';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { CartProvider } from '@/features/cart/CartContext';
import { CartDrawer } from '@/features/cart/CartDrawer';
import { ProductDetailPage } from '@/features/catalog/product/ProductDetailPage';
import { StorefrontPage } from '@/features/catalog/storefront/StorefrontPage';
import { AboutPage, ContactPage, PricingPage } from '@/features/info/InfoPages';
import { OrderDetailPage } from '@/features/orders/OrderDetailPage';
import { OrdersPage } from '@/features/orders/OrdersPage';
import { CommandPalette } from '@/features/search/CommandPalette';
import { apiRequest, isAbortError } from '@/shared/api/client';
import { initFormAriaSync } from '@/shared/lib/formValidation';
import type { Category, ResourceResponse } from '@/shared/types/api';

async function fetchCategories(signal?: AbortSignal): Promise<Category[] | null> {
    try {
        const response = await apiRequest<ResourceResponse<Category[]>>('/api/categories', {
            signal,
        });
        return response.data;
    } catch (err) {
        if (!isAbortError(err)) return null;
        return null;
    }
}

function StoreShell() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [commandOpen, setCommandOpen] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        void fetchCategories(controller.signal).then((data) => {
            if (data) setCategories(data);
        });
        return () => controller.abort();
    }, []);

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

    async function reloadCategories() {
        const data = await fetchCategories();
        if (data) setCategories(data);
    }

    return (
        <div className="flex min-h-screen flex-col bg-paper text-ink">
            <a
                href="#main-content"
                className="visually-hidden fixed top-2 left-2 z-50 rounded-full bg-ink px-3.5 py-2 text-xs font-medium text-paper"
            >
                Skip to main content
            </a>

            <StoreHeader onOpenCommand={() => setCommandOpen(true)} />

            <main id="main-content" className="flex-1">
                <Routes>
                    <Route
                        path="/"
                        element={
                            <StorefrontPage
                                categories={categories}
                                onOpenCommand={() => setCommandOpen(true)}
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
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </main>

            <StoreFooter />

            <CartDrawer />
            <CommandPalette
                open={commandOpen}
                categories={categories}
                onClose={() => setCommandOpen(false)}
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
