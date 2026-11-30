import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';
import { apiRequest, ensureCsrfCookie } from '../lib/api';
import type { Cart, Order, ResourceResponse } from '../types/api';
import { useAuth } from './AuthContext';

interface CartContextValue {
    cart: Cart | null;
    loading: boolean;
    drawerOpen: boolean;
    busy: boolean;
    openDrawer: () => void;
    closeDrawer: () => void;
    refreshCart: () => Promise<void>;
    addItem: (productId: number, quantity?: number) => Promise<void>;
    updateItem: (cartItemId: number, quantity: number) => Promise<void>;
    removeItem: (cartItemId: number) => Promise<void>;
    checkout: () => Promise<Order>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const [cart, setCart] = useState<Cart | null>(null);
    const [loading, setLoading] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [busy, setBusy] = useState(false);

    const refreshCart = useCallback(async () => {
        if (!user) {
            setCart(null);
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

    useEffect(() => {
        void refreshCart();
    }, [refreshCart]);

    const openDrawer = useCallback(() => setDrawerOpen(true), []);
    const closeDrawer = useCallback(() => setDrawerOpen(false), []);

    const addItem = useCallback(async (productId: number, quantity = 1) => {
        setBusy(true);
        try {
            await ensureCsrfCookie();
            const response = await apiRequest<ResourceResponse<Cart>>('/api/cart/items', {
                method: 'POST',
                body: JSON.stringify({ product_id: productId, quantity }),
            });
            setCart(response.data);
            setDrawerOpen(true);
        } finally {
            setBusy(false);
        }
    }, []);

    const updateItem = useCallback(async (cartItemId: number, quantity: number) => {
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
    }, []);

    const removeItem = useCallback(async (cartItemId: number) => {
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
    }, []);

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
