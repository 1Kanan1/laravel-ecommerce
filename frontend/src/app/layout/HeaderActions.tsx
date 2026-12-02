import { motion } from 'motion/react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '@/features/auth/AuthContext';
import { useCart } from '@/features/cart/CartContext';
import { BagIcon, SearchIcon, UserIcon } from '@/shared/ui/Icons';

interface HeaderActionsProps {
    onOpenCommand: () => void;
    onLogout: () => void;
}

export function HeaderActions({ onOpenCommand, onLogout }: HeaderActionsProps) {
    const { user } = useAuth();
    const { cart, openDrawer } = useCart();
    const { pathname } = useLocation();
    const itemCount = cart?.total_items ?? 0;

    return (
        <div className="flex items-center gap-2 sm:gap-2.5">
            <button
                type="button"
                onClick={onOpenCommand}
                aria-label="Open quick search (Command K)"
                className="inline-flex items-center gap-2 rounded-full border border-ink/12 bg-white/80 px-3 py-1.5 text-xs text-ink-muted transition-colors hover:border-ink/30 hover:text-ink"
            >
                <SearchIcon className="size-3.5" />
                <span className="hidden md:inline">Search</span>
                <kbd className="hidden rounded bg-paper-alt px-1.5 py-0.5 font-mono text-[10px] text-ink-muted sm:inline">
                    ⌘K
                </kbd>
            </button>

            {user?.role === 'admin' && (
                <Link
                    to="/admin"
                    aria-current={pathname === '/admin' ? 'page' : undefined}
                    className={
                        pathname === '/admin'
                            ? 'hidden rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-paper sm:inline-flex'
                            : 'hidden rounded-full border border-ink/15 bg-white/70 px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink/35 sm:inline-flex'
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
                        className="hidden px-1.5 text-sm text-ink-muted transition-colors hover:text-ink sm:inline"
                    >
                        Orders
                    </Link>
                    <button
                        type="button"
                        onClick={onLogout}
                        className="hidden px-1.5 text-sm text-ink-muted transition-colors hover:text-ink sm:inline"
                    >
                        Sign out
                    </button>
                </>
            ) : (
                <Link
                    to="/login"
                    aria-current={pathname === '/login' ? 'page' : undefined}
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm text-ink transition-colors hover:bg-oat/70"
                >
                    <UserIcon className="size-4" />
                    <span className="hidden sm:inline">Sign in</span>
                </Link>
            )}

            <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={openDrawer}
                aria-label={`Shopping cart with ${itemCount} items`}
                className="relative inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-1.5 text-sm font-medium text-paper transition-colors hover:bg-ink-hover"
            >
                <BagIcon className="size-3.5" />
                <span className="font-mono tabular-nums text-xs">{itemCount}</span>
                {itemCount > 0 && (
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                )}
            </motion.button>
        </div>
    );
}
