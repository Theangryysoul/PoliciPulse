"use client";

import { useEffect, useRef, type ReactNode } from "react";

let openDialogs = 0;
let originalOverflow = "";
const dialogTriggers = new WeakMap<HTMLDialogElement, HTMLElement>();
/** Stack of open dialogs so only the top-most one owns the focus trap. */
const openStack: HTMLDialogElement[] = [];
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), summary, [contenteditable="true"]';

function focusableItems(dialog: HTMLDialogElement) {
  return Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (element) => element.getClientRects().length > 0 && element.getAttribute("aria-hidden") !== "true",
  );
}

type Props = {
  children: ReactNode;
  className: string;
  label?: string;
  labelledBy?: string;
  variant?: "modal" | "drawer" | "navigation";
  dismissible?: boolean;
  onCloseAction: () => void;
};

/** Native modal dialogs isolate focus and background content, including nested dialogs. */
export default function Dialog({ children, className, label, labelledBy, variant = "modal", dismissible = true, onCloseAction }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    let trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    // Strict Mode remounts find the focus parked inside the dialog itself (the
    // previous showModal() pass focused the tabindex="-1" panel). That is not an
    // opener to restore focus to, and treating it as one makes the restore walk
    // cycle back into this dialog forever.
    if (trigger && (trigger === dialog || dialog.contains(trigger))) trigger = null;
    if (trigger) dialogTriggers.set(dialog, trigger);
    dialog.showModal();
    openStack.push(dialog);
    if (openDialogs++ === 0) {
      originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }

    // Chrome does not wrap Tab inside a native modal dialog: focus escapes to
    // <body> after the last control. Trap it explicitly.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = focusableItems(dialog);
      if (!items.length) {
        event.preventDefault();
        dialog.querySelector<HTMLElement>("[tabindex]")?.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };
    const onFocusIn = (event: FocusEvent) => {
      if (openStack[openStack.length - 1] !== dialog) return;
      const target = event.target;
      if (target instanceof Node && dialog.contains(target)) return;
      const items = focusableItems(dialog);
      (items[0] ?? dialog.querySelector<HTMLElement>("[tabindex]"))?.focus();
    };
    dialog.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);

    return () => {
      dialog.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      dialog.close();
      const index = openStack.indexOf(dialog);
      if (index >= 0) openStack.splice(index, 1);
      if (--openDialogs === 0) document.body.style.overflow = originalOverflow;
      let restore = trigger;
      // The originating policy drawer can disappear while its edit dialog remains.
      // Walk back to a connected opener instead of focusing a removed subtree.
      // Cap the walk and never step into the dialog being closed: a self- or
      // mutually-referencing trigger chain must not wedge the browser.
      let walk = 0;
      while (restore && walk++ < 20) {
        if (!restore.isConnected) break;
        const parentDialog = restore.closest("dialog");
        if (!parentDialog || parentDialog.open) break;
        if (parentDialog === dialog) {
          restore = dialogTriggers.get(dialog) ?? null;
          continue;
        }
        restore = dialogTriggers.get(parentDialog) ?? null;
      }
      if (restore?.isConnected && !dialog.contains(restore)) restore.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={`app-dialog app-dialog--${variant}`}
      aria-label={label}
      aria-labelledby={labelledBy}
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (dismissible) onCloseAction();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && dismissible) onCloseAction();
      }}
    >
      <div className={className} tabIndex={-1}>{children}</div>
    </dialog>
  );
}