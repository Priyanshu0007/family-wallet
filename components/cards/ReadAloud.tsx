"use client";
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Card } from '../../store/db';
import { formatCardNumber } from '../../lib/cardUtils';
import { useModal } from '../../lib/useModal';
import Icon from '../ui/Icon';

/** The number in large digits, four at a time, for reading to someone on the phone. */
export default function ReadAloud({ card, onClose }: { card: Card; onClose: () => void }) {
  const page = useRef<HTMLElement>(null);
  const [line, setLine] = useState(0);
  const groups = formatCardNumber(card.number).split(' ');
  const isLast = line >= groups.length - 1;
  useModal(page, true, () => {}); // the sheet underneath already closes this on Escape

  return createPortal(
    <section ref={page} className="aloud outline-none" role="dialog" aria-modal="true" aria-label="Card number in large digits" tabIndex={-1}>
      <div className="sp">
        <h2 className="text-xl">{card.bank} {card.variant}</h2>
        <button className="ib -mr-2.5" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
      </div>
      <ol>
        {groups.map((g, i) => (
          <li key={i} className={i === line ? 'on' : undefined}><button onClick={() => setLine(i)}>{g}</button></li>
        ))}
      </ol>
      <button className="btn full" onClick={() => (isLast ? onClose() : setLine(line + 1))}>{isLast ? 'Done' : 'Next four'}</button>
    </section>,
    document.body,
  );
}
