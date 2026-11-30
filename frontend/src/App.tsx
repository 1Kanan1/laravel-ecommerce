import { useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes } from 'react-router';
import { CartDrawer } from './components/CartDrawer';
import { StoreHeader } from './components/StoreHeader';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { apiRequest } from './lib/api';
import { initFormAriaSync } from './lib/formValidation';
import { AdminPage } from './pages/AdminPage';
import { LoginPage } from './pages/LoginPage';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { RegisterPage } from './pages/RegisterPage';
import { StorefrontPage } from './pages/StorefrontPage';
import type { Category, ResourceResponse } from './types/api';

function StoreShell() {
    const [categories, setCategories] = useState<Category[]>([]);

    const loadCategories = useCallback(async () => {
        try {
            const response = await apiRequest<ResourceResponse<Category[]>>('/api/categories');
            setCategories(response.data);
        } catch {
            // Keep existing category state if API is unreachable during startup.
        }
    }, []);

    useEffect(() => {
        void loadCategories();
    }, [loadCategories]);

    useEffect(() => initFormAriaSync(), []);

    return (
        <div className="flex min-h-screen flex-col bg-white text-[#121212]">
            <a
                href="#main-content"
                className="visually-hidden fixed top-2 left-2 z-50 rounded-md bg-[#004c3f] px-3 py-2 text-sm font-semibold text-white"
            >
                Skip to main content
            </a>

            <StoreHeader categories={categories} />

            <main id="main-content" className="flex-1">
                <Routes>
                    <Route path="/" element={<StorefrontPage categories={categories} />} />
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
                                onCatalogChanged={loadCategories}
                            />
                        }
                    />
                    <Route
                        path="*"
                        element={
                            <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
                                <h1 className="text-2xl font-bold text-[#121212]">Page not found</h1>
                                <Link
                                    to="/"
                                    className="mt-5 inline-block rounded-md bg-[#004c3f] px-4 py-2.5 text-sm font-semibold text-white"
                                >
                                    Return to store
                                </Link>
                            </div>
                        }
                    />
                </Routes>
            </main>

            <footer className="border-t border-[#e3e3dc] bg-[#f4f4f0] px-4 py-8 text-xs text-[#595952] sm:px-6">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
                    <span className="font-semibold tracking-tight text-[#121212]">NORTHLOOM</span>
                    <span>Laravel 13 API + React 19 TypeScript Storefront</span>
                </div>
            </footer>

            <CartDrawer />
        </div>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <StoreShell />
            </CartProvider>
        </AuthProvider>
    );
}
