import { motion } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/features/auth/AuthContext';
import { extractErrorMessage } from '@/shared/api/client';
import { formatMoney } from '@/shared/lib/format';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ModalDialog } from '@/shared/ui/ModalDialog';
import { buttonVariants } from '@/shared/ui/variants';
import { useCart } from './CartContext';
import { CartItemRow } from './CartItemRow';

export function CartDrawer() {
    const { user } = useAuth();
    const {
        cart,
        drawerOpen,
        busy,
        checkingOut,
        closeDrawer,
        updateItem,
        removeItem,
        checkout,
    } = useCart();
    const navigate = useNavigate();
    const [error, setError] = useState<string | null>(null);

    function handleClose() {
        setError(null);
        closeDrawer();
    }

    async function handleQuantity(itemId: number, nextQuantity: number) {
        setError(null);
        try {
            if (nextQuantity < 1) {
                await removeItem(itemId);
            } else {
                await updateItem(itemId, nextQuantity);
            }
        } catch (err) {
            setError(extractErrorMessage(err, 'Could not update cart item.'));
        }
    }

    async function handleCheckout() {
        setError(null);
        if (!user) {
            handleClose();
            navigate('/login?next=checkout');
            return;
        }
        try {
            const order = await checkout();
            navigate(`/orders/${order.id}`);
        } catch (err) {
            setError(extractErrorMessage(err, 'Checkout failed. Please try again.'));
        }
    }

    const items = cart?.items ?? [];

    return (
        <ModalDialog open={drawerOpen} variant="drawer" lightDismiss onClose={handleClose}>
            <ModalDialog.Header
                closeLabel="Close cart"
                autoFocusClose
                title={
                    <>
                        Your cart
                        {cart && cart.total_items > 0 && (
                            <span className="ml-2 font-mono tabular-nums text-xs font-normal text-ink-muted">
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
                                onClick={handleClose}
                                className={buttonVariants({ variant: 'primary', size: 'sm' })}
                            >
                                Continue shopping
                            </button>
                        }
                    />
                ) : (
                    <ul className="divide-y divide-ink/10">
                        {items.map((item) => (
                            <CartItemRow
                                key={item.id}
                                item={item}
                                busy={busy}
                                onNavigate={handleClose}
                                onChangeQuantity={(id, qty) => void handleQuantity(id, qty)}
                            />
                        ))}
                    </ul>
                )}
            </ModalDialog.Body>

            {items.length > 0 && cart && (
                <ModalDialog.Footer className="bg-paper-alt">
                    <div className="flex items-baseline justify-between">
                        <span className="text-sm text-ink-muted">Subtotal</span>
                        <span className="font-mono tabular-nums text-lg font-medium text-ink">
                            {formatMoney(cart.subtotal_cents)}
                        </span>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-ink-muted">
                        {user
                            ? 'Locks inventory via Postgres row locks and snapshots receipt immediately.'
                            : 'Sign in or create an account to lock stock and place this order.'}
                    </p>
                    <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        disabled={busy}
                        onClick={() => void handleCheckout()}
                        className={buttonVariants({
                            variant: 'accent',
                            size: 'lg',
                            fullWidth: true,
                            class: 'mt-4',
                        })}
                    >
                        {checkingOut
                            ? 'Placing order…'
                            : user
                              ? `Place order · ${formatMoney(cart.subtotal_cents)}`
                              : `Sign in to place order · ${formatMoney(cart.subtotal_cents)}`}
                    </motion.button>
                </ModalDialog.Footer>
            )}
        </ModalDialog>
    );
}
