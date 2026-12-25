import type { Card } from '../store/db';

export interface Bill {
  card: Card;
  due: Date;
  /** Null when the card has a bill day but no amount has been entered. */
  amount: number | null;
  paid: boolean;
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Identifies one month's bill, so marking it paid does not carry over to the next. */
export const billKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const daysUntil = (d: Date, now = new Date()) =>
  Math.round((startOfDay(d).getTime() - startOfDay(now).getTime()) / 86_400_000);

/** The next time this day of the month comes round. The 31st falls on the last day of shorter months. */
export function nextDue(day: number, now = new Date()): Date {
  const inMonth = (month: number) => {
    const last = new Date(now.getFullYear(), month + 1, 0).getDate();
    return new Date(now.getFullYear(), month, Math.min(day, last));
  };
  const thisMonth = inMonth(now.getMonth());
  return thisMonth < startOfDay(now) ? inMonth(now.getMonth() + 1) : thisMonth;
}

export function billOf(card: Card, now = new Date()): Bill | null {
  const day = card.dueDateDay;
  if (card.type !== 'Credit' || !day || day < 1 || day > 31 || card.usedCredit === 0) return null;
  const due = nextDue(day, now);
  return { card, due, amount: card.usedCredit ?? null, paid: card.paidBill === billKey(due) };
}

export const unpaidBills = (cards: Card[], now = new Date()) =>
  cards
    .map(c => billOf(c, now))
    .filter((b): b is Bill => !!b && !b.paid)
    .sort((a, b) => a.due.getTime() - b.due.getTime());

/** "today", "tomorrow", "Monday" or "3 January". */
export function dayName(d: Date, now = new Date()): string {
  const n = daysUntil(d, now);
  if (n === 0) return 'today';
  if (n === 1) return 'tomorrow';
  if (n > 0 && n < 7) return d.toLocaleDateString('en-GB', { weekday: 'long' });
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
}

/** For the middle of a sentence: "due today", "due on Monday". */
export const onDay = (d: Date, now = new Date()) => {
  const name = dayName(d, now);
  return name === 'today' || name === 'tomorrow' ? name : `on ${name}`;
};
