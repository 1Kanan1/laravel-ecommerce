import { motion } from 'motion/react';
import { PlusIcon } from '@/shared/ui/Icons';
import { buttonVariants } from '@/shared/ui/variants';
import type { AdminTab } from './AdminTabs';

interface AdminHeaderProps {
    tab: AdminTab;
    onCreate: () => void;
}

export function AdminHeader({ tab, onCreate }: AdminHeaderProps) {
    return (
        <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
                <p className="font-mono text-[11px] tracking-[0.06em] text-ink-muted uppercase">
                    Operations Console
                </p>
                <h1 className="mt-1 text-3xl font-normal tracking-[-0.03em] text-ink">
                    Store admin
                </h1>
                <p className="mt-1 text-sm text-ink-muted">
                    Manage catalog inventory, draft visibility, and storefront categories.
                </p>
            </div>

            <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={onCreate}
                className={buttonVariants({ variant: 'accent', size: 'sm' })}
            >
                <PlusIcon className="size-4" />
                {tab === 'products' ? 'Add product' : 'Add category'}
            </motion.button>
        </header>
    );
}
