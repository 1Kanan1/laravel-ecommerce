import type { ReactNode } from 'react';

interface FormFieldProps {
    label: string;
    htmlFor: string;
    hint?: string;
    hintId?: string;
    error?: string;
    errorId?: string;
    children: ReactNode;
}

export function FormField({
    label,
    htmlFor,
    hint,
    hintId,
    error,
    errorId,
    children,
}: FormFieldProps) {
    return (
        <div>
            <label htmlFor={htmlFor} className="block text-sm font-medium text-[#121212]">
                {label}
            </label>
            {hint && (
                <p id={hintId} className="mt-0.5 text-xs text-[#595952]">
                    {hint}
                </p>
            )}
            <div className="mt-1.5">{children}</div>
            {error && (
                <p id={errorId} className="mt-1 text-xs text-[#b42318]">
                    {error}
                </p>
            )}
        </div>
    );
}
