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

export function RegisterPage() {
    const { register } = useAuth();
    const { syncGuestCart, checkout, openDrawer } = useCart();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const wantsCheckout = searchParams.get('next') === 'checkout';

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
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
        if (!name.trim()) {
            errors.name = ['Name is required.'];
        }
        if (!email.trim()) {
            errors.email = ['Email is required.'];
        } else if (!EMAIL_PATTERN.test(email.trim())) {
            errors.email = ['Enter a valid email address.'];
        }
        if (password.length < 8) {
            errors.password = ['Password must be at least 8 characters.'];
        }
        if (!passwordConfirmation) {
            errors.password_confirmation = ['Please confirm your password.'];
        } else if (passwordConfirmation !== password) {
            errors.password_confirmation = ['Passwords do not match.'];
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
            await register({
                name: name.trim(),
                email: email.trim(),
                password,
                password_confirmation: passwordConfirmation,
            });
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

            navigate('/');
        } catch (err) {
            if (err instanceof ApiError) {
                setFieldErrors(err.errors);
                if (Object.keys(err.errors).length === 0) setGeneralError(err.message);
            } else {
                setGeneralError('Unable to create account right now.');
            }
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <AuthCard
            title="Create account"
            subtitle={
                wantsCheckout
                    ? 'Create an account to place your order. Your cart items will transfer automatically.'
                    : 'Save your cart across visits and keep every order receipt.'
            }
            error={generalError}
            footer={
                <>
                    Already have an account?{' '}
                    <Link
                        to={wantsCheckout ? '/login?next=checkout' : '/login'}
                        className="font-medium text-accent hover:underline"
                    >
                        Sign in
                    </Link>
                </>
            }
        >
            <form
                noValidate
                onSubmit={(event) => void handleSubmit(event)}
                className="mt-6 space-y-4"
            >
                <FormField
                    label="Name"
                    htmlFor="register-name"
                    error={fieldErrors.name?.[0]}
                    errorId="register-name-error"
                >
                    <input
                        id="register-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        enterKeyHint="next"
                        required
                        aria-invalid={fieldErrors.name?.[0] ? 'true' : 'false'}
                        aria-describedby={fieldErrors.name?.[0] ? 'register-name-error' : undefined}
                        value={name}
                        onChange={(event) => {
                            setName(event.target.value);
                            clearFieldError('name');
                        }}
                        className={inputVariants()}
                    />
                </FormField>

                <FormField
                    label="Email"
                    htmlFor="register-email"
                    error={fieldErrors.email?.[0]}
                    errorId="register-email-error"
                >
                    <input
                        id="register-email"
                        name="email"
                        type="email"
                        autoComplete="username"
                        spellCheck={false}
                        enterKeyHint="next"
                        required
                        aria-invalid={fieldErrors.email?.[0] ? 'true' : 'false'}
                        aria-describedby={fieldErrors.email?.[0] ? 'register-email-error' : undefined}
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
                    htmlFor="register-password"
                    hint="At least 8 characters."
                    hintId="register-password-hint"
                    error={fieldErrors.password?.[0]}
                    errorId="register-password-error"
                >
                    <PasswordInput
                        id="register-password"
                        name="password"
                        value={password}
                        autoComplete="new-password"
                        enterKeyHint="next"
                        minLength={8}
                        showPassword={showPassword}
                        invalid={Boolean(fieldErrors.password?.[0])}
                        describedBy={
                            fieldErrors.password?.[0]
                                ? 'register-password-hint register-password-error'
                                : 'register-password-hint'
                        }
                        onChange={(value) => {
                            setPassword(value);
                            clearFieldError('password');
                        }}
                        onToggleVisibility={() => setShowPassword((prev) => !prev)}
                    />
                </FormField>

                <FormField
                    label="Confirm password"
                    htmlFor="register-password-confirmation"
                    error={fieldErrors.password_confirmation?.[0]}
                    errorId="register-password-confirmation-error"
                >
                    <input
                        id="register-password-confirmation"
                        name="password_confirmation"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        enterKeyHint="done"
                        minLength={8}
                        required
                        aria-invalid={fieldErrors.password_confirmation?.[0] ? 'true' : 'false'}
                        aria-describedby={
                            fieldErrors.password_confirmation?.[0]
                                ? 'register-password-confirmation-error'
                                : undefined
                        }
                        value={passwordConfirmation}
                        onChange={(event) => {
                            setPasswordConfirmation(event.target.value);
                            clearFieldError('password_confirmation');
                        }}
                        className={inputVariants()}
                    />
                </FormField>

                <button
                    type="submit"
                    disabled={submitting}
                    className={buttonVariants({ variant: 'primary', fullWidth: true })}
                >
                    {submitting
                        ? wantsCheckout
                            ? 'Creating account & placing order…'
                            : 'Creating account…'
                        : wantsCheckout
                          ? 'Create account & place order'
                          : 'Create account'}
                </button>
            </form>
        </AuthCard>
    );
}
