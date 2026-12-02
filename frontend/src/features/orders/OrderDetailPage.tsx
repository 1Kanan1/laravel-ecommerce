import { Link, useParams } from 'react-router';
import { formatDate, formatMoney } from '@/shared/lib/format';
import { useFetch } from '@/shared/lib/useFetch';
import type { Order, ResourceResponse } from '@/shared/types/api';
import { DataTable } from '@/shared/ui/DataTable';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ArrowLeftIcon } from '@/shared/ui/Icons';
import { Skeleton } from '@/shared/ui/Skeleton';
import { buttonVariants } from '@/shared/ui/variants';
import { OrderStatusBadge } from './OrderStatusBadge';

export function OrderDetailPage() {
    const { orderId } = useParams<{ orderId: string }>();
    const { data, loading, error, status } = useFetch<ResourceResponse<Order>>(
        orderId ? `/api/orders/${encodeURIComponent(orderId)}` : null,
        { fallbackError: 'Unable to load order.' },
    );

    const order = data?.data ?? null;
    const errorMessage =
        !orderId || status === 404
            ? 'Order not found.'
            : status === 403
              ? 'You do not have permission to view this order.'
              : error;

    if (loading) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
                <Skeleton className="h-8 w-40 rounded bg-oat" />
                <Skeleton className="mt-6 h-48 rounded-2xl bg-oat" />
            </div>
        );
    }

    if (errorMessage || !order) {
        return (
            <EmptyState
                as="h1"
                bordered={false}
                className="mx-auto max-w-2xl px-4 py-16 sm:px-6"
                title={errorMessage ?? 'Order unavailable'}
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
        <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
            <Link
                to="/orders"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted hover:text-ink"
            >
                <ArrowLeftIcon className="size-3.5" />
                All orders
            </Link>

            <header className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="font-mono tabular-nums text-3xl font-normal tracking-[-0.03em] text-ink">
                        Order #{order.id}
                    </h1>
                    <time
                        dateTime={order.created_at}
                        className="mt-1 block text-sm text-ink-muted"
                    >
                        {formatDate(order.created_at)}
                    </time>
                </div>
                <OrderStatusBadge status={order.status} className="px-3 py-1 text-xs" />
            </header>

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
                    <footer className="flex items-center justify-between border-t border-ink/10 bg-paper-alt px-4 py-4">
                        <span className="text-sm font-medium text-ink">Order total</span>
                        <span className="font-mono tabular-nums text-lg font-medium text-ink">
                            {formatMoney(order.total_cents)}
                        </span>
                    </footer>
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
        </article>
    );
}
