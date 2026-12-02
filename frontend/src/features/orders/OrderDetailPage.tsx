import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ApiError, apiRequest, extractErrorMessage, isAbortError } from '@/shared/api/client';
import { formatDate, formatMoney } from '@/shared/lib/format';
import type { Order, ResourceResponse } from '@/shared/types/api';
import { DataTable } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ArrowLeftIcon } from '@/shared/ui/Icons';
import { badgeVariants, buttonVariants } from '@/shared/ui/variants';
import { orderStatusTone } from './OrdersPage';

export function OrderDetailPage() {
    const { orderId } = useParams<{ orderId: string }>();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!orderId) {
            setOrder(null);
            setError('Order not found.');
            setLoading(false);
            return;
        }

        const controller = new AbortController();
        setOrder(null);
        setLoading(true);
        setError(null);

        apiRequest<ResourceResponse<Order>>(`/api/orders/${encodeURIComponent(orderId)}`, {
            signal: controller.signal,
        })
            .then((response) => setOrder(response.data))
            .catch((err) => {
                if (isAbortError(err)) return;
                if (err instanceof ApiError && err.status === 403) {
                    setError('You do not have permission to view this order.');
                } else if (err instanceof ApiError && err.status === 404) {
                    setError('Order not found.');
                } else {
                    setError(extractErrorMessage(err, 'Unable to load order.'));
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [orderId]);

    if (loading) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
                <div className="h-8 w-40 animate-pulse rounded bg-oat" />
                <div className="mt-6 h-48 animate-pulse rounded-2xl bg-oat" />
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
                    <Link to="/orders" className={buttonVariants({ variant: 'primary' })}>
                        <ArrowLeftIcon className="size-4" />
                        Back to orders
                    </Link>
                }
            />
        );
    }

    return (
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
            <Link
                to="/orders"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted hover:text-ink"
            >
                <ArrowLeftIcon className="size-3.5" />
                All orders
            </Link>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="font-mono tabular-nums text-3xl font-normal tracking-[-0.03em] text-ink">
                        Order #{order.id}
                    </h1>
                    <p className="mt-1 text-sm text-ink-muted">{formatDate(order.created_at)}</p>
                </div>
                <span
                    className={badgeVariants({
                        tone: orderStatusTone(order.status),
                        capitalize: true,
                        class: 'px-3 py-1 text-xs',
                    })}
                >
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
                    <div className="flex items-center justify-between border-t border-ink/10 bg-paper-alt px-4 py-4">
                        <span className="text-sm font-medium text-ink">Order total</span>
                        <span className="font-mono tabular-nums text-lg font-medium text-ink">
                            {formatMoney(order.total_cents)}
                        </span>
                    </div>
                }
            >
                {order.items.map((item) => (
                    <tr key={item.id}>
                        <th scope="row" className="font-medium text-ink">
                            {item.product_name}
                        </th>
                        <td
                            data-label="Unit price"
                            className="font-mono tabular-nums text-right text-ink-muted"
                        >
                            {formatMoney(item.unit_price_cents)}
                        </td>
                        <td
                            data-label="Qty"
                            className="font-mono tabular-nums text-right text-ink-muted"
                        >
                            {item.quantity}
                        </td>
                        <td
                            data-label="Line total"
                            className="font-mono tabular-nums text-right font-medium text-ink"
                        >
                            {formatMoney(item.line_total_cents)}
                        </td>
                    </tr>
                ))}
            </DataTable>
        </div>
    );
}
