"use client";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { Card } from '../../store/db';
import { useCardStore } from '../../store/cardStore';
import { useUiStore } from '../../store/uiStore';
import { billOf, onDay } from '../../lib/bills';
import { getExpiryStatus } from '../../lib/cardUtils';
import { doorShape, FULL_SHAPE } from '../../lib/door';
import { capitalise, plural, rupees } from '../../lib/format';
import { cardsOf } from '../../lib/people';
import { usePeople } from '../../lib/usePeople';
import { usePayBill } from '../bills/usePayBill';
import CardButton from '../cards/CardButton';
import Figure from '../ui/Figure';
import Icon from '../ui/Icon';

const EASE = 'cubic-bezier(.77, 0, .175, 1)';

function Caption({ card }: { card: Card }) {
  const payBill = usePayBill();
  const bill = billOf(card);
  const status = getExpiryStatus(card.expiry);
  if (status === 'expired') return <div className="p-cap text-warn">Expired {card.expiry}</div>;
  if (bill?.paid) return <div className="p-cap dim">Paid this month</div>;
  if (bill) {
    return (
      <div className="p-cap">
        <span className="num">{capitalise(`${bill.amount === null ? 'bill' : rupees(bill.amount)} due ${onDay(bill.due)}`)}</span>
        <button className="link" onClick={() => payBill(bill)}>Mark paid</button>
      </div>
    );
  }
  return (
    <div className="p-cap dim">
      {status === 'expiring' ? `Runs out ${card.expiry}` : card.type === 'Debit' ? 'Debit card' : 'Nothing to pay'}
    </div>
  );
}

export default function PersonScreen({ personKey, from }: { personKey: string; from?: string }) {
  const cards = useCardStore(s => s.cards);
  const { closePerson, openAddCard } = useUiStore();
  const { people } = usePeople();
  const reducedMotion = useReducedMotion();
  const page = useRef<HTMLElement>(null);
  const person = people.find(p => p.key === personKey);

  useLayoutEffect(() => {
    if (!from) return;
    page.current?.animate(
      [{ clipPath: from, opacity: 0 }, { clipPath: from, opacity: 1, offset: 0.18 }, { clipPath: FULL_SHAPE, opacity: 1 }],
      { duration: 500, easing: EASE },
    );
  }, [from]);

  const leave = () => {
    const door = document.querySelector<HTMLElement>(`[data-door="${CSS.escape(personKey)}"]`);
    const to = door && !reducedMotion && doorShape(door);
    if (!to || !page.current) return closePerson();
    page.current.animate(
      [{ clipPath: FULL_SHAPE, opacity: 1 }, { clipPath: to, opacity: 1, offset: 0.85 }, { clipPath: to, opacity: 0 }],
      { duration: 400, easing: EASE, fill: 'forwards' },
    ).onfinish = closePerson;
  };

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    // An open sheet handles Escape first, and makes the app behind it inert
    if (e.key === 'Escape' && !document.getElementById('shell')?.inert) leave();
  });
  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKey(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  if (!person) return null;
  const own = cardsOf(person, cards);

  return (
    <section className="person" ref={page} aria-label={person.name}>
      <div className="p-top" style={{ '--c': person.color, '--on': person.on } as CSSProperties}>
        <button className="ib" onClick={leave} aria-label="Back"><Icon name="back" /></button>
        <div className="p-id">
          <div>
            <h1 className="t1">{person.label}</h1>
            <p>{plural(own.length, 'card')}</p>
          </div>
          <Figure height={104 * (0.35 + 0.65 * person.height)} />
        </div>
      </div>
      <div className="p-body">
        <div className="p-list">
          {own.map(c => <div key={c.id} className="p-card"><CardButton card={c} /><Caption card={c} /></div>)}
        </div>
        {!own.length && <p className="dim text-[17px]">No cards yet.</p>}
        <button className="btn alt" onClick={() => openAddCard(person.name)}><Icon name="plus" small />Add a card</button>
      </div>
    </section>
  );
}
