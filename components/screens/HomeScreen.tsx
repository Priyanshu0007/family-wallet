"use client";
import type { CSSProperties } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useCardStore } from '../../store/cardStore';
import { useFamilyStore } from '../../store/familyStore';
import { usePrefsStore } from '../../store/prefsStore';
import { useUiStore } from '../../store/uiStore';
import { dayName, daysUntil, onDay, unpaidBills } from '../../lib/bills';
import { getExpiryStatus } from '../../lib/cardUtils';
import { capitalise, plural, rupees } from '../../lib/format';
import { cardsOf, type Person } from '../../lib/people';
import { usePeople } from '../../lib/usePeople';
import { doorShape } from '../../lib/door';
import BillRow from '../bills/BillRow';
import CardButton from '../cards/CardButton';
import CardVisual from '../cards/CardVisual';
import Header from '../layout/Header';
import Figure from '../ui/Figure';
import Icon from '../ui/Icon';
import LoadError from '../ui/LoadError';

/** A bill this close is worth showing on the door. */
const SOON_DAYS = 6;
const DOOR_OPENS_MS = 260;

function Door({ person }: { person: Person }) {
  const cards = useCardStore(s => s.cards);
  const { openDoor, setOpenDoor, openPerson } = useUiStore();
  const reducedMotion = useReducedMotion();
  const own = cardsOf(person, cards);
  const bill = unpaidBills(own).find(b => daysUntil(b.due) <= SOON_DAYS);
  const expired = own.some(c => getExpiryStatus(c.expiry) === 'expired');

  // The door opens, then the person's page grows out of the doorway
  const open = (door: HTMLElement) => {
    if (reducedMotion) return openPerson(person.key);
    setOpenDoor(person.key);
    setTimeout(() => {
      // They may have tapped a tab while it was opening
      if (useUiStore.getState().openDoor === person.key) openPerson(person.key, doorShape(door));
    }, DOOR_OPENS_MS);
  };

  return (
    <button
      className={openDoor === person.key ? 'door open' : 'door'}
      style={{ '--c': person.color, '--on': person.on } as CSSProperties}
      onClick={e => open(e.currentTarget)}
      data-door={person.key}
    >
      <span className="way">
        <span className="peek">{own.slice(0, 2).map(c => <CardVisual key={c.id} card={c} mini />)}</span>
        <span className="leaf"><Figure height={68 * (0.35 + 0.65 * person.height)} /></span>
      </span>
      <b>{person.label}</b>
      <small className={bill ? 'due' : expired ? 'warn' : undefined}>
        {bill ? `Due ${dayName(bill.due)}` : expired ? 'Card expired' : plural(own.length, 'card')}
      </small>
    </button>
  );
}

function NextBill() {
  const cards = useCardStore(s => s.cards);
  const openSheet = useUiStore(s => s.openSheet);
  const { personFor } = usePeople();
  const [bill] = unpaidBills(cards);
  if (!bill) return <p className="dim mt-1.5 text-[17px]">No bills to pay.</p>;

  const person = personFor(bill.card.holder);
  return (
    <button className="alert" onClick={() => openSheet('cardDetail', bill.card.id)}>
      <Figure color={person?.color} />
      <span>
        <b className="num">{capitalise(`${bill.amount === null ? 'bill' : rupees(bill.amount)} due ${onDay(bill.due)}`)}</b>
        {person?.whose} {bill.card.bank} {bill.card.variant}
      </span>
      <Icon name="right" small />
    </button>
  );
}

export default function HomeScreen() {
  const { cards, isLoading, loadError } = useCardStore();
  const isLoadingFamily = useFamilyStore(s => s.isLoading);
  const familyName = usePrefsStore(s => s.familyName);
  const { setTab, openAddCard } = useUiStore();
  const { people } = usePeople();

  // Only the first load leaves the screen empty. Later ones refresh in place.
  const ready = !(isLoading && !cards.length) && !(isLoadingFamily && !people.length);
  const pinned = cards.filter(c => c.isPinned);
  const bills = unpaidBills(cards).slice(0, 3);

  return (
    <div className="scr">
      <Header />
      <h1 className="t1">{familyName || 'Our family'}</h1>
      <LoadError />
      {ready && (
        <>
          {cards.length > 0 && <NextBill />}
          {!cards.length && !loadError && (
            <div className="mt-2">
              <p className="dim mb-4 text-[17px]">Add a card and it will be waiting behind its owner’s door.</p>
              <button className="btn" onClick={() => openAddCard()}><Icon name="plus" small />Add your first card</button>
            </div>
          )}
          <div className="doors">
            {people.map(p => <Door key={p.key} person={p} />)}
            <button className="door add" onClick={() => setTab('family')}>
              <span className="way"><Icon name="plus" /></span>
              <b className="dim">Add</b>
            </button>
          </div>
          <div className="split2 wide mt-11">
            {pinned.length > 0 && (
              <section>
                <h2 className="t2">Pinned</h2>
                <div className="pins2">{pinned.map(c => <CardButton key={c.id} card={c} />)}</div>
              </section>
            )}
            {bills.length > 0 && (
              <section className="only-w">
                <h2 className="t2">Next bills</h2>
                <ul className="rows">{bills.map(b => <BillRow key={b.card.id} bill={b} />)}</ul>
              </section>
            )}
          </div>
        </>
      )}
    </div>
  );
}
