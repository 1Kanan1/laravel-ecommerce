import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeftIcon } from '../components/Icons';
import { DataTable } from '../components/ui/DataTable';
import { EmptyState } from '../components/ui/EmptyState';
import { ApiError, apiRequest } from '../lib/api';
import { formatDate, formatMoney } from '../lib/format';
import type { Order, ResourceResponse } from '../types/api';

export function OrderDetailPage() {
    const { orderId } = useParams<{ orderId: string }>();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!orderId) return;
        let cancelled = false;
        setLoading(true);
        setError(null);

        apiRequest<ResourceResponse<Order>>(`/api/orders/${encodeURIComponent(orderId)}`)
            .then((response) => {
                if (!cancelled) setOrder(response.data);
            })
            .catch((err) => {
                if (cancelled) return;
                if (err instanceof ApiError && err.status === 403) {
                    setError('You do not have permission to view this order.');
                } else if (err instanceof ApiError && err.status === 404) {
                    setError('Order not found.');
                } else {
                    setError(err instanceof Error ? err.message : 'Unable to load order.');
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [orderId]);

    if (loading) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
                <div className="h-8 w-40 animate-pulse rounded bg-[#f4f4f0]" />
                <div className="mt-6 h-48 animate-pulse rounded-xl bg-[#f4f4f0]" />
            </div>
        );
    }

    if (error || !order) {
        return (
            <EmptyState
                as="h1"
                bordered={false}
                className="mx-auto max-w-2xl px-4 py-16 sm:px-6"
                title={error ?? 'Order unavailable'}
                action={
                    <Link
                        to="/orders"
                        className="inline-flex items-center gap-2 rounded-md bg-[#004c3f] px-4 py-2.5 text-sm font-semibold text-white"
                    >
                        <ArrowLeftIcon className="size-4" />
                        Back to orders
                    </Link>
                }
            />
        );
    }

    return (
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
            <Link
                to="/orders"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#595952] hover:text-[#121212]"
            >
                <ArrowLeftIcon className="size-4" />
                All orders
            </Link>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="tabular-nums text-2xl font-bold tracking-[-0.02em] text-[#121212]">
                        Order #{order.id}
                    </h1>
                    <p className="mt-1 text-sm text-[#595952]">{formatDate(order.created_at)}</p>
                </div>
                <span className="inline-flex rounded-full bg-[#eaf3f0] px-3 py-1 text-xs font-semibold text-[#004c3f] capitalize">
                    {order.status}
                </span>
            </div>

            <DataTable
                className="mt-6"
                caption={`Order #${order.id} line items`}
                headers={
                    <>
                        <th scope="col">Product</th>
                        <th scope="col" className="text-right">
                            Unit price
                        </th>
                        <th scope="col" className="text-right">
                            Qty
                        </th>
                        <th scope="col" className="text-right">
                            Line total
                        </th>
                    </>
                }
                footer={
                    <div className="flex items-center justify-between border-t border-[#e3e3dc] bg-[#f4f4f0]/60 px-4 py-4">
                        <span className="text-sm font-semibold text-[#121212]">Order total</span>
                        <span className="tabular-nums text-lg font-bold text-[#121212]">
                            {formatMoney(order.total_cents)}
                        </span>
                    </div>
                }
            >
                {order.items.map((item) => (
                    <tr key={item.id}>
                        <th scope="row" className="font-medium text-[#121212]">
                            {item.product_name}
                        </th>
                        <td
                            data-label="Unit price"
                            className="tabular-nums text-right text-[#595952]"
                        >
                            {formatMoney(item.unit_price_cents)}
                        </td>
                        <td data-label="Qty" className="tabular-nums text-right text-[#595952]">
                            {item.quantity}
                        </td>
                        <td
                            data-label="Line total"
                            className="tabular-nums text-right font-semibold text-[#121212]"
                        >
                            {formatMoney(item.line_total_cents)}
                        </td>
                    </tr>
                ))}
            </DataTable>
        </div>
    );
}
