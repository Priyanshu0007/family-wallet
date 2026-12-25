"use client";
import { useState } from 'react';
import type { Card } from '../../store/db';
import { useCardStore } from '../../store/cardStore';
import { useUiStore } from '../../store/uiStore';
import { daysUntil, unpaidBills } from '../../lib/bills';
import { expiryDate, getCardUtilization, getExpiryStatus } from '../../lib/cardUtils';
import { rupees, shortRupees } from '../../lib/format';
import { cardsOf } from '../../lib/people';
import { usePeople } from '../../lib/usePeople';
import Header from '../layout/Header';
import Figure from '../ui/Figure';
import Icon from '../ui/Icon';
import LoadError from '../ui/LoadError';

const pointsWorth = (c: Card) => (c.rewardPoints ?? 0) * (c.pointValue ?? 0.25);
const usedShare = (c: Card) => getCardUtilization(c.usedCredit, c.limit);
const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);

function countBy(cards: Card[], of: (c: Card) => string) {
  const counts = new Map<string, number>();
  for (const c of cards) counts.set(of(c), (counts.get(of(c)) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]);
}

export default function MoneyScreen() {
  const cards = useCardStore(s => s.cards);
  const { openSheet, openPerson } = useUiStore();
  const { people, personFor } = usePeople();
  const [showAllLimits, setShowAllLimits] = useState(false);

  const bills = unpaidBills(cards);
  const total = sum(bills.map(b => b.amount ?? 0));
  const byPerson = people
    .map(person => ({ person, amount: sum(bills.filter(b => personFor(b.card.holder) === person).map(b => b.amount ?? 0)) }))
    .filter(x => x.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const limited = cards.filter(c => c.type === 'Credit' && c.limit).sort((a, b) => usedShare(b) - usedShare(a));
  const [fullest] = limited;
  const earning = cards.filter(c => pointsWorth(c) > 0).sort((a, b) => pointsWorth(b) - pointsWorth(a));
  const ending = cards
    .filter(c => daysUntil(expiryDate(c.expiry)) <= 365)
    .sort((a, b) => expiryDate(a.expiry).getTime() - expiryDate(b.expiry).getTime());

  const row = (card: Card, value: string, warn = false) => (
    <button key={card.id} className="key" onClick={() => openSheet('cardDetail', card.id)}>
      <Figure color={personFor(card.holder)?.color} />
      <span>{card.bank} {card.variant}</span>
      <b className={warn ? 'num text-warn' : 'num'}>{value}</b>
    </button>
  );

  return (
    <div className="scr">
      <Header />
      <LoadError />
      <div className="split2 money max-md:space-y-10 [&>section]:mt-0">
        <section>
          <h1 className="t1 num">{total ? `${rupees(total)} to pay` : bills.length ? 'No amounts added yet' : 'No bills to pay'}</h1>
          {total > 0 ? (
            <>
              <div className="bar split" role="img" aria-label={byPerson.map(x => `${x.person.label} ${rupees(x.amount)}`).join(', ')}>
                {byPerson.map(x => <i key={x.person.key} className="who" style={{ width: `${(x.amount / total) * 100}%`, '--c': x.person.color } as React.CSSProperties} />)}
              </div>
              {byPerson.map(x => (
                <button key={x.person.key} className="key" onClick={() => openPerson(x.person.key)}>
                  <Figure color={x.person.color} /><span>{x.person.label}</span><b className="num">{rupees(x.amount)}</b>
                </button>
              ))}
            </>
          ) : (
            <p className="dim mt-2 text-[17px]">Add the bill day and the amount used when you edit a credit card, and it shows up here.</p>
          )}
        </section>

        {limited.length > 0 && (
          <section>
            <h2 className="t2 md:pr-14">
              {usedShare(fullest) >= 75
                ? `${personFor(fullest.holder)?.whose} ${fullest.bank} ${fullest.variant} is nearly full`
                : 'No card is close to its limit'}
            </h2>
            <div className="mt-1.5">
              {(showAllLimits ? limited : limited.slice(0, 3)).map(c => (
                <button key={c.id} className="meter" onClick={() => openSheet('cardDetail', c.id)}>
                  <span className="cap"><b>{c.bank} {c.variant}</b><span className="num">{usedShare(c)}% of {shortRupees(c.limit ?? 0)}</span></span>
                  <span className={usedShare(c) >= 75 ? 'bar hot' : 'bar'}><i style={{ width: `${usedShare(c)}%` }} /></span>
                </button>
              ))}
            </div>
            {!showAllLimits && limited.length > 3 && <button className="link" onClick={() => setShowAllLimits(true)}>Show all {limited.length}</button>}
          </section>
        )}

        {earning.length > 0 && (
          <section>
            <h2 className="t2">Points worth about {rupees(sum(earning.map(pointsWorth)))}</h2>
            <div className="mt-1.5">{earning.map(c => row(c, rupees(pointsWorth(c))))}</div>
          </section>
        )}

        {ending.length > 0 && (
          <section>
            <h2 className="t2">Running out within a year</h2>
            <div className="mt-1.5">
              {ending.map(c => {
                const status = getExpiryStatus(c.expiry);
                return row(c, status === 'expired' ? 'Expired' : c.expiry, status !== 'ok');
              })}
            </div>
          </section>
        )}

        {cards.length > 0 && (
          <section>
            <details className="det">
              <summary>Card counts<Icon name="right" small /></summary>
              <Counts title="By person" rows={people.map(p => [p.label, cardsOf(p, cards).length])} />
              <Counts title="By type" rows={countBy(cards, c => c.type)} />
              <Counts title="By bank" rows={countBy(cards, c => c.bank)} />
              <Counts title="By network" rows={countBy(cards, c => c.network)} />
            </details>
          </section>
        )}
      </div>
    </div>
  );
}

function Counts({ title, rows }: { title: string; rows: [string, number][] }) {
  return (
    <div className="mb-4">
      <h3 className="dim text-[15px]">{title}</h3>
      {rows.map(([name, n]) => <div key={name} className="key min-h-9!"><span>{name}</span><b className="num">{n}</b></div>)}
    </div>
  );
}
