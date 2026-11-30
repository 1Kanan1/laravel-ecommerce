import { Link } from 'react-router';
import type { Category, User } from '../../types/api';

interface MobileNavDrawerProps {
    id: string;
    categories: Category[];
    activeCategory: string | null;
    isAllCatalog: boolean;
    user: User | null;
    onNavigate: () => void;
    onLogout: () => void;
}

export function MobileNavDrawer({
    id,
    categories,
    activeCategory,
    isAllCatalog,
    user,
    onNavigate,
    onLogout,
}: MobileNavDrawerProps) {
    return (
        <div id={id} className="border-t border-[#e3e3dc] bg-white px-4 py-4 lg:hidden">
            <ul className="space-y-1">
                <li>
                    <Link
                        to="/"
                        aria-current={isAllCatalog ? 'page' : undefined}
                        onClick={onNavigate}
                        className="block rounded-md px-3 py-2 text-sm font-medium text-[#121212] hover:bg-[#f4f4f0]"
                    >
                        Shop All
                    </Link>
                </li>
                {categories.map((category) => (
                    <li key={category.id}>
                        <Link
                            to={`/?category=${encodeURIComponent(category.slug)}`}
                            aria-current={activeCategory === category.slug ? 'page' : undefined}
                            onClick={onNavigate}
                            className="flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium text-[#121212] hover:bg-[#f4f4f0]"
                        >
                            <span>{category.name}</span>
                            {category.products_count !== undefined && (
                                <span className="tabular-nums text-xs text-[#595952]">
                                    {category.products_count}
                                </span>
                            )}
                        </Link>
                    </li>
                ))}
            </ul>

            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#e3e3dc] pt-4 text-sm">
                {user ? (
                    <>
                        <Link to="/orders" onClick={onNavigate} className="font-medium text-[#121212]">
                            Orders
                        </Link>
                        {user.role === 'admin' && (
                            <Link
                                to="/admin"
                                onClick={onNavigate}
                                className="font-semibold text-[#004c3f]"
                            >
                                Admin Console
                            </Link>
                        )}
                        <button
                            type="button"
                            onClick={onLogout}
                            className="ml-auto font-medium text-[#595952]"
                        >
                            Sign out ({user.name})
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" onClick={onNavigate} className="font-medium text-[#121212]">
                            Sign in
                        </Link>
                        <Link
                            to="/register"
                            onClick={onNavigate}
                            className="font-semibold text-[#004c3f]"
                        >
                            Create account
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
}
