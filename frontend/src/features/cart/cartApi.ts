import { apiRequest, ensureCsrfCookie } from '@/shared/api/client';
import type { Cart, Order, ResourceResponse } from '@/shared/types/api';
import type { GuestCartEntry } from './guestCart';

export async function fetchServerCart(signal?: AbortSignal): Promise<Cart> {
    const response = await apiRequest<ResourceResponse<Cart>>('/api/cart', { signal });
    return response.data;
}

export async function mergeGuestEntries(entries: GuestCartEntry[]): Promise<Cart> {
    await ensureCsrfCookie();
    let latestCart: Cart | null = null;

    for (const entry of entries) {
        try {
            const response = await apiRequest<ResourceResponse<Cart>>('/api/cart/items', {
                method: 'POST',
                body: JSON.stringify({
                    product_id: entry.product.id,
                    quantity: entry.quantity,
                }),
            });
            latestCart = response.data;
        } catch {
            continue;
        }
    }

    return latestCart ?? fetchServerCart();
}

export async function addServerCartItem(productId: number, quantity: number): Promise<Cart> {
    const response = await apiRequest<ResourceResponse<Cart>>('/api/cart/items', {
        method: 'POST',
        csrf: true,
        body: JSON.stringify({ product_id: productId, quantity }),
    });
    return response.data;
}

export async function updateServerCartItem(cartItemId: number, quantity: number): Promise<Cart> {
    const response = await apiRequest<ResourceResponse<Cart>>(`/api/cart/items/${cartItemId}`, {
        method: 'PATCH',
        csrf: true,
        body: JSON.stringify({ quantity }),
    });
    return response.data;
}

export async function removeServerCartItem(cartItemId: number): Promise<Cart> {
    const response = await apiRequest<ResourceResponse<Cart>>(`/api/cart/items/${cartItemId}`, {
        method: 'DELETE',
        csrf: true,
    });
    return response.data;
}

export async function submitServerOrder(): Promise<Order> {
    const response = await apiRequest<ResourceResponse<Order>>('/api/orders', {
        method: 'POST',
        csrf: true,
    });
    return response.data;
}
