import { useState } from 'react';
import { Link } from 'react-router';
import { AuthCard } from '@/shared/ui/AuthCard';
import { fieldA11yProps, FormField } from '@/shared/ui/FormField';
import { PasswordInput } from '@/shared/ui/PasswordInput';
import { buttonVariants, inputVariants } from '@/shared/ui/variants';
import { useAuth } from './AuthContext';
import { EMAIL_PATTERN, useAuthSubmit } from './useAuthSubmit';

export function RegisterPage() {
    const { register } = useAuth();
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });
    const [showPassword, setShowPassword] = useState(false);

    const { wantsCheckout, submitting, fieldErrors, generalError, clearFieldError, handleSubmit } =
        useAuthSubmit({
            fallbackError: 'Unable to create account right now.',
            validate: () => {
                const errors: Record<string, string[]> = {};
                if (!form.name.trim()) errors.name = ['Name is required.'];
                if (!form.email.trim()) errors.email = ['Email is required.'];
                else if (!EMAIL_PATTERN.test(form.email.trim()))
                    errors.email = ['Enter a valid email address.'];
                if (form.password.length < 8)
                    errors.password = ['Password must be at least 8 characters.'];
                if (!form.password_confirmation)
                    errors.password_confirmation = ['Please confirm your password.'];
                else if (form.password_confirmation !== form.password)
                    errors.password_confirmation = ['Passwords do not match.'];
                return errors;
            },
            authenticate: () =>
                register({
                    ...form,
                    name: form.name.trim(),
                    email: form.email.trim(),
                }),
        });

    function updateField(key: keyof typeof form, value: string) {
        setForm((prev) => ({ ...prev, [key]: value }));
        clearFieldError(key);
    }

    const togglePassword = () => setShowPassword((prev) => !prev);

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
                        {...fieldA11yProps('register-name', fieldErrors.name?.[0])}
                        value={form.name}
                        onChange={(e) => updateField('name', e.target.value)}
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
                        {...fieldA11yProps('register-email', fieldErrors.email?.[0])}
                        value={form.email}
                        onChange={(e) => updateField('email', e.target.value)}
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
                        value={form.password}
                        autoComplete="new-password"
                        enterKeyHint="next"
                        minLength={8}
                        showPassword={showPassword}
                        {...fieldA11yProps(
                            'register-password',
                            fieldErrors.password?.[0],
                            'At least 8 characters.',
                        )}
                        onChange={(e) => updateField('password', e.target.value)}
                        onToggleVisibility={togglePassword}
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
                        value={form.password_confirmation}
                        autoComplete="new-password"
                        minLength={8}
                        showPassword={showPassword}
                        {...fieldA11yProps(
                            'register-password-confirmation',
                            fieldErrors.password_confirmation?.[0],
                        )}
                        onChange={(e) => updateField('password_confirmation', e.target.value)}
                        onToggleVisibility={togglePassword}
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
