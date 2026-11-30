import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { AlertBanner } from '../components/ui/AlertBanner';
import { FormField } from '../components/ui/FormField';
import { PasswordInput } from '../components/ui/PasswordInput';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../lib/api';

const INPUT_CLASS =
    'w-full rounded-md border border-[#e3e3dc] bg-white px-3.5 py-2.5 text-sm text-[#121212] focus:border-[#004c3f] focus:outline-none';

export function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
    const [generalError, setGeneralError] = useState<string | null>(null);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setSubmitting(true);
        setFieldErrors({});
        setGeneralError(null);

        try {
            const user = await login(email, password);
            navigate(user.role === 'admin' ? '/admin' : '/');
        } catch (err) {
            if (err instanceof ApiError) {
                setFieldErrors(err.errors);
                if (Object.keys(err.errors).length === 0) {
                    setGeneralError(err.message);
                }
            } else {
                setGeneralError('Unable to sign in right now.');
            }
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="mx-auto max-w-md px-4 py-12 sm:px-6 lg:py-16">
            <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#121212]">Sign in</h1>
            <p className="mt-1.5 text-sm text-[#595952]">
                Access your cart, order receipts, or store admin console.
            </p>

            {generalError && <AlertBanner message={generalError} className="mt-5" />}

            <form onSubmit={(event) => void handleSubmit(event)} className="mt-6 space-y-4">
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
                        onChange={(event) => setEmail(event.target.value)}
                        className={INPUT_CLASS}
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
                        describedBy={
                            fieldErrors.password?.[0] ? 'login-password-error' : undefined
                        }
                        onChange={setPassword}
                        onToggleVisibility={() => setShowPassword((prev) => !prev)}
                    />
                </FormField>

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-md bg-[#004c3f] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00382e] disabled:opacity-50"
                >
                    {submitting ? 'Signing in…' : 'Sign in'}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#595952]">
                New customer?{' '}
                <Link to="/register" className="font-semibold text-[#004c3f] hover:underline">
                    Create account
                </Link>
            </p>

            <div className="mt-8 rounded-lg border border-[#e3e3dc] bg-[#f4f4f0] p-4 text-xs text-[#595952]">
                <p className="font-semibold text-[#121212]">Seeded local accounts</p>
                <p className="mt-1">
                    Admin: <code className="text-[#121212]">admin@shop.test</code> · Buyer:{' '}
                    <code className="text-[#121212]">user@shop.test</code>
                </p>
            </div>
        </div>
    );
}
