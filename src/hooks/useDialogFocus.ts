import { useEffect, useRef } from 'react';

interface DialogEntry {
  el: HTMLElement;
  previousFocus: HTMLElement | null;
}

const dialogStack: DialogEntry[] = [];

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((el) => {
    if (el.getAttribute('aria-hidden') === 'true') return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    return el.getClientRects().length > 0;
  });
}

function isTopDialog(el: HTMLElement): boolean {
  return dialogStack.length > 0 && dialogStack[dialogStack.length - 1].el === el;
}

/**
 * Traps Tab/Shift+Tab focus inside the topmost open dialog and restores focus
 * to the previously focused trigger element when closed. Safe for nested modals.
 */
export function useDialogFocus<T extends HTMLElement = HTMLDivElement>(isOpen: boolean) {
  const containerRef = useRef<T | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const el = containerRef.current;
    if (!el) return;

    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const entry: DialogEntry = { el, previousFocus };
    dialogStack.push(entry);

    // Move focus inside the newly opened dialog unless a child already holds it
    const focusTimer = window.setTimeout(() => {
      if (!isTopDialog(el)) return;
      if (el.contains(document.activeElement)) return;
      const autoFocusTarget = el.querySelector<HTMLElement>('[data-autofocus]');
      if (autoFocusTarget) {
        autoFocusTarget.focus({ preventScroll: true });
        return;
      }
      const focusables = getFocusableElements(el);
      if (focusables.length > 0) {
        focusables[0].focus({ preventScroll: true });
      } else {
        el.focus({ preventScroll: true });
      }
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !isTopDialog(el)) return;

      const focusables = getFocusableElements(el);
      if (focusables.length === 0) {
        e.preventDefault();
        el.focus({ preventScroll: true });
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (!active || active === first || !el.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !el.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown, true);

      const idx = dialogStack.indexOf(entry);
      if (idx >= 0) {
        dialogStack.splice(idx, 1);
      }

      const restoreTarget = entry.previousFocus;
      if (restoreTarget && restoreTarget.isConnected) {
        window.setTimeout(() => {
          // Only restore if nothing else already took focus inside a newer dialog
          if (dialogStack.length > 0) {
            const top = dialogStack[dialogStack.length - 1].el;
            if (top.contains(restoreTarget)) {
              restoreTarget.focus({ preventScroll: true });
            } else if (!top.contains(document.activeElement)) {
              const fallback = getFocusableElements(top)[0] ?? top;
              fallback.focus({ preventScroll: true });
            }
          } else {
            restoreTarget.focus({ preventScroll: true });
          }
        }, 0);
      }
    };
  }, [isOpen]);

  return containerRef;
}
