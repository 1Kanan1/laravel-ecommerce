import { ApiError } from '@/shared/api/client';
import type { Cart, Product } from '@/shared/types/api';

const STORAGE_KEY = 'northloom_guest_cart';

export interface GuestCartEntry {
    product: Product;
    quantity: number;
}

function isValidGuestEntry(item: unknown): item is GuestCartEntry {
    if (typeof item !== 'object' || item === null) return false;
    const candidate = item as Partial<GuestCartEntry>;
    const p = candidate.product as Partial<Product> | undefined;

    return (
        Number.isInteger(candidate.quantity) &&
        (candidate.quantity as number) > 0 &&
        typeof p === 'object' &&
        p !== null &&
        typeof p.id === 'number' &&
        typeof p.name === 'string' &&
        typeof p.slug === 'string' &&
        typeof p.url_slug === 'string' &&
        typeof p.price_cents === 'number' &&
        typeof p.stock_quantity === 'number'
    );
}

export function loadGuestEntries(): GuestCartEntry[] {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const parsed: unknown = raw ? JSON.parse(raw) : null;
        return Array.isArray(parsed) ? parsed.filter(isValidGuestEntry) : [];
    } catch {
        return [];
    }
}

export function saveGuestEntries(entries: GuestCartEntry[]): void {
    try {
        if (entries.length === 0) window.localStorage.removeItem(STORAGE_KEY);
        else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
        return;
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

function assertStock(product: Product, quantity: number) {
    if (quantity > product.stock_quantity) {
        throw new ApiError(
            `Only ${product.stock_quantity} left in stock for ${product.name}.`,
            422,
        );
    }
}

export function addGuestEntry(
    entries: GuestCartEntry[],
    product: Product,
    quantity: number,
): GuestCartEntry[] {
    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new ApiError('Quantity must be at least 1.', 422);
    }

    const existing = entries.find((entry) => entry.product.id === product.id);
    const nextQty = (existing?.quantity ?? 0) + quantity;
    assertStock(product, nextQty);

    return existing
        ? entries.map((entry) =>
              entry.product.id === product.id ? { product, quantity: nextQty } : entry,
          )
        : [...entries, { product, quantity: nextQty }];
}

export function updateGuestEntry(
    entries: GuestCartEntry[],
    productId: number,
    quantity: number,
): GuestCartEntry[] {
    const existing = entries.find((entry) => entry.product.id === productId);
    if (!existing) return entries;
    if (quantity < 1) return entries.filter((entry) => entry.product.id !== productId);
    assertStock(existing.product, quantity);

    return entries.map((entry) =>
        entry.product.id === productId ? { ...entry, quantity } : entry,
    );
}
