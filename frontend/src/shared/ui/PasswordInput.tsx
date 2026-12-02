import type { ComponentPropsWithoutRef } from 'react';
import { EyeIcon, EyeOffIcon } from './Icons';
import { inputVariants } from './variants';

interface PasswordInputProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type'> {
    showPassword: boolean;
    onToggleVisibility: () => void;
}

export function PasswordInput({
    showPassword,
    onToggleVisibility,
    required = true,
    enterKeyHint = 'done',
    className,
    ...inputProps
}: PasswordInputProps) {
    return (
        <div className="relative">
            <input
                {...inputProps}
                type={showPassword ? 'text' : 'password'}
                required={required}
                enterKeyHint={enterKeyHint}
                className={inputVariants({ class: `pr-10 ${className ?? ''}`.trim() })}
            />
            <button
                type="button"
                onClick={onToggleVisibility}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-ink-muted hover:text-ink"
            >
                {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
            </button>
        </div>
    );
}
