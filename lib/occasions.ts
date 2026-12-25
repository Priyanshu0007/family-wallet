import type { Card } from '../store/db';
import { getCardUtilization, getExpiryStatus } from './cardUtils';

export interface Occasion {
  id: string;
  label: string;
  amount: number;
  match: RegExp;
}

export const OCCASIONS: Occasion[] = [
  { id: 'grocery', label: 'Groceries', amount: 3000, match: /grocer|supermarket|big ?basket|blinkit|zepto|instamart|d-?mart/i },
  { id: 'petrol', label: 'Petrol', amount: 2500, match: /petrol|fuel|diesel|bpcl|hpcl|iocl|indian ?oil/i },
  { id: 'eat', label: 'Eating out', amount: 1800, match: /dining|restaurant|food|swiggy|zomato|eating/i },
  { id: 'fly', label: 'Travel', amount: 12000, match: /flight|travel|airline|hotel|air ?miles|makemytrip|irctc/i },
  { id: 'online', label: 'Online', amount: 2200, match: /online|amazon|flipkart|myntra|e-?commerce|shopping/i },
  { id: 'bills', label: 'Bills', amount: 2400, match: /\bbills?\b|utilit|electricity|recharge|insurance|\brent\b/i },
];

const EVERYTHING = /\b(all|every|other)\b.*\b(spends?|spending|purchases?|transactions?)\b|everything|everywhere/i;

export interface Match {
  card: Card;
  /** The benefit exactly as the user saved it. */
  benefit: string;
  /** Percent back, when the benefit states one. */
  rate: number | null;
  /** At or past 75% of its limit. */
  nearlyFull: boolean;
}

const rateIn = (text: string) => {
  const m = text.match(/(\d+(?:\.\d+)?)\s*%/);
  return m ? parseFloat(m[1]) : null;
};

/**
 * Ranks cards using only the benefits saved on them, so it works offline and never invents a rate.
 * A nearly full card drops a few places: it may be declined.
 */
export function rankCards(cards: Card[], occasion: Occasion): Match[] {
  const score = (m: Match) => (m.rate ?? 0.1) - (m.nearlyFull ? 3 : 0);
  return cards
    .filter(c => getExpiryStatus(c.expiry) !== 'expired')
    .flatMap(card => {
      const best = (card.benefits ?? [])
        .filter(b => occasion.match.test(b) || EVERYTHING.test(b))
        .map(benefit => ({ benefit, rate: rateIn(benefit) }))
        .sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0))[0];
      return best ? [{ card, ...best, nearlyFull: getCardUtilization(card.usedCredit, card.limit) >= 75 }] : [];
    })
    .sort((a, b) => score(b) - score(a));
}
