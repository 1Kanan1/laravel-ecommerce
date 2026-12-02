import { useState } from 'react';
import { Link } from 'react-router';
import { AuthCard } from '@/shared/ui/AuthCard';
import { FormField } from '@/shared/ui/FormField';
import { PasswordInput } from '@/shared/ui/PasswordInput';
import { buttonVariants, inputVariants } from '@/shared/ui/variants';
import { useAuth } from './AuthContext';
import { EMAIL_PATTERN, useAuthSubmit } from './useAuthSubmit';

export function RegisterPage() {
    const { register } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const { wantsCheckout, submitting, fieldErrors, generalError, clearFieldError, handleSubmit } =
        useAuthSubmit({
            fallbackError: 'Unable to create account right now.',
            validate: () => {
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
            },
            authenticate: () =>
                register({
                    name: name.trim(),
                    email: email.trim(),
                    password,
                    password_confirmation: passwordConfirmation,
                }),
        });

    const togglePasswordVisibility = () => setShowPassword((prev) => !prev);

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
                <FormField label="Name" htmlFor="register-name" error={fieldErrors.name?.[0]}>
                    <input
                        id="register-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        enterKeyHint="next"
                        required
                        aria-invalid={Boolean(fieldErrors.name?.[0])}
                        aria-describedby={fieldErrors.name?.[0] ? 'register-name-error' : undefined}
                        value={name}
                        onChange={(event) => {
                            setName(event.target.value);
                            clearFieldError('name');
                        }}
                        className={inputVariants()}
                    />
                </FormField>

                <FormField label="Email" htmlFor="register-email" error={fieldErrors.email?.[0]}>
                    <input
                        id="register-email"
                        name="email"
                        type="email"
                        autoComplete="username"
                        spellCheck={false}
                        enterKeyHint="next"
                        required
                        aria-invalid={Boolean(fieldErrors.email?.[0])}
                        aria-describedby={
                            fieldErrors.email?.[0] ? 'register-email-error' : undefined
                        }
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
                    error={fieldErrors.password?.[0]}
                >
                    <PasswordInput
                        id="register-password"
                        name="password"
                        value={password}
                        autoComplete="new-password"
                        enterKeyHint="next"
                        minLength={8}
                        showPassword={showPassword}
                        aria-invalid={Boolean(fieldErrors.password?.[0])}
                        aria-describedby={
                            fieldErrors.password?.[0]
                                ? 'register-password-hint register-password-error'
                                : 'register-password-hint'
                        }
                        onChange={(event) => {
                            setPassword(event.target.value);
                            clearFieldError('password');
                        }}
                        onToggleVisibility={togglePasswordVisibility}
                    />
                </FormField>

                <FormField
                    label="Confirm password"
                    htmlFor="register-password-confirmation"
                    error={fieldErrors.password_confirmation?.[0]}
                >
                    <PasswordInput
                        id="register-password-confirmation"
                        name="password_confirmation"
                        value={passwordConfirmation}
                        autoComplete="new-password"
                        minLength={8}
                        showPassword={showPassword}
                        aria-invalid={Boolean(fieldErrors.password_confirmation?.[0])}
                        aria-describedby={
                            fieldErrors.password_confirmation?.[0]
                                ? 'register-password-confirmation-error'
                                : undefined
                        }
                        onChange={(event) => {
                            setPasswordConfirmation(event.target.value);
                            clearFieldError('password_confirmation');
                        }}
                        onToggleVisibility={togglePasswordVisibility}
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
