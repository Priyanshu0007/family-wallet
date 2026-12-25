"use client";
import { useCardStore } from '../../store/cardStore';
import { useUiStore } from '../../store/uiStore';
import { billKey, type Bill } from '../../lib/bills';
import { usePeople } from '../../lib/usePeople';

/** Marks a bill as paid, or not paid, and offers a way back. */
export function usePayBill() {
  const setPaidBill = useCardStore(s => s.setPaidBill);
  const addToast = useUiStore(s => s.addToast);
  const { personFor } = usePeople();

  return async ({ card, due, paid }: Bill) => {
    if (paid) return setPaidBill(card.id, undefined);
    await setPaidBill(card.id, billKey(due));
    addToast(`${personFor(card.holder)?.whose ?? ''} ${card.bank} bill marked paid`.trim(), 'success', {
      label: 'Undo',
      run: () => setPaidBill(card.id, card.paidBill),
    });
  };
}
