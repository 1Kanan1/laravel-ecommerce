import type { ReactNode } from 'react';

interface FormFieldProps {
    label: string;
    htmlFor: string;
    hint?: string;
    error?: string;
    children: ReactNode;
}

export function fieldA11yProps(htmlFor: string, error?: string, hint?: string) {
    const describedBy = [hint && `${htmlFor}-hint`, error && `${htmlFor}-error`]
        .filter(Boolean)
        .join(' ');
    return {
        'aria-invalid': Boolean(error),
        'aria-describedby': describedBy || undefined,
    };
}

export function FormField({ label, htmlFor, hint, error, children }: FormFieldProps) {
    return (
        <div>
            <label htmlFor={htmlFor} className="block text-sm font-medium text-ink">
                {label}
            </label>
            {hint && (
                <p id={`${htmlFor}-hint`} className="mt-0.5 text-xs text-ink-muted">
                    {hint}
                </p>
            )}
            <div className="mt-1.5">{children}</div>
            {error && (
                <p id={`${htmlFor}-error`} className="mt-1 text-xs text-danger">
                    {error}
                </p>
            )}
        </div>
    );
}
