import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { AlertBanner } from '../components/ui/AlertBanner';
import { FormField } from '../components/ui/FormField';
import { PasswordInput } from '../components/ui/PasswordInput';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../lib/api';

const INPUT_CLASS =
    'w-full rounded-md border border-[#e3e3dc] bg-white px-3.5 py-2.5 text-sm text-[#121212] focus:border-[#004c3f] focus:outline-none';

export function RegisterPage() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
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
            await register({
                name,
                email,
                password,
                password_confirmation: passwordConfirmation,
            });
            navigate('/');
        } catch (err) {
            if (err instanceof ApiError) {
                setFieldErrors(err.errors);
                if (Object.keys(err.errors).length === 0) {
                    setGeneralError(err.message);
                }
            } else {
                setGeneralError('Unable to create account right now.');
            }
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="mx-auto max-w-md px-4 py-12 sm:px-6 lg:py-16">
            <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#121212]">Create account</h1>
            <p className="mt-1.5 text-sm text-[#595952]">
                Save your cart across visits and keep every order receipt.
            </p>

            {generalError && <AlertBanner message={generalError} className="mt-5" />}

            <form onSubmit={(event) => void handleSubmit(event)} className="mt-6 space-y-4">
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
                        onChange={(event) => setName(event.target.value)}
                        className={INPUT_CLASS}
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
                        aria-describedby={
                            fieldErrors.email?.[0] ? 'register-email-error' : undefined
                        }
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className={INPUT_CLASS}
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
                        onChange={setPassword}
                        onToggleVisibility={() => setShowPassword((prev) => !prev)}
                    />
                </FormField>

                <FormField label="Confirm password" htmlFor="register-password-confirmation">
                    <input
                        id="register-password-confirmation"
                        name="password_confirmation"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        enterKeyHint="done"
                        minLength={8}
                        required
                        value={passwordConfirmation}
                        onChange={(event) => setPasswordConfirmation(event.target.value)}
                        className={INPUT_CLASS}
                    />
                </FormField>

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-md bg-[#004c3f] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00382e] disabled:opacity-50"
                >
                    {submitting ? 'Creating account…' : 'Create account'}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#595952]">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-[#004c3f] hover:underline">
                    Sign in
                </Link>
            </p>
        </div>
    );
}
