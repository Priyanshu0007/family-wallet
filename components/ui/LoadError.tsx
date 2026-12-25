"use client";
import { useCardStore } from '../../store/cardStore';

/** Shown in place of cards that are stored but can't be opened. */
export default function LoadError() {
  const { loadError, loadCards } = useCardStore();
  if (!loadError) return null;
  return (
    <div className="warnbox mt-6" role="alert">
      <h2 className="t2 mb-1">Your cards can’t be opened</h2>
      <p>They’re still on this phone, but this PIN doesn’t unlock them. This can happen if a PIN change was interrupted. If trying again doesn’t help, erase everything in settings and restore a backup.</p>
      <button className="btn sm" onClick={loadCards}>Try again</button>
    </div>
  );
}
