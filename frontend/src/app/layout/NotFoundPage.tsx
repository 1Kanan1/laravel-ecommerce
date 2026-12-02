import { Link } from 'react-router';
import { buttonVariants } from '@/shared/ui/variants';

export function NotFoundPage() {
    return (
        <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
            <h1 className="text-3xl font-normal tracking-[-0.03em] text-ink">Page not found</h1>
            <Link to="/" className={buttonVariants({ variant: 'primary', class: 'mt-6' })}>
                Return to store
            </Link>
        </div>
    );
}
