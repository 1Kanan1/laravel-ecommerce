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
import { isAbortError } from '@/shared/api/client';
import type { Cart, Order, Product } from '@/shared/types/api';
import {
    addServerCartItem,
    fetchServerCart,
    mergeGuestEntries,
    removeServerCartItem,
    submitServerOrder,
    updateServerCartItem,
} from './cartApi';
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
            if (openAfter) setDrawerOpen(true);
        }

        async function runMutation<T>(task: () => Promise<T>): Promise<T> {
            setMutating(true);
            try {
                return await task();
            } finally {
                setMutating(false);
            }
        }

        function syncGuestCart(): Promise<Cart | null> {
            if (syncPromiseRef.current) return syncPromiseRef.current;

            const task = (async (): Promise<Cart | null> => {
                const guestEntries = loadGuestEntries();
                if (guestEntries.length === 0) {
                    const serverCart = await fetchServerCart();
                    setCart(serverCart);
                    return serverCart;
                }

                return runMutation(async () => {
                    const merged = await mergeGuestEntries(guestEntries);
                    clearGuestEntries();
                    setCart(merged);
                    return merged;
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
            await runMutation(async () => {
                setCart(await addServerCartItem(product.id, quantity));
                setDrawerOpen(true);
            });
        }

        async function updateItem(cartItemId: number, quantity: number) {
            if (!userRef.current) {
                applyGuestUpdate(updateGuestEntry(loadGuestEntries(), cartItemId, quantity));
                return;
            }
            await runMutation(async () => {
                setCart(await updateServerCartItem(cartItemId, quantity));
            });
        }

        async function removeItem(cartItemId: number) {
            if (!userRef.current) {
                applyGuestUpdate(updateGuestEntry(loadGuestEntries(), cartItemId, 0));
                return;
            }
            await runMutation(async () => {
                setCart(await removeServerCartItem(cartItemId));
            });
        }

        async function checkout(): Promise<Order> {
            setCheckingOut(true);
            try {
                const order = await submitServerOrder();
                setDrawerOpen(false);
                setCart(await fetchServerCart());
                return order;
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

        fetchServerCart(controller.signal)
            .then(setCart)
            .catch((err) => {
                if (!isAbortError(err)) setCart(null);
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
