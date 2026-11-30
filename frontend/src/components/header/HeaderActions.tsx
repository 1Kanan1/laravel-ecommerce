import { Link } from 'react-router';
import type { User } from '../../types/api';
import { BagIcon, UserIcon } from '../Icons';

interface HeaderActionsProps {
    user: User | null;
    pathname: string;
    itemCount: number;
    onLogout: () => void;
    onOpenCart: () => void;
}

export function HeaderActions({
    user,
    pathname,
    itemCount,
    onLogout,
    onOpenCart,
}: HeaderActionsProps) {
    return (
        <div className="flex items-center gap-2 sm:gap-3">
            {user?.role === 'admin' && (
                <Link
                    to="/admin"
                    aria-current={pathname === '/admin' ? 'page' : undefined}
                    className={
                        pathname === '/admin'
                            ? 'hidden rounded-md bg-[#121212] px-3 py-1.5 text-xs font-semibold text-white sm:inline-flex'
                            : 'hidden rounded-md border border-[#e3e3dc] px-3 py-1.5 text-xs font-semibold text-[#121212] transition-colors hover:bg-[#f4f4f0] sm:inline-flex'
                    }
                >
                    Admin
                </Link>
            )}

            {user ? (
                <>
                    <Link
                        to="/orders"
                        aria-current={pathname.startsWith('/orders') ? 'page' : undefined}
                        className="hidden text-sm font-medium text-[#595952] hover:text-[#121212] sm:inline"
                    >
                        Orders
                    </Link>
                    <button
                        type="button"
                        onClick={onLogout}
                        className="hidden text-sm font-medium text-[#595952] hover:text-[#121212] sm:inline"
                    >
                        Sign out
                    </button>
                </>
            ) : (
                <Link
                    to="/login"
                    aria-current={pathname === '/login' ? 'page' : undefined}
                    className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-[#121212] hover:bg-[#f4f4f0]"
                >
                    <UserIcon className="size-4" />
                    <span className="hidden sm:inline">Sign in</span>
                </Link>
            )}

            <button
                type="button"
                onClick={onOpenCart}
                aria-label={`Shopping cart with ${itemCount} items`}
                className="relative inline-flex items-center gap-2 rounded-md border border-[#e3e3dc] bg-white px-3 py-1.5 text-sm font-semibold text-[#121212] transition-colors hover:border-[#121212]"
            >
                <BagIcon className="size-4" />
                <span className="tabular-nums">{itemCount}</span>
            </button>
        </div>
    );
}
