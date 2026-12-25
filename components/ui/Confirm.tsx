"use client";
import { useEffect, useRef } from 'react';

interface ConfirmProps {
  message: string;
  action: string;
  cancel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Takes the place of the row that asked for it. */
export default function Confirm({ message, action, cancel = 'Keep it', onConfirm, onCancel }: ConfirmProps) {
  const box = useRef<HTMLDivElement>(null);
  const keep = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    keep.current?.focus({ preventScroll: true });
    box.current?.scrollIntoView({ block: 'nearest' });
  }, []);
  return (
    <div className="warnbox" ref={box} role="group" aria-label={action}>
      <p>{message}</p>
      <div className="duo">
        <button type="button" className="btn sm warn" onClick={onConfirm}>{action}</button>
        <button type="button" className="btn sm alt" ref={keep} onClick={onCancel}>{cancel}</button>
      </div>
    </div>
  );
}
