interface AlertBannerProps {
    message: string;
    className?: string;
}

export function AlertBanner({ message, className = '' }: AlertBannerProps) {
    return (
        <div
            role="alert"
            className={`rounded-md border border-[#fecdca] bg-[#fef3f2] px-3.5 py-2.5 text-sm text-[#b42318] ${className}`}
        >
            {message}
        </div>
    );
}
