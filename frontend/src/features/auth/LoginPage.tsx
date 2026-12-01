import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useCart } from '@/features/cart/CartContext';
import { ApiError } from '@/shared/api/client';
import { AuthCard } from '@/shared/ui/AuthCard';
import { FormField } from '@/shared/ui/FormField';
import { PasswordInput } from '@/shared/ui/PasswordInput';
import { buttonVariants, inputVariants } from '@/shared/ui/variants';
import { useAuth } from './AuthContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
    const { login } = useAuth();
    const { syncGuestCart, checkout, openDrawer } = useCart();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const wantsCheckout = searchParams.get('next') === 'checkout';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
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

    function validateClient(): Record<string, string[]> {
        const errors: Record<string, string[]> = {};
        if (!email.trim()) {
            errors.email = ['Email is required.'];
        } else if (!EMAIL_PATTERN.test(email.trim())) {
            errors.email = ['Enter a valid email address.'];
        }
        if (!password) {
            errors.password = ['Password is required.'];
        }
        return errors;
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setGeneralError(null);

        const clientErrors = validateClient();
        if (Object.keys(clientErrors).length > 0) {
            setFieldErrors(clientErrors);
            return;
        }

        setSubmitting(true);
        setFieldErrors({});

        try {
            const user = await login(email.trim(), password);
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

            navigate(user.role === 'admin' ? '/admin' : '/');
        } catch (err) {
            if (err instanceof ApiError) {
                setFieldErrors(err.errors);
                if (Object.keys(err.errors).length === 0) setGeneralError(err.message);
            } else {
                setGeneralError('Unable to sign in right now.');
            }
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <AuthCard
            title="Sign in"
            subtitle={
                wantsCheckout
                    ? 'Sign in to place your order. Your cart items will transfer automatically.'
                    : 'Access your cart, order receipts, or store admin console.'
            }
            error={generalError}
            footer={
                <>
                    New customer?{' '}
                    <Link
                        to={wantsCheckout ? '/register?next=checkout' : '/register'}
                        className="font-medium text-accent hover:underline"
                    >
                        Create account
                    </Link>
                </>
            }
            belowCard={
                <div className="mt-5 rounded-xl border border-ink/10 bg-paper-alt p-4 font-mono text-[11px] text-ink-muted">
                    <p className="font-medium text-ink">Seeded local accounts</p>
                    <p className="mt-1">
                        Admin: <span className="text-ink">admin@shop.test</span> · Buyer:{' '}
                        <span className="text-ink">user@shop.test</span>
                    </p>
                </div>
            }
        >
            <form
                noValidate
                onSubmit={(event) => void handleSubmit(event)}
                className="mt-6 space-y-4"
            >
                <FormField
                    label="Email"
                    htmlFor="login-email"
                    error={fieldErrors.email?.[0]}
                    errorId="login-email-error"
                >
                    <input
                        id="login-email"
                        name="email"
                        type="email"
                        autoComplete="username"
                        spellCheck={false}
                        enterKeyHint="next"
                        required
                        aria-invalid={fieldErrors.email?.[0] ? 'true' : 'false'}
                        aria-describedby={fieldErrors.email?.[0] ? 'login-email-error' : undefined}
                        value={email}
                        onChange={(event) => {
                            setEmail(event.target.value);
                            clearFieldError('email');
                        }}
                        className={inputVariants()}
                    />
                </FormField>

                <FormField
                    label="Password"
                    htmlFor="login-password"
                    error={fieldErrors.password?.[0]}
                    errorId="login-password-error"
                >
                    <PasswordInput
                        id="login-password"
                        name="password"
                        value={password}
                        autoComplete="current-password"
                        enterKeyHint="done"
                        showPassword={showPassword}
                        invalid={Boolean(fieldErrors.password?.[0])}
                        describedBy={fieldErrors.password?.[0] ? 'login-password-error' : undefined}
                        onChange={(value) => {
                            setPassword(value);
                            clearFieldError('password');
                        }}
                        onToggleVisibility={() => setShowPassword((prev) => !prev)}
                    />
                </FormField>

                <button
                    type="submit"
                    disabled={submitting}
                    className={buttonVariants({ variant: 'primary', fullWidth: true })}
                >
                    {submitting
                        ? wantsCheckout
                            ? 'Signing in & placing order…'
                            : 'Signing in…'
                        : wantsCheckout
                          ? 'Sign in & place order'
                          : 'Sign in'}
                </button>
            </form>
        </AuthCard>
    );
}
