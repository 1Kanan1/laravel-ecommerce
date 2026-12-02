import { useState } from 'react';
import { Link } from 'react-router';
import { AuthCard } from '@/shared/ui/AuthCard';
import { FormField } from '@/shared/ui/FormField';
import { PasswordInput } from '@/shared/ui/PasswordInput';
import { buttonVariants, inputVariants } from '@/shared/ui/variants';
import { useAuth } from './AuthContext';
import { EMAIL_PATTERN, useAuthSubmit } from './useAuthSubmit';

export function LoginPage() {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const { wantsCheckout, submitting, fieldErrors, generalError, clearFieldError, handleSubmit } =
        useAuthSubmit({
            fallbackError: 'Unable to sign in right now.',
            validate: () => {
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
            },
            authenticate: () => login(email.trim(), password),
            defaultRoute: (user) => (user.role === 'admin' ? '/admin' : '/'),
        });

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
                        aria-invalid={Boolean(fieldErrors.email?.[0])}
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
