"use client";
import { useEffect, useEffectEvent, type RefObject } from 'react';

/**
 * While `active`: focus moves into `ref`, the app behind can't be reached, and Escape calls `onClose`.
 * Afterwards focus goes back to where it was.
 */
export function useModal(ref: RefObject<HTMLElement | null>, active: boolean, onClose: () => void) {
  const close = useEffectEvent(onClose);
  useEffect(() => {
    if (!active) return;
    const shell = document.getElementById('shell');
    const wasInert = shell?.inert ?? false; // true when opened on top of another modal
    const before = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    if (shell) shell.inert = true;
    ref.current?.focus({ preventScroll: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (shell) shell.inert = wasInert;
      before?.focus({ preventScroll: true });
    };
  }, [active, ref]);
}
