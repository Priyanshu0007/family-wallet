"use client";
import { useMemo } from 'react';
import { useCardStore } from '../store/cardStore';
import { useFamilyStore } from '../store/familyStore';
import { buildPeople, personKey } from './people';

export function usePeople() {
  const cards = useCardStore(s => s.cards);
  const members = useFamilyStore(s => s.members);
  return useMemo(() => {
    const people = buildPeople(members, cards);
    const byKey = new Map(people.map(p => [p.key, p]));
    return { people, personFor: (holder: string) => byKey.get(personKey(holder)) };
  }, [members, cards]);
}
