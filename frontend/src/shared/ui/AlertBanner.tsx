interface AlertBannerProps {
    message: string;
    className?: string;
}

export function AlertBanner({ message, className = '' }: AlertBannerProps) {
    return (
        <div
            role="alert"
            className={`rounded-xl border border-danger/25 bg-danger-soft px-3.5 py-2.5 text-sm text-danger ${className}`}
        >
            {message}
        </div>
    );
}
