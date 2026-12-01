import { ApiError } from '@/shared/api/client';
import type { Cart, Product } from '@/shared/types/api';

const STORAGE_KEY = 'northloom_guest_cart';

export interface GuestCartEntry {
    product: Product;
    quantity: number;
}

export function loadGuestEntries(): GuestCartEntry[] {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(
            (item): item is GuestCartEntry =>
                typeof item === 'object' &&
                item !== null &&
                typeof (item as GuestCartEntry).quantity === 'number' &&
                typeof (item as GuestCartEntry).product?.id === 'number',
        );
    } catch {
        return [];
    }
}

export function saveGuestEntries(entries: GuestCartEntry[]): void {
    try {
        if (entries.length === 0) {
            window.localStorage.removeItem(STORAGE_KEY);
        } else {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
        }
    } catch {
        // Ignore storage quota errors in private browsing modes.
    }
}

export function clearGuestEntries(): void {
    try {
        window.localStorage.removeItem(STORAGE_KEY);
    } catch {
        // Ignore storage errors.
    }
}

export function toGuestCart(entries: GuestCartEntry[]): Cart {
    const items = entries.map((entry) => ({
        id: entry.product.id,
        quantity: entry.quantity,
        line_total_cents: entry.product.price_cents * entry.quantity,
        product: entry.product,
    }));

    return {
        id: 0,
        items,
        total_items: items.reduce((sum, item) => sum + item.quantity, 0),
        subtotal_cents: items.reduce((sum, item) => sum + item.line_total_cents, 0),
    };
}

export function addGuestEntry(
    entries: GuestCartEntry[],
    product: Product,
    quantity: number,
): GuestCartEntry[] {
    const existing = entries.find((entry) => entry.product.id === product.id);
    const nextQty = (existing?.quantity ?? 0) + quantity;

    if (nextQty > product.stock_quantity) {
        throw new ApiError(
            `Only ${product.stock_quantity} left in stock for ${product.name}.`,
            422,
        );
    }

    if (existing) {
        return entries.map((entry) =>
            entry.product.id === product.id ? { product, quantity: nextQty } : entry,
        );
    }

    return [...entries, { product, quantity: nextQty }];
}

export function updateGuestEntry(
    entries: GuestCartEntry[],
    productId: number,
    quantity: number,
): GuestCartEntry[] {
    const existing = entries.find((entry) => entry.product.id === productId);
    if (!existing) return entries;

    if (quantity < 1) {
        return entries.filter((entry) => entry.product.id !== productId);
    }

    if (quantity > existing.product.stock_quantity) {
        throw new ApiError(
            `Only ${existing.product.stock_quantity} left in stock for ${existing.product.name}.`,
            422,
        );
    }

    return entries.map((entry) =>
        entry.product.id === productId ? { ...entry, quantity } : entry,
    );
}
