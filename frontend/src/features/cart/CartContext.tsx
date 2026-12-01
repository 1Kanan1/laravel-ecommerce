import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { apiRequest, ensureCsrfCookie } from '@/shared/api/client';
import type { Cart, Order, Product, ResourceResponse } from '@/shared/types/api';
import {
    addGuestEntry,
    clearGuestEntries,
    loadGuestEntries,
    saveGuestEntries,
    toGuestCart,
    updateGuestEntry,
} from './guestCart';

interface CartContextValue {
    cart: Cart | null;
    loading: boolean;
    drawerOpen: boolean;
    busy: boolean;
    openDrawer: () => void;
    closeDrawer: () => void;
    refreshCart: () => Promise<void>;
    syncGuestCart: () => Promise<Cart | null>;
    addItem: (product: Product, quantity?: number) => Promise<void>;
    updateItem: (cartItemId: number, quantity: number) => Promise<void>;
    removeItem: (cartItemId: number) => Promise<void>;
    checkout: () => Promise<Order>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const [cart, setCart] = useState<Cart | null>(() => toGuestCart(loadGuestEntries()));
    const [loading, setLoading] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const syncingRef = useRef(false);

    const refreshCart = useCallback(async () => {
        if (!user) {
            setCart(toGuestCart(loadGuestEntries()));
            return;
        }
        setLoading(true);
        try {
            const response = await apiRequest<ResourceResponse<Cart>>('/api/cart');
            setCart(response.data);
        } finally {
            setLoading(false);
        }
    }, [user]);

    const syncGuestCart = useCallback(async (): Promise<Cart | null> => {
        const guestEntries = loadGuestEntries();
        if (guestEntries.length === 0 || syncingRef.current) {
            const response = await apiRequest<ResourceResponse<Cart>>('/api/cart');
            setCart(response.data);
            return response.data;
        }

        syncingRef.current = true;
        setBusy(true);
        try {
            await ensureCsrfCookie();
            let latestCart: Cart | null = null;
            for (const entry of guestEntries) {
                try {
                    const response = await apiRequest<ResourceResponse<Cart>>('/api/cart/items', {
                        method: 'POST',
                        body: JSON.stringify({
                            product_id: entry.product.id,
                            quantity: entry.quantity,
                        }),
                    });
                    latestCart = response.data;
                } catch {
                    // Skip items that became unavailable or exceeded stock; remaining items still merge.
                }
            }
            clearGuestEntries();
            if (!latestCart) {
                const response = await apiRequest<ResourceResponse<Cart>>('/api/cart');
                latestCart = response.data;
            }
            setCart(latestCart);
            return latestCart;
        } finally {
            syncingRef.current = false;
            setBusy(false);
        }
    }, []);

    useEffect(() => {
        if (!user) {
            setCart(toGuestCart(loadGuestEntries()));
            return;
        }

        if (loadGuestEntries().length > 0) {
            void syncGuestCart();
        } else {
            void refreshCart();
        }
    }, [user, refreshCart, syncGuestCart]);

    const openDrawer = useCallback(() => setDrawerOpen(true), []);
    const closeDrawer = useCallback(() => setDrawerOpen(false), []);

    const addItem = useCallback(
        async (product: Product, quantity = 1) => {
            if (!user) {
                const next = addGuestEntry(loadGuestEntries(), product, quantity);
                saveGuestEntries(next);
                setCart(toGuestCart(next));
                setDrawerOpen(true);
                return;
            }

            setBusy(true);
            try {
                await ensureCsrfCookie();
                const response = await apiRequest<ResourceResponse<Cart>>('/api/cart/items', {
                    method: 'POST',
                    body: JSON.stringify({ product_id: product.id, quantity }),
                });
                setCart(response.data);
                setDrawerOpen(true);
            } finally {
                setBusy(false);
            }
        },
        [user],
    );

    const updateItem = useCallback(
        async (cartItemId: number, quantity: number) => {
            if (!user) {
                const next = updateGuestEntry(loadGuestEntries(), cartItemId, quantity);
                saveGuestEntries(next);
                setCart(toGuestCart(next));
                return;
            }

            setBusy(true);
            try {
                await ensureCsrfCookie();
                const response = await apiRequest<ResourceResponse<Cart>>(
                    `/api/cart/items/${cartItemId}`,
                    {
                        method: 'PATCH',
                        body: JSON.stringify({ quantity }),
                    },
                );
                setCart(response.data);
            } finally {
                setBusy(false);
            }
        },
        [user],
    );

    const removeItem = useCallback(
        async (cartItemId: number) => {
            if (!user) {
                const next = updateGuestEntry(loadGuestEntries(), cartItemId, 0);
                saveGuestEntries(next);
                setCart(toGuestCart(next));
                return;
            }

            setBusy(true);
            try {
                await ensureCsrfCookie();
                const response = await apiRequest<ResourceResponse<Cart>>(
                    `/api/cart/items/${cartItemId}`,
                    { method: 'DELETE' },
                );
                setCart(response.data);
            } finally {
                setBusy(false);
            }
        },
        [user],
    );

    const checkout = useCallback(async (): Promise<Order> => {
        setBusy(true);
        try {
            await ensureCsrfCookie();
            const response = await apiRequest<ResourceResponse<Order>>('/api/orders', {
                method: 'POST',
            });
            setDrawerOpen(false);
            await refreshCart();
            return response.data;
        } finally {
            setBusy(false);
        }
    }, [refreshCart]);

    return (
        <CartContext.Provider
            value={{
                cart,
                loading,
                drawerOpen,
                busy,
                openDrawer,
                closeDrawer,
                refreshCart,
                syncGuestCart,
                addItem,
                updateItem,
                removeItem,
                checkout,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart(): CartContextValue {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used inside CartProvider');
    }
    return context;
}
