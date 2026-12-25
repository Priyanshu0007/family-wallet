import type { Card, FamilyMember } from '../store/db';

/** Everyone in the family has one colour, used for their door and their figure. */
export const PEOPLE_COLORS = [
  { name: 'Blue', value: '#3a4fa6' },
  { name: 'Pink', value: '#ad3a68' },
  { name: 'Green', value: '#2b6f57' },
  { name: 'Yellow', value: '#dc9a2a' },
  { name: 'Orange', value: '#bc5530' },
  { name: 'Purple', value: '#6d5aa8' },
  { name: 'Teal', value: '#2f7480' },
  { name: 'Brown', value: '#7a5a3c' },
];

export interface Person {
  /** Normalised name. Cards point at people by holder name, so this is the join key. */
  key: string;
  name: string;
  /** "You" for yourself, otherwise the name. */
  label: string;
  /** "Your" or "Papa’s". */
  whose: string;
  color: string;
  /** Text colour that reads on top of `color`. */
  on: string;
  /** Figure height, 0 to 1. */
  height: number;
  isSelf: boolean;
  /** Missing when a card names someone who has not been added to the family. */
  member?: FamilyMember;
}

export const personKey = (name = '') => name.trim().toLowerCase().replace(/\s+/g, ' ');

const SELF = /^(self|me|you|myself)$/i;
const CHILD = /\b(son|daughter|child|kid|beta|beti|grandson|granddaughter|nephew|niece)\b/i;
const ELDER = /\b(grand(mother|father|ma|pa)|dadi|dada|nani|nana)\b/i;
const ADULT_HEIGHTS = [1, 0.93, 0.97, 0.9];

const luminance = (hex: string) => {
  const channel = (at: number) => {
    const v = parseInt(hex.slice(at, at + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
};

/** White or plum, whichever contrasts more. They break even at a luminance of 0.21. */
const textOn = (hex: string) => (luminance(hex) > 0.21 ? '#421238' : '#ffffff');

const toPerson = (name: string, relation: string, color: string, index: number, member?: FamilyMember): Person => {
  const isSelf = SELF.test(relation.trim());
  return {
    key: personKey(name),
    name,
    label: isSelf ? 'You' : name,
    whose: isSelf ? 'Your' : `${name}’s`,
    color,
    on: textOn(color),
    height: CHILD.test(relation) ? 0.6 : ELDER.test(relation) ? 0.85 : ADULT_HEIGHTS[index % ADULT_HEIGHTS.length],
    isSelf,
    member,
  };
};

/** You first, then family in the order they were added, then any other name found on a card. */
export function buildPeople(members: FamilyMember[], cards: Card[]): Person[] {
  const people = [...members]
    .sort((a, b) => Number(SELF.test(b.relation)) - Number(SELF.test(a.relation)) || a.addedAt - b.addedAt)
    .map((m, i) => toPerson(m.name, m.relation, m.color, i, m));

  for (const { holder } of cards) {
    const key = personKey(holder);
    if (key && !people.some(p => p.key === key)) {
      const i = people.length;
      people.push(toPerson(holder.trim(), '', PEOPLE_COLORS[i % PEOPLE_COLORS.length].value, i));
    }
  }
  return people;
}

export const cardsOf = (person: Person, cards: Card[]) => cards.filter(c => personKey(c.holder) === person.key);
