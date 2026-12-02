import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useCart } from '@/features/cart/CartContext';
import { ApiError } from '@/shared/api/client';
import type { User } from '@/shared/types/api';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface UseAuthSubmitOptions {
    fallbackError: string;
    validate: () => Record<string, string[]>;
    authenticate: () => Promise<User>;
    defaultRoute?: (user: User) => string;
}

function focusFirstInvalidField(form: HTMLFormElement, errors: Record<string, string[]>): void {
    const firstKey = Object.keys(errors)[0];
    if (!firstKey) return;
    const field = form.elements.namedItem(firstKey);
    if (field instanceof HTMLElement) {
        field.focus();
    }
}

export function useAuthSubmit({
    fallbackError,
    validate,
    authenticate,
    defaultRoute = () => '/',
}: UseAuthSubmitOptions) {
    const { syncGuestCart, checkout, openDrawer } = useCart();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const wantsCheckout = searchParams.get('next') === 'checkout';

    const [submitting, setSubmitting] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
    const [generalError, setGeneralError] = useState<string | null>(null);

    function clearFieldError(field: string) {
        setFieldErrors((prev) => {
            if (!prev[field]) return prev;
            const next = { ...prev };
            delete next[field];
            return next;
        });
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        setGeneralError(null);

        const clientErrors = validate();
        if (Object.keys(clientErrors).length > 0) {
            setFieldErrors(clientErrors);
            focusFirstInvalidField(form, clientErrors);
            return;
        }

        setSubmitting(true);
        setFieldErrors({});

        try {
            const user = await authenticate();
            const syncedCart = await syncGuestCart();

            if (wantsCheckout && syncedCart && syncedCart.items.length > 0) {
                try {
                    const order = await checkout();
                    navigate(`/orders/${order.id}`);
                    return;
                } catch {
                    navigate('/');
                    openDrawer();
                    return;
                }
            }

            navigate(defaultRoute(user));
        } catch (err) {
            if (err instanceof ApiError) {
                setFieldErrors(err.errors);
                if (Object.keys(err.errors).length > 0) {
                    focusFirstInvalidField(form, err.errors);
                } else {
                    setGeneralError(err.message);
                }
            } else {
                setGeneralError(fallbackError);
            }
        } finally {
            setSubmitting(false);
        }
    }

    return {
        wantsCheckout,
        submitting,
        fieldErrors,
        generalError,
        clearFieldError,
        handleSubmit,
    };
}
