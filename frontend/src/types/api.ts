export type UserRole = 'user' | 'admin';

export interface User {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    created_at: string;
}

export interface Category {
    id: number;
    name: string;
    slug: string;
    products_count?: number;
}

export interface Product {
    id: number;
    name: string;
    slug: string;
    url_slug: string;
    description: string | null;
    price_cents: number;
    stock_quantity: number;
    image_url: string | null;
    is_active: boolean;
    category?: Category;
    created_at: string;
}

export interface CartItem {
    id: number;
    quantity: number;
    line_total_cents: number;
    product: Product;
}

export interface Cart {
    id: number;
    items: CartItem[];
    total_items: number;
    subtotal_cents: number;
}

export interface OrderItem {
    id: number;
    product_id: number | null;
    product_name: string;
    unit_price_cents: number;
    quantity: number;
    line_total_cents: number;
}

export interface Order {
    id: number;
    status: 'pending' | 'paid' | 'cancelled';
    total_cents: number;
    items: OrderItem[];
    created_at: string;
}

export interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

export interface ResourceResponse<T> {
    data: T;
}

export interface PaginatedResponse<T> {
    data: T[];
    meta: PaginationMeta;
}
