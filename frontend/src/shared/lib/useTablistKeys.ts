import { useRef, type KeyboardEvent } from 'react';

export function useTablistKeys<T>(items: readonly T[], onSelect: (item: T, index: number) => void) {
    const refs = useRef<Array<HTMLButtonElement | null>>([]);

    function setTabRef(index: number) {
        return (el: HTMLButtonElement | null) => {
            refs.current[index] = el;
        };
    }

    function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
        if (items.length < 2) return;
        const nextIndex =
            event.key === 'ArrowRight'
                ? (index + 1) % items.length
                : event.key === 'ArrowLeft'
                  ? (index - 1 + items.length) % items.length
                  : event.key === 'Home'
                    ? 0
                    : event.key === 'End'
                      ? items.length - 1
                      : -1;
        if (nextIndex < 0) return;

        event.preventDefault();
        onSelect(items[nextIndex], nextIndex);
        refs.current[nextIndex]?.focus();
    }

    return { setTabRef, onKeyDown };
}
