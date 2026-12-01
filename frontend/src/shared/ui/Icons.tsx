import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function BaseIcon({ children, className = 'size-5', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={className}
            {...props}
        >
            {children}
        </svg>
    );
}

export function BagIcon(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M6 8h12l-1 12H7L6 8Z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </BaseIcon>
    );
}

export function SearchIcon(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
        </BaseIcon>
    );
}

export function UserIcon(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <circle cx="12" cy="8" r="4" />
            <path d="M5 20a7 7 0 0 1 14 0" />
        </BaseIcon>
    );
}

export function CloseIcon(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
        </BaseIcon>
    );
}

export function PlusIcon(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M12 5v14" />
            <path d="M5 12h14" />
        </BaseIcon>
    );
}

export function MinusIcon(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M5 12h14" />
        </BaseIcon>
    );
}

export function TrashIcon(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M4 7h16" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
            <path d="M6 7l1 13h10l1-13" />
            <path d="M9 7V4h6v3" />
        </BaseIcon>
    );
}

export function ArrowRightIcon(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M5 12h14" />
            <path d="m13 6 6 6-6 6" />
        </BaseIcon>
    );
}

export function ArrowLeftIcon(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M19 12H5" />
            <path d="m11 18-6-6 6-6" />
        </BaseIcon>
    );
}

export function EyeIcon(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
            <circle cx="12" cy="12" r="2.5" />
        </BaseIcon>
    );
}

export function EyeOffIcon(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="m3 3 18 18" />
            <path d="M10.6 10.6a2.5 2.5 0 0 0 3.3 3.3" />
            <path d="M6.4 6.4C4 8 2 12 2 12s3.5 6 10 6a9.8 9.8 0 0 0 5.6-1.8" />
            <path d="M9.9 6.2A10.4 10.4 0 0 1 12 6c6.5 0 10 6 10 6a16.7 16.7 0 0 1-2.5 3.3" />
        </BaseIcon>
    );
}

export function MenuIcon(props: IconProps) {
    return (
        <BaseIcon {...props}>
            <path d="M4 7h16" />
            <path d="M4 12h16" />
            <path d="M4 17h16" />
        </BaseIcon>
    );
}
