import { tv, type VariantProps } from 'tailwind-variants';

export const buttonVariants = tv({
    base: 'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45',
    variants: {
        variant: {
            primary: 'bg-ink text-paper not-disabled:hover:bg-ink-hover',
            accent: 'bg-accent text-white not-disabled:hover:bg-accent-hover disabled:bg-oat disabled:text-ink-subtle disabled:opacity-100',
            outline:
                'border border-ink/15 bg-white text-ink not-disabled:hover:border-ink/35 not-disabled:hover:bg-paper-alt',
            subtle: 'border border-ink/16 bg-paper text-ink not-disabled:hover:border-ink not-disabled:hover:bg-ink not-disabled:hover:text-paper disabled:border-ink/10 disabled:bg-paper-alt disabled:text-ink-subtle disabled:opacity-100',
        },
        size: {
            xs: 'px-3.5 py-2 text-xs',
            sm: 'px-4 py-2 text-sm',
            md: 'px-5 py-2.5 text-sm',
            lg: 'px-5 py-3 text-sm',
        },
        fullWidth: {
            true: 'w-full',
        },
    },
    defaultVariants: {
        variant: 'primary',
        size: 'md',
    },
});

export const inputVariants = tv({
    base: 'w-full rounded-lg border border-ink/15 bg-white text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none',
    variants: {
        size: {
            sm: 'px-3 py-2',
            md: 'px-3.5 py-2.5',
        },
        mono: {
            true: 'font-mono tabular-nums',
        },
    },
    defaultVariants: {
        size: 'md',
    },
});

export const badgeVariants = tv({
    base: 'inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium',
    variants: {
        tone: {
            moss: 'bg-moss-soft text-moss',
            danger: 'bg-danger-soft text-danger',
            neutral: 'bg-paper-alt text-ink-muted',
            dark: 'bg-ink text-paper',
        },
        tabular: {
            true: 'tabular-nums',
        },
        capitalize: {
            true: 'capitalize',
        },
    },
    defaultVariants: {
        tone: 'neutral',
    },
});

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
export type InputVariantProps = VariantProps<typeof inputVariants>;
export type BadgeVariantProps = VariantProps<typeof badgeVariants>;
