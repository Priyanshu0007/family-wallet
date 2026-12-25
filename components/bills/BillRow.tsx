"use client";
import { useUiStore } from '../../store/uiStore';
import { dayName, type Bill } from '../../lib/bills';
import { rupees } from '../../lib/format';
import { usePeople } from '../../lib/usePeople';
import Figure from '../ui/Figure';
import { usePayBill } from './usePayBill';

export default function BillRow({ bill }: { bill: Bill }) {
  const { card, due, amount, paid } = bill;
  const openSheet = useUiStore(s => s.openSheet);
  const { personFor } = usePeople();
  const payBill = usePayBill();
  const person = personFor(card.holder);
  return (
    <li className={paid ? 'row paid' : 'row'}>
      <Figure color={person?.color} height={28 * (0.6 + 0.4 * (person?.height ?? 1))} />
      <button className="tx" onClick={() => openSheet('cardDetail', card.id)}>
        <b>{card.bank} {card.variant}</b>
        <span>{person?.label}, {dayName(due)}</span>
      </button>
      {amount !== null && <span className="amt num">{rupees(amount)}</span>}
      <button className="check" aria-pressed={paid} aria-label={`Mark ${card.bank} ${card.variant} bill as paid`} onClick={() => payBill(bill)}>
        <i>
          <svg className="ic s" viewBox="0 0 24 24" aria-hidden="true">
            <path pathLength="1" strokeWidth="2.5" d="m6 12.5 4 4 8-9" />
          </svg>
        </i>
      </button>
    </li>
  );
}
