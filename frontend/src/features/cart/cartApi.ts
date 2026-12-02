import { apiRequest, ensureCsrfCookie } from '@/shared/api/client';
import type { Cart, Order, ResourceResponse } from '@/shared/types/api';
import type { GuestCartEntry } from './guestCart';

async function cartRequest<T>(path: string, options?: Parameters<typeof apiRequest>[1]): Promise<T> {
    const response = await apiRequest<ResourceResponse<T>>(path, options);
    return response.data;
}

export const fetchServerCart = (signal?: AbortSignal) => cartRequest<Cart>('/api/cart', { signal });

export async function mergeGuestEntries(entries: GuestCartEntry[]): Promise<Cart> {
    await ensureCsrfCookie();
    let latestCart: Cart | null = null;

    for (const entry of entries) {
        try {
            latestCart = await cartRequest<Cart>('/api/cart/items', {
                method: 'POST',
                body: JSON.stringify({ product_id: entry.product.id, quantity: entry.quantity }),
            });
        } catch {
            continue;
        }
    }

    return latestCart ?? fetchServerCart();
}

export const addServerCartItem = (productId: number, quantity: number) =>
    cartRequest<Cart>('/api/cart/items', {
        method: 'POST',
        csrf: true,
        body: JSON.stringify({ product_id: productId, quantity }),
    });

export const updateServerCartItem = (cartItemId: number, quantity: number) =>
    cartRequest<Cart>(`/api/cart/items/${cartItemId}`, {
        method: 'PATCH',
        csrf: true,
        body: JSON.stringify({ quantity }),
    });

export const removeServerCartItem = (cartItemId: number) =>
    cartRequest<Cart>(`/api/cart/items/${cartItemId}`, { method: 'DELETE', csrf: true });

export const submitServerOrder = () =>
    cartRequest<Order>('/api/orders', { method: 'POST', csrf: true });
