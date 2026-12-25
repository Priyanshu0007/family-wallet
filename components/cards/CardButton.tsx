"use client";
import type { Card } from '../../store/db';
import { useUiStore } from '../../store/uiStore';
import { lastFour } from '../../lib/cardUtils';
import CardVisual from './CardVisual';

/** A card you can tap to open. */
export default function CardButton({ card }: { card: Card }) {
  const openSheet = useUiStore(s => s.openSheet);
  return (
    <button className="lift" onClick={() => openSheet('cardDetail', card.id)} aria-label={`${card.bank} ${card.variant}, ending ${lastFour(card.number)}`}>
      <CardVisual card={card} />
    </button>
  );
}
