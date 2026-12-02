import { useEffect, useId, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '@/features/auth/AuthContext';
import { CloseIcon, MenuIcon } from '@/shared/ui/Icons';
import { HeaderActions } from './HeaderActions';
import { HeaderNavLinks } from './HeaderNavLinks';
import { MobileNavDrawer } from './MobileNavDrawer';

interface StoreHeaderProps {
    onOpenCommand: () => void;
}

export function StoreHeader({ onOpenCommand }: StoreHeaderProps) {
    const { logout } = useAuth();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const mobileNavId = useId();

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [pathname]);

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
            <div className="border-b border-ink/10 bg-ink px-4 py-2 text-center font-mono text-[11px] tracking-[0.02em] text-paper/85">
                <span
                    aria-hidden="true"
                    className="mr-2 inline-block size-1.5 rounded-full bg-accent align-middle"
                />
                Free shipping over $75 · Real-time Postgres inventory · Press ⌘K to jump anywhere
            </div>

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
                        onClick={() => setMobileMenuOpen(false)}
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

                <HeaderNavLinks />

                <HeaderActions
                    onOpenCommand={onOpenCommand}
                    onLogout={() => void handleLogout()}
                />
            </div>

            <MobileNavDrawer
                id={mobileNavId}
                open={mobileMenuOpen}
                onClose={() => setMobileMenuOpen(false)}
                onLogout={() => void handleLogout()}
            />
        </header>
    );
}
