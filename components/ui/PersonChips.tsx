"use client";
import type { Person } from '../../lib/people';
import Figure from './Figure';

interface PersonChipsProps {
  people: Person[];
  selected: string;
  onSelect: (key: string) => void;
  label: string;
  /** Extra choices before and after the people. */
  before?: { key: string; label: string };
  after?: { key: string; label: string };
}

export default function PersonChips({ people, selected, onSelect, label, before, after }: PersonChipsProps) {
  const chip = (key: string, text: string, color?: string) => (
    <button key={key} type="button" className="chip" aria-pressed={selected === key} onClick={() => onSelect(key)}>
      {color && <Figure color={color} />}
      {text}
    </button>
  );
  return (
    <div className="chips" role="group" aria-label={label}>
      {before && chip(before.key, before.label)}
      {people.map(p => chip(p.key, p.label, p.color))}
      {after && chip(after.key, after.label)}
    </div>
  );
}
