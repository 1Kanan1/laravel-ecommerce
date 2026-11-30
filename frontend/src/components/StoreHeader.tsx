import { useId, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import type { Category } from '../types/api';
import { AnnouncementBar } from './header/AnnouncementBar';
import { HeaderActions } from './header/HeaderActions';
import { HeaderNavLinks } from './header/HeaderNavLinks';
import { MobileNavDrawer } from './header/MobileNavDrawer';
import { CloseIcon, MenuIcon } from './Icons';

interface StoreHeaderProps {
    categories: Category[];
}

export function StoreHeader({ categories }: StoreHeaderProps) {
    const { user, logout } = useAuth();
    const { cart, openDrawer } = useCart();
    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const mobileNavId = useId();

    const activeCategory = location.pathname === '/' ? searchParams.get('category') : null;
    const isAllCatalog = location.pathname === '/' && !activeCategory;

    async function handleLogout() {
        await logout();
        setMobileMenuOpen(false);
        navigate('/');
    }

    return (
        <header className="sticky top-0 z-30 border-b border-[#e3e3dc] bg-white/95 backdrop-blur-sm">
            <AnnouncementBar />

            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        aria-expanded={mobileMenuOpen}
                        aria-controls={mobileNavId}
                        aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        className="inline-flex size-9 items-center justify-center rounded-md text-[#121212] hover:bg-[#f4f4f0] lg:hidden"
                    >
                        {mobileMenuOpen ? (
                            <CloseIcon className="size-5" />
                        ) : (
                            <MenuIcon className="size-5" />
                        )}
                    </button>

                    <Link
                        to="/"
                        className="text-lg font-bold tracking-[-0.03em] text-[#121212]"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        NORTHLOOM
                    </Link>
                </div>

                <HeaderNavLinks
                    categories={categories}
                    activeCategory={activeCategory}
                    isAllCatalog={isAllCatalog}
                />

                <HeaderActions
                    user={user}
                    pathname={location.pathname}
                    itemCount={cart?.total_items ?? 0}
                    onLogout={() => void handleLogout()}
                    onOpenCart={() => (user ? openDrawer() : navigate('/login'))}
                />
            </div>

            {mobileMenuOpen && (
                <MobileNavDrawer
                    id={mobileNavId}
                    categories={categories}
                    activeCategory={activeCategory}
                    isAllCatalog={isAllCatalog}
                    user={user}
                    onNavigate={() => setMobileMenuOpen(false)}
                    onLogout={() => void handleLogout()}
                />
            )}
        </header>
    );
}
