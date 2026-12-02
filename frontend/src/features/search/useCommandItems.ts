import { useNavigate } from 'react-router';
import { useAuth } from '@/features/auth/AuthContext';
import { useCart } from '@/features/cart/CartContext';
import { formatMoney } from '@/shared/lib/format';
import { useFetch } from '@/shared/lib/useFetch';
import type { Category, PaginatedResponse, Product } from '@/shared/types/api';

export interface CommandItem {
    id: string;
    group: 'Products' | 'Categories' | 'Navigation';
    title: string;
    meta?: string;
    accent?: string;
    onSelect: () => void;
}

interface UseCommandItemsOptions {
    open: boolean;
    query: string;
    categories: Category[];
    onClose: () => void;
}

export function useCommandItems({ open, query, categories, onClose }: UseCommandItemsOptions) {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { openDrawer } = useCart();

    const trimmed = query.trim();
    const params = new URLSearchParams({ per_page: '6' });
    if (trimmed) params.set('search', trimmed);

    const { data, loading, error } = useFetch<PaginatedResponse<Product>>(
        open ? `/api/products?${params.toString()}` : null,
        {
            fallbackError: 'Unable to search inventory.',
            debounceMs: trimmed ? 140 : 0,
            keepPreviousData: true,
        },
    );

    const products = data?.data ?? [];
    const needle = trimmed.toLowerCase();
    const go = (path: string) => {
        onClose();
        navigate(path);
    };

    const productItems: CommandItem[] = products.map((product) => ({
        id: `product-${product.id}`,
        group: 'Products',
        title: product.name,
        meta: `${formatMoney(product.price_cents)} · ${
            product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : 'Sold out'
        }`,
        accent: product.category?.name,
        onSelect: () => go(`/products/${product.url_slug}`),
    }));

    const categoryItems: CommandItem[] = categories
        .filter((cat) => !needle || cat.name.toLowerCase().includes(needle))
        .map((cat) => ({
            id: `cat-${cat.id}`,
            group: 'Categories',
            title: cat.name,
            meta: `${cat.products_count ?? 0} active`,
            onSelect: () => go(`/?category=${encodeURIComponent(cat.slug)}`),
        }));

    const navCandidates: CommandItem[] = [
        { id: 'nav-all', group: 'Navigation', title: 'Browse full catalog', meta: '/', onSelect: () => go('/') },
        {
            id: 'nav-cart',
            group: 'Navigation',
            title: 'Open shopping cart',
            meta: 'drawer',
            onSelect: () => {
                onClose();
                openDrawer();
            },
        },
        { id: 'nav-orders', group: 'Navigation', title: 'View order receipts', meta: '/orders', onSelect: () => go('/orders') },
        ...(user?.role === 'admin'
            ? [{ id: 'nav-admin', group: 'Navigation' as const, title: 'Open store admin console', meta: '/admin', onSelect: () => go('/admin') }]
            : []),
        ...(!user
            ? [{ id: 'nav-login', group: 'Navigation' as const, title: 'Sign in to account', meta: '/login', onSelect: () => go('/login') }]
            : []),
    ];

    const navItems = navCandidates.filter(
        (item) => !needle || item.title.toLowerCase().includes(needle),
    );

    return { items: [...productItems, ...categoryItems, ...navItems], loading, error };
}
