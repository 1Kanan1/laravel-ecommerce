import type { ReactNode, SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function createIcon(children: ReactNode) {
    return function Icon({ className = 'size-5', ...props }: IconProps) {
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
    };
}

export const BagIcon = createIcon(
    <>
        <path d="M6 8h12l-1 12H7L6 8Z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </>,
);
export const SearchIcon = createIcon(
    <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
    </>,
);
export const UserIcon = createIcon(
    <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 20a7 7 0 0 1 14 0" />
    </>,
);
export const CloseIcon = createIcon(<path d="M18 6 6 18M6 6l12 12" />);
export const PlusIcon = createIcon(<path d="M12 5v14M5 12h14" />);
export const MinusIcon = createIcon(<path d="M5 12h14" />);
export const TrashIcon = createIcon(
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
);
export const ArrowRightIcon = createIcon(<path d="M5 12h14M13 6l6 6-6 6" />);
export const ArrowLeftIcon = createIcon(<path d="M19 12H5M11 18l-6-6 6-6" />);
export const EyeIcon = createIcon(
    <>
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
        <circle cx="12" cy="12" r="2.5" />
    </>,
);
export const EyeOffIcon = createIcon(
    <path d="m3 3 18 18M10.6 10.6a2.5 2.5 0 0 0 3.3 3.3M6.4 6.4C4 8 2 12 2 12s3.5 6 10 6a9.8 9.8 0 0 0 5.6-1.8M9.9 6.2A10.4 10.4 0 0 1 12 6c6.5 0 10 6 10 6a16.7 16.7 0 0 1-2.5 3.3" />,
);
export const MenuIcon = createIcon(<path d="M4 7h16M4 12h16M4 17h16" />);
