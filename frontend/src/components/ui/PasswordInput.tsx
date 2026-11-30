import { EyeIcon, EyeOffIcon } from '../Icons';

interface PasswordInputProps {
    id: string;
    name: string;
    value: string;
    autoComplete: 'current-password' | 'new-password';
    enterKeyHint?: 'next' | 'done';
    minLength?: number;
    required?: boolean;
    showPassword: boolean;
    invalid?: boolean;
    describedBy?: string;
    onChange: (value: string) => void;
    onToggleVisibility: () => void;
}

export function PasswordInput({
    id,
    name,
    value,
    autoComplete,
    enterKeyHint = 'done',
    minLength,
    required = true,
    showPassword,
    invalid = false,
    describedBy,
    onChange,
    onToggleVisibility,
}: PasswordInputProps) {
    return (
        <div className="relative">
            <input
                id={id}
                name={name}
                type={showPassword ? 'text' : 'password'}
                autoComplete={autoComplete}
                enterKeyHint={enterKeyHint}
                minLength={minLength}
                required={required}
                aria-invalid={invalid ? 'true' : 'false'}
                aria-describedby={describedBy}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="w-full rounded-md border border-[#e3e3dc] bg-white py-2.5 pr-10 pl-3.5 text-sm text-[#121212] focus:border-[#004c3f] focus:outline-none"
            />
            <button
                type="button"
                onClick={onToggleVisibility}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#595952] hover:text-[#121212]"
            >
                {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
            </button>
        </div>
    );
}
