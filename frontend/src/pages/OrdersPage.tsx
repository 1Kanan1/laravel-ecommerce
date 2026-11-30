import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { AlertBanner } from '../components/ui/AlertBanner';
import { DataTable } from '../components/ui/DataTable';
import { EmptyState } from '../components/ui/EmptyState';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatDate, formatMoney } from '../lib/format';
import type { Order, PaginatedResponse } from '../types/api';

export function OrdersPage() {
    const { user, loading: authLoading } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            setLoading(false);
            return;
        }

        let cancelled = false;
        setLoading(true);
        apiRequest<PaginatedResponse<Order>>('/api/orders')
            .then((response) => {
                if (!cancelled) setOrders(response.data);
            })
            .catch((err: Error) => {
                if (!cancelled) setError(err.message);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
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
                    <Link
                        to="/login"
                        className="rounded-md bg-[#004c3f] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#00382e]"
                    >
                        Sign in
                    </Link>
                }
            />
        );
    }

    return (
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
            <div className="flex items-baseline justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#121212]">Orders</h1>
                    <p className="mt-1 text-sm text-[#595952]">
                        Immutable receipts snapshotted at checkout.
                    </p>
                </div>
                <Link to="/" className="text-sm font-semibold text-[#004c3f] hover:underline">
                    Back to store
                </Link>
            </div>

            {error && <AlertBanner message={error} className="mt-6" />}

            {loading ? (
                <div className="mt-8 space-y-3">
                    {Array.from({ length: 3 }).map((_, idx) => (
                        <div key={idx} className="h-14 animate-pulse rounded-lg bg-[#f4f4f0]" />
                    ))}
                </div>
            ) : orders.length === 0 ? (
                <EmptyState
                    className="mt-8"
                    title="No orders yet"
                    description="Add a product to your cart and place an order to see your receipt here."
                    action={
                        <Link
                            to="/"
                            className="rounded-md bg-[#004c3f] px-4 py-2 text-sm font-semibold text-white"
                        >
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
                        <tr key={order.id} className="hover:bg-[#f4f4f0]/40">
                            <th
                                scope="row"
                                className="tabular-nums font-semibold text-[#121212]"
                            >
                                #{order.id}
                            </th>
                            <td data-label="Placed" className="text-[#595952]">
                                {formatDate(order.created_at)}
                            </td>
                            <td data-label="Status">
                                <span className="inline-flex rounded-full bg-[#eaf3f0] px-2.5 py-0.5 text-xs font-semibold text-[#004c3f] capitalize">
                                    {order.status}
                                </span>
                            </td>
                            <td data-label="Items" className="tabular-nums text-[#595952]">
                                {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                            </td>
                            <td
                                data-label="Total"
                                className="tabular-nums text-right font-semibold text-[#121212]"
                            >
                                {formatMoney(order.total_cents)}
                            </td>
                            <td data-label="Receipt" className="text-right">
                                <Link
                                    to={`/orders/${order.id}`}
                                    className="font-semibold text-[#004c3f] hover:underline"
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
