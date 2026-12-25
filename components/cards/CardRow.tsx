"use client";
import type { Card } from '../../store/db';
import { useUiStore } from '../../store/uiStore';
import { getExpiryStatus, lastFour } from '../../lib/cardUtils';
import { usePeople } from '../../lib/usePeople';
import Icon from '../ui/Icon';
import CardVisual from './CardVisual';
import { useCopy } from './useCopy';

export default function CardRow({ card }: { card: Card }) {
  const openSheet = useUiStore(s => s.openSheet);
  const { personFor } = usePeople();
  const copy = useCopy();
  const open = () => openSheet('cardDetail', card.id);
  const status = getExpiryStatus(card.expiry);
  return (
    <li className="row">
      <button className="thumb press" onClick={open} tabIndex={-1} aria-hidden="true"><CardVisual card={card} mini /></button>
      <button className="tx" onClick={open}>
        <b>{card.bank} {card.variant}</b>
        <span className="num">
          {personFor(card.holder)?.label}, {status === 'ok' ? `ending ${lastFour(card.number)}` : status === 'expired' ? `expired ${card.expiry}` : `runs out ${card.expiry}`}
        </span>
      </button>
      <button className="ib -mr-2.5" onClick={() => copy(card.number.replace(/\s/g, ''), 'Number')} aria-label={`Copy number of ${card.bank} ${card.variant}`}>
        <Icon name="copy" small />
      </button>
    </li>
  );
}
