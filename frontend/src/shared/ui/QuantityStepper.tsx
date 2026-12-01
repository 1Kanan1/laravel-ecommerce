import { tv } from 'tailwind-variants';
import { MinusIcon, PlusIcon } from './Icons';

const stepper = tv({
    slots: {
        root: 'inline-flex items-center rounded-full border border-ink/15 bg-white',
        button: 'inline-flex items-center justify-center text-ink hover:bg-paper-alt disabled:opacity-40',
        value: 'text-center font-mono tabular-nums font-medium text-ink',
        icon: '',
    },
    variants: {
        size: {
            sm: { button: 'size-7', value: 'w-7 text-xs', icon: 'size-3' },
            md: { button: 'size-9', value: 'w-10 text-sm', icon: 'size-3.5' },
        },
    },
    defaultVariants: {
        size: 'md',
    },
});

interface QuantityStepperProps {
    value: number;
    min: number;
    max: number;
    disabled?: boolean;
    size?: 'sm' | 'md';
    itemLabel?: string;
    onChange: (next: number) => void;
}

export function QuantityStepper({
    value,
    min,
    max,
    disabled = false,
    size = 'md',
    itemLabel,
    onChange,
}: QuantityStepperProps) {
    const styles = stepper({ size });

    return (
        <div className={styles.root()}>
            <button
                type="button"
                disabled={disabled || value <= min}
                aria-label={itemLabel ? `Decrease quantity of ${itemLabel}` : 'Decrease quantity'}
                onClick={() => onChange(value - 1)}
                className={styles.button({ class: 'rounded-l-full' })}
            >
                <MinusIcon className={styles.icon()} />
            </button>
            <span className={styles.value()}>{value}</span>
            <button
                type="button"
                disabled={disabled || value >= max}
                aria-label={itemLabel ? `Increase quantity of ${itemLabel}` : 'Increase quantity'}
                onClick={() => onChange(value + 1)}
                className={styles.button({ class: 'rounded-r-full' })}
            >
                <PlusIcon className={styles.icon()} />
            </button>
        </div>
    );
}
