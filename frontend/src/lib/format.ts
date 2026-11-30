const usdFormatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
});

const dateFormatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
});

export function formatMoney(cents: number): string {
    return usdFormatter.format(cents / 100);
}

export function formatDate(iso: string): string {
    return dateFormatter.format(new Date(iso));
}
