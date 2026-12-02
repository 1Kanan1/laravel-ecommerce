import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { useAuth } from '@/features/auth/AuthContext';
import { apiRequest, ensureCsrfCookie, isAbortError } from '@/shared/api/client';
import type { Cart, Order, Product, ResourceResponse } from '@/shared/types/api';
import {
    addGuestEntry,
    clearGuestEntries,
    loadGuestEntries,
    saveGuestEntries,
    toGuestCart,
    updateGuestEntry,
    type GuestCartEntry,
} from './guestCart';

interface CartContextValue {
    cart: Cart | null;
    drawerOpen: boolean;
    busy: boolean;
    checkingOut: boolean;
    openDrawer: () => void;
    closeDrawer: () => void;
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
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [mutating, setMutating] = useState(false);
    const [checkingOut, setCheckingOut] = useState(false);

    const userRef = useRef(user);
    userRef.current = user;

    const syncPromiseRef = useRef<Promise<Cart | null> | null>(null);

    const actions = useMemo(() => {
        function applyGuestUpdate(nextEntries: GuestCartEntry[], openAfter = false) {
            saveGuestEntries(nextEntries);
            setCart(toGuestCart(nextEntries));
            if (openAfter) {
                setDrawerOpen(true);
            }
        }

        async function runServerMutation<T>(action: () => Promise<T>): Promise<T> {
            setMutating(true);
            try {
                return await action();
            } finally {
                setMutating(false);
            }
        }

        function syncGuestCart(): Promise<Cart | null> {
            if (syncPromiseRef.current) {
                return syncPromiseRef.current;
            }

            const task = (async (): Promise<Cart | null> => {
                const guestEntries = loadGuestEntries();
                if (guestEntries.length === 0) {
                    const response = await apiRequest<ResourceResponse<Cart>>('/api/cart');
                    setCart(response.data);
                    return response.data;
                }

                return runServerMutation(async () => {
                    await ensureCsrfCookie();
                    let latestCart: Cart | null = null;
                    for (const entry of guestEntries) {
                        try {
                            const response = await apiRequest<ResourceResponse<Cart>>(
                                '/api/cart/items',
                                {
                                    method: 'POST',
                                    body: JSON.stringify({
                                        product_id: entry.product.id,
                                        quantity: entry.quantity,
                                    }),
                                },
                            );
                            latestCart = response.data;
                        } catch {
                            continue;
                        }
                    }
                    clearGuestEntries();
                    if (!latestCart) {
                        const response = await apiRequest<ResourceResponse<Cart>>('/api/cart');
                        latestCart = response.data;
                    }
                    setCart(latestCart);
                    return latestCart;
                });
            })();

            syncPromiseRef.current = task.finally(() => {
                syncPromiseRef.current = null;
            });

            return syncPromiseRef.current;
        }

        async function addItem(product: Product, quantity = 1) {
            if (!userRef.current) {
                applyGuestUpdate(addGuestEntry(loadGuestEntries(), product, quantity), true);
                return;
            }

            await runServerMutation(async () => {
                const response = await apiRequest<ResourceResponse<Cart>>('/api/cart/items', {
                    method: 'POST',
                    csrf: true,
                    body: JSON.stringify({ product_id: product.id, quantity }),
                });
                setCart(response.data);
                setDrawerOpen(true);
            });
        }

        async function updateItem(cartItemId: number, quantity: number) {
            if (!userRef.current) {
                applyGuestUpdate(updateGuestEntry(loadGuestEntries(), cartItemId, quantity));
                return;
            }

            await runServerMutation(async () => {
                const response = await apiRequest<ResourceResponse<Cart>>(
                    `/api/cart/items/${cartItemId}`,
                    {
                        method: 'PATCH',
                        csrf: true,
                        body: JSON.stringify({ quantity }),
                    },
                );
                setCart(response.data);
            });
        }

        async function removeItem(cartItemId: number) {
            if (!userRef.current) {
                applyGuestUpdate(updateGuestEntry(loadGuestEntries(), cartItemId, 0));
                return;
            }

            await runServerMutation(async () => {
                const response = await apiRequest<ResourceResponse<Cart>>(
                    `/api/cart/items/${cartItemId}`,
                    { method: 'DELETE', csrf: true },
                );
                setCart(response.data);
            });
        }

        async function checkout(): Promise<Order> {
            setCheckingOut(true);
            try {
                const response = await apiRequest<ResourceResponse<Order>>('/api/orders', {
                    method: 'POST',
                    csrf: true,
                });
                setDrawerOpen(false);
                const nextCart = await apiRequest<ResourceResponse<Cart>>('/api/cart');
                setCart(nextCart.data);
                return response.data;
            } finally {
                setCheckingOut(false);
            }
        }

        return {
            openDrawer: () => setDrawerOpen(true),
            closeDrawer: () => setDrawerOpen(false),
            syncGuestCart,
            addItem,
            updateItem,
            removeItem,
            checkout,
        };
    }, []);

    useEffect(() => {
        if (!user) {
            setCart(toGuestCart(loadGuestEntries()));
            return;
        }

        const controller = new AbortController();

        if (loadGuestEntries().length > 0) {
            actions.syncGuestCart().catch(() => {});
            return () => controller.abort();
        }

        apiRequest<ResourceResponse<Cart>>('/api/cart', { signal: controller.signal })
            .then((response) => setCart(response.data))
            .catch((err) => {
                if (!isAbortError(err)) {
                    setCart(null);
                }
            });

        return () => controller.abort();
    }, [user, actions]);

    const busy = mutating || checkingOut;

    const value = useMemo(
        () => ({ cart, drawerOpen, busy, checkingOut, ...actions }),
        [cart, drawerOpen, busy, checkingOut, actions],
    );

    return <CartContext value={value}>{children}</CartContext>;
}

export function useCart(): CartContextValue {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used inside CartProvider');
    }
    return context;
}
