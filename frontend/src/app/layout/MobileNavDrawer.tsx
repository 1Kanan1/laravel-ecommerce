import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { Link } from 'react-router';
import type { User } from '@/shared/types/api';
import { PRIMARY_NAV_ITEMS } from './HeaderNavLinks';

interface MobileNavDrawerProps {
    id: string;
    open: boolean;
    pathname: string;
    user: User | null;
    onClose: () => void;
    onLogout: () => void;
}

export function MobileNavDrawer({
    id,
    open,
    pathname,
    user,
    onClose,
    onLogout,
}: MobileNavDrawerProps) {
    useEffect(() => {
        if (!open) return;
        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') onClose();
        }
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <>
                    <motion.div
                        aria-hidden="true"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16 }}
                        onClick={onClose}
                        className="fixed inset-x-0 top-full h-dvh bg-ink/25 backdrop-blur-[2px] lg:hidden"
                    />
                    <motion.div
                        id={id}
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-x-0 top-full z-40 border-b border-ink/10 bg-paper px-4 py-4 shadow-[0_20px_48px_rgb(38_37_30/0.14)] lg:hidden"
                    >
                        <ul className="space-y-1">
                            {PRIMARY_NAV_ITEMS.map((item) => {
                                const active =
                                    item.to === '/'
                                        ? pathname === '/' || pathname.startsWith('/products/')
                                        : pathname === item.to;
                                return (
                                    <li key={item.to}>
                                        <Link
                                            to={item.to}
                                            aria-current={active ? 'page' : undefined}
                                            onClick={onClose}
                                            className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                                                active
                                                    ? 'bg-oat font-medium text-ink'
                                                    : 'text-ink hover:bg-oat/60'
                                            }`}
                                        >
                                            {item.label}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>

                        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-4 text-sm">
                            {user ? (
                                <>
                                    <Link to="/orders" onClick={onClose} className="text-ink">
                                        Orders
                                    </Link>
                                    {user.role === 'admin' && (
                                        <Link
                                            to="/admin"
                                            onClick={onClose}
                                            className="font-medium text-accent"
                                        >
                                            Admin Console
                                        </Link>
                                    )}
                                    <button
                                        type="button"
                                        onClick={onLogout}
                                        className="ml-auto text-ink-muted"
                                    >
                                        Sign out ({user.name})
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" onClick={onClose} className="text-ink">
                                        Sign in
                                    </Link>
                                    <Link
                                        to="/register"
                                        onClick={onClose}
                                        className="font-medium text-accent"
                                    >
                                        Create account
                                    </Link>
                                </>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
