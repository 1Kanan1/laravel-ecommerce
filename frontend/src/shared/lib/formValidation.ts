function isNativeValidatedField(
    target: EventTarget | null,
): target is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement {
    if (
        !(target instanceof HTMLInputElement) &&
        !(target instanceof HTMLSelectElement) &&
        !(target instanceof HTMLTextAreaElement)
    ) {
        return false;
    }

    return !target.form?.noValidate;
}

function spokenText(node: Element): string {
    const copy = node.cloneNode(true);
    if (!(copy instanceof Element)) {
        return '';
    }
    copy.querySelectorAll('[aria-hidden="true"]').forEach((el) => el.remove());
    copy.querySelectorAll('[role="img"][aria-label]').forEach((el) => {
        el.replaceWith(`${el.getAttribute('aria-label') ?? ''}: `);
    });
    return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
}

export function initFormAriaSync(): () => void {
    if (typeof document === 'undefined') {
        return () => {};
    }

    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.classList.add('visually-hidden');
    document.body.append(announcer);

    let announceTimer: ReturnType<typeof setTimeout> | undefined;
    let resetTimer: ReturnType<typeof setTimeout> | undefined;
    let announcedField: HTMLElement | undefined;

    const flagged = new WeakSet<HTMLElement>();
    const announced = new WeakSet<HTMLElement>();

    const announceError = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
        const message = el.validationMessage;
        if (!message) return;

        const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
        clearTimeout(announceTimer);
        announcer.textContent = '';
        announcedField = el;
        announceTimer = setTimeout(() => {
            announcer.textContent = label + message;
        }, 500);
    };

    const syncAria = (target: EventTarget | null, shouldAnnounce = false) => {
        if (!isNativeValidatedField(target)) return;
        const invalid = target.matches(':user-invalid');

        if (invalid) {
            if (shouldAnnounce && !announced.has(target)) {
                announceError(target);
                announced.add(target);
            }
            target.setAttribute('aria-invalid', 'true');
            flagged.add(target);
            return;
        }

        if (flagged.has(target) || target.getAttribute('aria-invalid') !== 'true') {
            target.setAttribute('aria-invalid', 'false');
            flagged.delete(target);
            announced.delete(target);
            if (announcedField === target) {
                clearTimeout(announceTimer);
                announcer.textContent = '';
            }
        }
    };

    document.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));

    const onBlur = (event: FocusEvent) => syncAria(event.target, true);
    const onInput = (event: Event) => {
        if (isNativeValidatedField(event.target) && event.target.hasAttribute('aria-invalid')) {
            syncAria(event.target);
        }
    };
    const onChange = (event: Event) => syncAria(event.target, true);
    const onInvalid = (event: Event) => {
        if (isNativeValidatedField(event.target)) {
            announced.add(event.target);
            syncAria(event.target);
        }
    };
    const onReset = (event: Event) => {
        const form = event.target;
        if (!(form instanceof HTMLFormElement) || form.noValidate) return;
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
            Array.from(form.elements).forEach((el) => syncAria(el));
        });
    };

    document.addEventListener('blur', onBlur, true);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange, true);
    document.addEventListener('invalid', onInvalid, true);
    document.addEventListener('reset', onReset, true);

    return () => {
        clearTimeout(announceTimer);
        clearTimeout(resetTimer);
        announcer.remove();
        document.removeEventListener('blur', onBlur, true);
        document.removeEventListener('input', onInput);
        document.removeEventListener('change', onChange, true);
        document.removeEventListener('invalid', onInvalid, true);
        document.removeEventListener('reset', onReset, true);
    };
}
