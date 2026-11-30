import { MinusIcon, PlusIcon } from '../Icons';

interface QuantityStepperProps {
    value: number;
    min?: number;
    max: number;
    disabled?: boolean;
    size?: 'sm' | 'md';
    itemLabel?: string;
    onChange: (nextValue: number) => void;
}

export function QuantityStepper({
    value,
    min = 1,
    max,
    disabled = false,
    size = 'md',
    itemLabel,
    onChange,
}: QuantityStepperProps) {
    const buttonSize = size === 'sm' ? 'size-7' : 'size-9';
    const iconSize = size === 'sm' ? 'size-3.5' : 'size-4';
    const textSize = size === 'sm' ? 'min-w-8 text-xs' : 'min-w-10 text-sm';

    const decreaseLabel = itemLabel ? `Decrease quantity of ${itemLabel}` : 'Decrease quantity';
    const increaseLabel = itemLabel ? `Increase quantity of ${itemLabel}` : 'Increase quantity';

    return (
        <div className="inline-flex items-center rounded-md border border-[#e3e3dc]">
            <button
                type="button"
                disabled={disabled || value <= min}
                aria-label={decreaseLabel}
                onClick={() => onChange(value - 1)}
                className={`inline-flex ${buttonSize} items-center justify-center text-[#121212] hover:bg-[#f4f4f0] disabled:opacity-40`}
            >
                <MinusIcon className={iconSize} />
            </button>
            <span className={`${textSize} text-center tabular-nums font-semibold`}>{value}</span>
            <button
                type="button"
                disabled={disabled || value >= max}
                aria-label={increaseLabel}
                onClick={() => onChange(value + 1)}
                className={`inline-flex ${buttonSize} items-center justify-center text-[#121212] hover:bg-[#f4f4f0] disabled:opacity-40`}
            >
                <PlusIcon className={iconSize} />
            </button>
        </div>
    );
}
