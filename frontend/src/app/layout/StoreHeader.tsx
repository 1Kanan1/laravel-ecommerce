import { useCallback, useEffect, useId, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '@/features/auth/AuthContext';
import { useCart } from '@/features/cart/CartContext';
import { CloseIcon, MenuIcon } from '@/shared/ui/Icons';
import { AnnouncementBar } from './AnnouncementBar';
import { HeaderActions } from './HeaderActions';
import { HeaderNavLinks } from './HeaderNavLinks';
import { MobileNavDrawer } from './MobileNavDrawer';

interface StoreHeaderProps {
    onOpenCommand: () => void;
}

export function StoreHeader({ onOpenCommand }: StoreHeaderProps) {
    const { user, logout } = useAuth();
    const { cart, openDrawer } = useCart();
    const location = useLocation();
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const mobileNavId = useId();

    const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [location.pathname]);

    async function handleLogout() {
        try {
            await logout();
            setMobileMenuOpen(false);
            navigate('/');
        } catch {
            return;
        }
    }

    return (
        <header className="sticky top-0 z-30 border-b border-ink/10 bg-paper/88 backdrop-blur-md">
            <AnnouncementBar />

            <div className="relative mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        aria-expanded={mobileMenuOpen}
                        aria-controls={mobileNavId}
                        aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        className="inline-flex size-8 items-center justify-center rounded-lg text-ink hover:bg-oat/70 lg:hidden"
                    >
                        {mobileMenuOpen ? (
                            <CloseIcon className="size-5" />
                        ) : (
                            <MenuIcon className="size-5" />
                        )}
                    </button>

                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 text-base font-medium tracking-[-0.03em] text-ink"
                        onClick={closeMobileMenu}
                    >
                        <span
                            aria-hidden="true"
                            className="inline-flex size-5 items-center justify-center rounded-[5px] bg-ink font-mono text-[10px] text-paper"
                        >
                            N
                        </span>
                        <span>Northloom</span>
                    </Link>
                </div>

                <HeaderNavLinks pathname={location.pathname} />

                <HeaderActions
                    user={user}
                    pathname={location.pathname}
                    itemCount={cart?.total_items ?? 0}
                    onOpenCommand={onOpenCommand}
                    onLogout={() => void handleLogout()}
                    onOpenCart={openDrawer}
                />
            </div>

            <MobileNavDrawer
                id={mobileNavId}
                open={mobileMenuOpen}
                pathname={location.pathname}
                user={user}
                onClose={closeMobileMenu}
                onLogout={() => void handleLogout()}
            />
        </header>
    );
}
