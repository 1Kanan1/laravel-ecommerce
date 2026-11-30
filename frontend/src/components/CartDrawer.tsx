import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useCart } from '../context/CartContext';
import { ApiError } from '../lib/api';
import { formatMoney } from '../lib/format';
import { CartItemRow } from './storefront/CartItemRow';
import { AlertBanner } from './ui/AlertBanner';
import { EmptyState } from './ui/EmptyState';
import { ModalDialog } from './ui/ModalDialog';

export function CartDrawer() {
    const { cart, drawerOpen, busy, closeDrawer, updateItem, removeItem, checkout } = useCart();
    const navigate = useNavigate();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (drawerOpen) {
            setError(null);
        }
    }, [drawerOpen]);

    async function handleQuantity(itemId: number, nextQuantity: number) {
        setError(null);
        try {
            if (nextQuantity < 1) {
                await removeItem(itemId);
            } else {
                await updateItem(itemId, nextQuantity);
            }
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Could not update cart item.');
        }
    }

    async function handleCheckout() {
        setError(null);
        try {
            const order = await checkout();
            navigate(`/orders/${order.id}`);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Checkout failed. Please try again.');
        }
    }

    const items = cart?.items ?? [];

    return (
        <ModalDialog open={drawerOpen} variant="drawer" lightDismiss onClose={closeDrawer}>
            <ModalDialog.Header
                closeLabel="Close cart"
                autoFocusClose
                title={
                    <>
                        Your cart
                        {cart && cart.total_items > 0 && (
                            <span className="ml-2 tabular-nums text-sm font-normal text-[#595952]">
                                ({cart.total_items})
                            </span>
                        )}
                    </>
                }
            />

            {error && <AlertBanner message={error} className="mx-5 mt-4" />}

            <ModalDialog.Body>
                {items.length === 0 ? (
                    <EmptyState
                        bordered={false}
                        className="h-full"
                        title="Your cart is empty"
                        description="Add items from the catalog and check out in one click."
                        action={
                            <button
                                type="button"
                                onClick={closeDrawer}
                                className="rounded-md bg-[#004c3f] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#00382e]"
                            >
                                Continue shopping
                            </button>
                        }
                    />
                ) : (
                    <ul className="divide-y divide-[#e3e3dc]">
                        {items.map((item) => (
                            <CartItemRow
                                key={item.id}
                                item={item}
                                busy={busy}
                                onNavigate={closeDrawer}
                                onChangeQuantity={(id, qty) => void handleQuantity(id, qty)}
                            />
                        ))}
                    </ul>
                )}
            </ModalDialog.Body>

            {items.length > 0 && cart && (
                <ModalDialog.Footer className="bg-[#f4f4f0]/60">
                    <div className="flex items-baseline justify-between">
                        <span className="text-sm font-medium text-[#595952]">Subtotal</span>
                        <span className="tabular-nums text-lg font-bold text-[#121212]">
                            {formatMoney(cart.subtotal_cents)}
                        </span>
                    </div>
                    <p className="mt-1 text-xs text-[#595952]">
                        Demo checkout locks inventory and creates an itemized order immediately.
                    </p>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleCheckout()}
                        className="mt-4 w-full rounded-md bg-[#004c3f] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#00382e] disabled:opacity-50"
                    >
                        {busy
                            ? 'Placing order…'
                            : `Place order · ${formatMoney(cart.subtotal_cents)}`}
                    </button>
                </ModalDialog.Footer>
            )}
        </ModalDialog>
    );
}
