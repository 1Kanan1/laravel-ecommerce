import type { Order } from '@/shared/types/api';
import { badgeVariants } from '@/shared/ui/variants';

const STATUS_TONE: Record<Order['status'], 'moss' | 'danger' | 'neutral'> = {
    paid: 'moss',
    cancelled: 'danger',
    pending: 'neutral',
};

interface OrderStatusBadgeProps {
    status: Order['status'];
    className?: string;
}

export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
    return (
        <span
            className={badgeVariants({
                tone: STATUS_TONE[status],
                capitalize: true,
                class: className,
            })}
        >
            {status}
        </span>
    );
}
