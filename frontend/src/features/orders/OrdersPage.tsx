import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '@/features/auth/AuthContext';
import { apiRequest, extractErrorMessage, isAbortError } from '@/shared/api/client';
import { formatDate, formatMoney } from '@/shared/lib/format';
import type { Order, PaginatedResponse } from '@/shared/types/api';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { DataTable } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import { badgeVariants, buttonVariants } from '@/shared/ui/variants';

const ORDER_STATUS_TONE: Record<Order['status'], 'moss' | 'danger' | 'neutral'> = {
    paid: 'moss',
    cancelled: 'danger',
    pending: 'neutral',
};

export function orderStatusTone(status: Order['status']): 'moss' | 'danger' | 'neutral' {
    return ORDER_STATUS_TONE[status];
}

export function OrdersPage() {
    const { user, loading: authLoading } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            setOrders([]);
            setError(null);
            setLoading(false);
            return;
        }

        const controller = new AbortController();
        setLoading(true);
        setError(null);

        apiRequest<PaginatedResponse<Order>>('/api/orders', { signal: controller.signal })
            .then((response) => setOrders(response.data))
            .catch((err) => {
                if (!isAbortError(err)) {
                    setError(extractErrorMessage(err, 'Unable to load orders.'));
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [user, authLoading]);

    if (!authLoading && !user) {
        return (
            <EmptyState
                as="h1"
                bordered={false}
                className="mx-auto max-w-2xl px-4 py-16 sm:px-6"
                title="Sign in to view orders"
                description="Your order history and itemized receipts live under your account."
                action={
                    <Link to="/login" className={buttonVariants({ variant: 'primary' })}>
                        Sign in
                    </Link>
                }
            />
        );
    }

    return (
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
            <div className="flex items-baseline justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-normal tracking-[-0.03em] text-ink">Orders</h1>
                    <p className="mt-1 text-sm text-ink-muted">
                        Immutable receipts snapshotted at checkout.
                    </p>
                </div>
                <Link to="/" className="text-sm font-medium text-accent hover:underline">
                    Back to store
                </Link>
            </div>

            {error && <AlertBanner message={error} className="mt-6" />}

            {loading ? (
                <div className="mt-8 space-y-3">
                    {Array.from({ length: 3 }).map((_, idx) => (
                        <div key={idx} className="h-14 animate-pulse rounded-xl bg-oat" />
                    ))}
                </div>
            ) : orders.length === 0 ? (
                <EmptyState
                    className="mt-8"
                    title="No orders yet"
                    description="Add a product to your cart and place an order to see your receipt here."
                    action={
                        <Link to="/" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
                            Browse catalog
                        </Link>
                    }
                />
            ) : (
                <DataTable
                    className="mt-6"
                    caption="Your past orders"
                    headers={
                        <>
                            <th scope="col">Order</th>
                            <th scope="col">Placed</th>
                            <th scope="col">Status</th>
                            <th scope="col">Items</th>
                            <th scope="col" className="text-right">
                                Total
                            </th>
                            <th scope="col" className="text-right">
                                Receipt
                            </th>
                        </>
                    }
                >
                    {orders.map((order) => (
                        <tr key={order.id} className="hover:bg-paper">
                            <th
                                scope="row"
                                className="font-mono tabular-nums font-medium text-ink"
                            >
                                #{order.id}
                            </th>
                            <td data-label="Placed" className="text-ink-muted">
                                {formatDate(order.created_at)}
                            </td>
                            <td data-label="Status">
                                <span
                                    className={badgeVariants({
                                        tone: orderStatusTone(order.status),
                                        capitalize: true,
                                    })}
                                >
                                    {order.status}
                                </span>
                            </td>
                            <td data-label="Items" className="font-mono tabular-nums text-ink-muted">
                                {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                            </td>
                            <td
                                data-label="Total"
                                className="font-mono tabular-nums text-right font-medium text-ink"
                            >
                                {formatMoney(order.total_cents)}
                            </td>
                            <td data-label="Receipt" className="text-right">
                                <Link
                                    to={`/orders/${order.id}`}
                                    className="font-medium text-accent hover:underline"
                                >
                                    View
                                </Link>
                            </td>
                        </tr>
                    ))}
                </DataTable>
            )}
        </div>
    );
}
