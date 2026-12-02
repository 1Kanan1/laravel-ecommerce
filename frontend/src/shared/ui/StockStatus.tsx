import { badgeVariants } from './variants';

interface StockStatusProps {
    quantity: number;
    variant?: 'inline' | 'badge';
    soldOutLabel?: string;
}

export function StockStatus({
    quantity,
    variant = 'inline',
    soldOutLabel = 'Sold out',
}: StockStatusProps) {
    const soldOut = quantity === 0;
    const label = soldOut ? soldOutLabel : `${quantity} in stock`;

    if (variant === 'badge') {
        return (
            <span className={badgeVariants({ tone: soldOut ? 'danger' : 'moss', tabular: true })}>
                {label}
            </span>
        );
    }

    return (
        <span className={`tabular-nums ${soldOut ? 'text-danger' : 'text-moss'}`}>
            {label}
        </span>
    );
}
