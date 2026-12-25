"use client";
import { useState } from 'react';
import type { Card } from '../../store/db';
import { useCardStore, type CardFilter, type CardSort } from '../../store/cardStore';
import { useUiStore } from '../../store/uiStore';
import { expiryDate, getExpiryStatus, lastFour } from '../../lib/cardUtils';
import { plural } from '../../lib/format';
import { personKey } from '../../lib/people';
import { usePeople } from '../../lib/usePeople';
import CardRow from '../cards/CardRow';
import Header from '../layout/Header';
import Icon from '../ui/Icon';
import LoadError from '../ui/LoadError';
import PersonChips from '../ui/PersonChips';

const FILTERS: { id: CardFilter; label: string }[] = [
  { id: 'all', label: 'All cards' },
  { id: 'Credit', label: 'Credit only' },
  { id: 'Debit', label: 'Debit only' },
  { id: 'expiring', label: 'Running out' },
  { id: 'expired', label: 'Expired' },
];
const SORTS: { id: CardSort; label: string }[] = [
  { id: 'person', label: 'By person' },
  { id: 'bank', label: 'By bank' },
  { id: 'expiry', label: 'Runs out first' },
  { id: 'expiry-last', label: 'Runs out last' },
  { id: 'newest', label: 'Newest first' },
  { id: 'oldest', label: 'Oldest first' },
];

const expiresAt = (c: Card) => expiryDate(c.expiry).getTime();

export default function CardsScreen() {
  const { cards, isLoading, loadError, searchQuery, holderFilter, filter, sortBy, setSearchQuery, setHolderFilter, setFilter, setSortBy } = useCardStore();
  const openAddCard = useUiStore(s => s.openAddCard);
  const { people } = usePeople();
  const [showOptions, setShowOptions] = useState(filter !== 'all' || sortBy !== 'person');

  // Every word has to match something, so "mummy axis" finds Mummy's Axis card
  const words = searchQuery.toLowerCase().split(/\s+/).filter(Boolean);
  const order = new Map(people.map((p, i) => [p.key, i]));
  const labels = new Map(people.map(p => [p.key, p.label]));
  const compare: Record<CardSort, (a: Card, b: Card) => number> = {
    person: (a, b) => (order.get(personKey(a.holder)) ?? 0) - (order.get(personKey(b.holder)) ?? 0),
    bank: (a, b) => a.bank.localeCompare(b.bank),
    expiry: (a, b) => expiresAt(a) - expiresAt(b),
    'expiry-last': (a, b) => expiresAt(b) - expiresAt(a),
    newest: (a, b) => b.addedAt - a.addedAt,
    oldest: (a, b) => a.addedAt - b.addedAt,
  };
  const found = cards
    .filter(c => holderFilter === 'all' || personKey(c.holder) === holderFilter)
    .filter(c => filter === 'all' || c.type === filter || getExpiryStatus(c.expiry) === filter)
    .filter(c => {
      const text = [c.bank, c.variant, c.type, c.network, c.holder, labels.get(personKey(c.holder)), lastFour(c.number)].join(' ').toLowerCase();
      return words.every(w => text.includes(w));
    })
    // Expired cards always go last
    .sort((a, b) =>
      Number(getExpiryStatus(a.expiry) === 'expired') - Number(getExpiryStatus(b.expiry) === 'expired') || compare[sortBy](a, b));

  const showAll = () => {
    setSearchQuery('');
    setHolderFilter('all');
    setFilter('all');
  };

  return (
    <div className="scr">
      <Header />
      <div className="sec-h">
        <h1 className="t1">Cards</h1>
        <button className="link lg:mr-14" onClick={() => openAddCard()}><Icon name="plus" small />Add</button>
      </div>
      <LoadError />
      {!cards.length && !isLoading && !loadError && (
        <div className="none">
          <h2 className="t2">No cards yet</h2>
          <p>Add one by typing it in or taking a photo of it.</p>
          <button className="btn" onClick={() => openAddCard()}><Icon name="plus" small />Add your first card</button>
        </div>
      )}
      {cards.length > 0 && (
        <div className="narrow">
          <label className="search">
            <Icon name="search" small />
            <input
              type="search"
              autoComplete="off"
              placeholder="Name, bank or last four digits"
              aria-label="Find a card"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </label>
          <PersonChips people={people} selected={holderFilter} onSelect={setHolderFilter} label="Whose cards" before={{ key: 'all', label: 'Everyone' }} />
          <div className="sec-h mt-3.5 min-h-11 gap-2">
            {showOptions ? (
              <>
                <select className="inp auto" aria-label="Show" value={filter} onChange={e => setFilter(e.target.value as CardFilter)}>
                  {FILTERS.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
                </select>
                <select className="inp auto" aria-label="Sort" value={sortBy} onChange={e => setSortBy(e.target.value as CardSort)}>
                  {SORTS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </>
            ) : (
              <>
                <span className="dim">{plural(found.length, 'card')}</span>
                <button className="link" onClick={() => setShowOptions(true)}>Sort and filter</button>
              </>
            )}
          </div>
          {found.length > 0 ? (
            <ul className="rows">{found.map(c => <CardRow key={c.id} card={c} />)}</ul>
          ) : (
            <div className="none">
              <h2 className="t2">No card matches</h2>
              <p>Try a name, a bank or the last four digits.</p>
              <button className="btn alt sm" onClick={showAll}>Show all cards</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
