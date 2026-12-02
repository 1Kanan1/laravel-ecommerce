import { motion } from 'motion/react';
import { Link } from 'react-router';

export const PRIMARY_NAV_ITEMS = [
    { to: '/', label: 'Catalog' },
    { to: '/pricing', label: 'Pricing' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
] as const;

export function isPrimaryNavActive(to: string, pathname: string): boolean {
    if (to === '/') {
        return pathname === '/' || pathname.startsWith('/products/');
    }
    return pathname === to;
}

interface HeaderNavLinksProps {
    pathname: string;
}

export function HeaderNavLinks({ pathname }: HeaderNavLinksProps) {
    return (
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {PRIMARY_NAV_ITEMS.map((item) => {
                const isActive = isPrimaryNavActive(item.to, pathname);
                return (
                    <Link
                        key={item.to}
                        to={item.to}
                        aria-current={isActive ? 'page' : undefined}
                        className={`relative isolate rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                            isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
                        }`}
                    >
                        {isActive && (
                            <motion.span
                                layoutId="header-nav-pill"
                                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                                className="absolute inset-0 z-0 rounded-full bg-oat"
                            />
                        )}
                        <span className="relative z-10">{item.label}</span>
                    </Link>
                );
            })}
        </nav>
    );
}
