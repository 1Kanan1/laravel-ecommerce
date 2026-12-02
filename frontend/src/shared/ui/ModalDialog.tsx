import {
    createContext,
    useContext,
    useEffect,
    useId,
    useMemo,
    useRef,
    type PointerEvent,
    type ReactNode,
} from 'react';
import { closeTopLayer } from '@/shared/lib/topLayer';
import { CloseIcon } from './Icons';

interface ModalDialogContextValue {
    titleId: string;
    onClose: () => void;
}

const ModalDialogContext = createContext<ModalDialogContextValue | null>(null);

function useModalDialogContext(): ModalDialogContextValue {
    const context = useContext(ModalDialogContext);
    if (!context) {
        throw new Error('ModalDialog subcomponents must be used inside ModalDialog');
    }
    return context;
}

interface ModalDialogProps {
    open: boolean;
    variant?: 'modal' | 'drawer' | 'command';
    ariaLabel?: string;
    lightDismiss?: boolean;
    onClose: () => void;
    children: ReactNode;
}

const DIALOG_VARIANT_CLASS: Record<NonNullable<ModalDialogProps['variant']>, string> = {
    modal: 'admin-modal',
    drawer: 'cart-drawer',
    command: 'command-dialog',
};

const SUPPORTS_NATIVE_CLOSED_BY =
    typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;

function ModalDialogRoot({
    open,
    variant = 'modal',
    ariaLabel,
    lightDismiss = false,
    onClose,
    children,
}: ModalDialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const pressedOutsideRef = useRef(false);
    const isOpenRef = useRef(open);
    const titleId = useId();

    isOpenRef.current = open;

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (open && !dialog.open) {
            dialog.removeAttribute('data-closing');
            dialog.showModal();
            const focusTarget = dialog.querySelector<HTMLElement>('[data-autofocus]');
            focusTarget?.focus();
        } else if (!open && dialog.open) {
            void closeTopLayer(dialog);
        }
    }, [open]);

    const contextValue = useMemo(() => ({ titleId, onClose }), [titleId, onClose]);

    function isOutside(event: PointerEvent<HTMLDialogElement>): boolean {
        const dialog = dialogRef.current;
        if (!dialog) return false;
        const rect = dialog.getBoundingClientRect();
        return (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
        );
    }

    const useLightDismissFallback = lightDismiss && !SUPPORTS_NATIVE_CLOSED_BY;

    return (
        <ModalDialogContext value={contextValue}>
            <dialog
                ref={dialogRef}
                className={DIALOG_VARIANT_CLASS[variant]}
                aria-label={ariaLabel}
                aria-labelledby={ariaLabel ? undefined : titleId}
                {...(lightDismiss ? ({ closedby: 'any' } as Record<string, string>) : {})}
                onCancel={(event) => {
                    if (event.cancelable) {
                        event.preventDefault();
                        onClose();
                    }
                }}
                onClose={(event) => {
                    event.currentTarget.returnValue = '';
                    if (isOpenRef.current) {
                        onClose();
                    }
                }}
                onPointerDown={
                    useLightDismissFallback
                        ? (event) => {
                              pressedOutsideRef.current = isOutside(event);
                          }
                        : undefined
                }
                onPointerUp={
                    useLightDismissFallback
                        ? (event) => {
                              if (pressedOutsideRef.current && isOutside(event)) {
                                  onClose();
                              }
                              pressedOutsideRef.current = false;
                          }
                        : undefined
                }
            >
                {children}
            </dialog>
        </ModalDialogContext>
    );
}

interface ModalDialogHeaderProps {
    title: ReactNode;
    closeLabel: string;
    autoFocusClose?: boolean;
}

function ModalDialogHeader({
    title,
    closeLabel,
    autoFocusClose = false,
}: ModalDialogHeaderProps) {
    const { titleId, onClose } = useModalDialogContext();

    return (
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
            <h1 id={titleId} className="text-base font-medium tracking-[-0.02em] text-ink">
                {title}
            </h1>
            <button
                type="button"
                aria-label={closeLabel}
                data-autofocus={autoFocusClose ? '' : undefined}
                onClick={onClose}
                className="inline-flex size-8 items-center justify-center rounded-md text-ink-muted hover:bg-oat/70 hover:text-ink"
            >
                <CloseIcon className="size-4" />
            </button>
        </div>
    );
}

function ModalDialogBody({
    children,
    className = '',
}: {
    children: ReactNode;
    className?: string;
}) {
    return <div className={`flex-1 overflow-y-auto px-5 py-4 ${className}`}>{children}</div>;
}

function ModalDialogFooter({
    children,
    className = '',
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={`border-t border-ink/10 px-5 py-4 ${className}`}>{children}</div>
    );
}

export const ModalDialog = Object.assign(ModalDialogRoot, {
    Header: ModalDialogHeader,
    Body: ModalDialogBody,
    Footer: ModalDialogFooter,
});
