"use client";
import { useState } from 'react';
import type { Card } from '../../store/db';
import { useCardStore } from '../../store/cardStore';
import { useUiStore } from '../../store/uiStore';
import { billOf, dayName } from '../../lib/bills';
import { getCardUtilization, getExpiryStatus } from '../../lib/cardUtils';
import { capitalise, rupees, shortRupees } from '../../lib/format';
import { usePeople } from '../../lib/usePeople';
import { usePayBill } from '../bills/usePayBill';
import BottomSheet from '../ui/BottomSheet';
import Confirm from '../ui/Confirm';
import Icon from '../ui/Icon';
import CardVisual, { CardBack } from './CardVisual';
import ReadAloud from './ReadAloud';
import { useCopy } from './useCopy';

export default function CardDetail() {
  const { activeSheet, activeCardId, closeSheet } = useUiStore();
  const cards = useCardStore(s => s.cards);
  const { personFor } = usePeople();
  const [reading, setReading] = useState(false);

  const card = cards.find(c => c.id === activeCardId);
  const isOpen = activeSheet === 'cardDetail' && !!card;

  return (
    <>
      <BottomSheet
        isOpen={isOpen}
        onClose={() => (reading ? setReading(false) : closeSheet())}
        title={`${card?.bank} ${card?.variant}`}
        subtitle={card && personFor(card.holder)?.label}
      >
        {card && <Details key={card.id} card={card} onReadAloud={() => setReading(true)} />}
      </BottomSheet>
      {isOpen && reading && <ReadAloud card={card} onClose={() => setReading(false)} />}
    </>
  );
}

function Details({ card, onReadAloud }: { card: Card; onReadAloud: () => void }) {
  const { deleteCard, togglePinCard } = useCardStore();
  const { openSheet, closeSheet, addToast } = useUiStore();
  const { personFor } = usePeople();
  const payBill = usePayBill();
  const copy = useCopy();
  const [showNumber, setShowNumber] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [removing, setRemoving] = useState(false);

  const status = getExpiryStatus(card.expiry);
  const bill = billOf(card);
  const used = getCardUtilization(card.usedCredit, card.limit);
  const points = card.rewardPoints ?? 0;
  const whose = personFor(card.holder)?.whose ?? '';

  const remove = async () => {
    const undo = await deleteCard(card.id);
    closeSheet();
    addToast('Card removed', 'success', { label: 'Undo', run: undo });
  };

  return (
    <div className="sheet-in">
      <button
        className={flipped ? 'flip on' : 'flip'}
        onClick={() => setFlipped(!flipped)}
        aria-label={flipped ? `CVV ${card.cvv}. Turn to the front` : 'Turn over to see the CVV'}
      >
        <span className="flip-in">
          <CardVisual card={card} showFullNumber={showNumber} />
          {/* The CVV is only on the page while the card is turned over */}
          <CardBack card={card} cvv={flipped ? card.cvv : undefined} />
        </span>
      </button>

      <div className="tools">
        {flipped ? (
          <button onClick={() => copy(card.cvv, 'CVV')}><Icon name="copy" />Copy CVV</button>
        ) : (
          <button onClick={() => copy(card.number.replace(/\s/g, ''), 'Number')}><Icon name="copy" />Copy</button>
        )}
        <button aria-pressed={showNumber} onClick={() => { setShowNumber(!showNumber); setFlipped(false); }}>
          <Icon name="eye" />{showNumber ? 'Hide' : 'Show'}
        </button>
        <button onClick={onReadAloud}><Icon name="say" />Read out</button>
      </div>

      {status !== 'ok' && (
        <div className="fact">
          <span className="dim">Valid till {card.expiry}</span>
          {status === 'expired' ? <span className="text-warn">This card has expired. Remove it once the new one arrives.</span> : 'Running out soon. Ask the bank whether a new card is on its way.'}
        </div>
      )}
      {bill && (
        <div className="fact sp">
          <div>
            <span className="dim">Bill</span>
            <span className="num">{bill.paid ? 'Paid this month' : capitalise([bill.amount !== null && rupees(bill.amount), dayName(bill.due)].filter(Boolean).join(', '))}</span>
          </div>
          {bill.paid
            ? <button className="link" onClick={() => payBill(bill)}>Undo</button>
            : <button className="btn sm" onClick={() => payBill(bill)}>Mark paid</button>}
        </div>
      )}
      {card.type === 'Credit' && !!card.limit && (
        <div className="fact">
          <div className="sp">
            <span className="dim">Used</span>
            <span className="num">{used}% of {shortRupees(card.limit)}</span>
          </div>
          <div className={used >= 75 ? 'bar hot' : 'bar'}><i style={{ width: `${used}%` }} /></div>
          <span className="dim num mt-2">{rupees(Math.max(0, card.limit - (card.usedCredit ?? 0)))} left</span>
        </div>
      )}
      {points > 0 && (
        <div className="fact sp">
          <span className="dim">Points</span>
          <span className="num">{points.toLocaleString('en-IN')}, worth about {rupees(points * (card.pointValue ?? 0.25))}</span>
        </div>
      )}
      {!!card.benefits?.length && (
        <div className="fact">
          <span className="dim">Good for</span>
          {card.benefits.map((b, i) => <span key={i} className="block">{b}</span>)}
        </div>
      )}
      {card.notes && <div className="fact"><span className="dim">Note</span><span className="whitespace-pre-wrap">{card.notes}</span></div>}

      <details className="more">
        <summary>More<Icon name="right" small /></summary>
        <button className="set" onClick={() => { togglePinCard(card.id); addToast(card.isPinned ? 'Unpinned' : 'Pinned to home', 'success'); }}>
          <Icon name="pin" /><span>{card.isPinned ? 'Unpin from home' : 'Pin to home'}</span>
        </button>
        <button className="set" onClick={() => openSheet('editCard', card.id)}><Icon name="edit" /><span>Edit</span></button>
        {removing ? (
          <Confirm
            message={`Remove ${whose.replace('Your', 'your')} ${card.bank} ${card.variant} from Tijori? The card itself keeps working.`}
            action="Remove card"
            onConfirm={remove}
            onCancel={() => setRemoving(false)}
          />
        ) : (
          <button className="set text-warn" onClick={() => setRemoving(true)}><Icon name="bin" /><span>Remove</span></button>
        )}
      </details>
    </div>
  );
}
