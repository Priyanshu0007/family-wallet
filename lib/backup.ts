import type { Card } from '../store/db';

export type CardData = Omit<Card, 'id' | 'addedAt'>;

export function downloadJson(json: string, filename: string) {
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

const isEncryptedBackup = (json: unknown) =>
  typeof json === 'object' && json !== null && 'encrypted' in json && json.encrypted === true;

/** Works out what kind of file was picked. Throws if it isn't a Tijori backup. */
export function readBackup(text: string): { encrypted: true } | { encrypted: false; cards: CardData[] } {
  const json: unknown = JSON.parse(text);
  if (isEncryptedBackup(json)) return { encrypted: true };
  if (!Array.isArray(json) || !json.every(c => typeof c?.bank === 'string' && typeof c?.number === 'string')) {
    throw new Error('Not a Tijori backup');
  }
  return {
    encrypted: false,
    // Everything on the card comes back except its old id and date, which are set again when it's added
    cards: json.map((c: Card) => ({
      bank: c.bank,
      variant: c.variant,
      type: c.type,
      number: c.number,
      expiry: c.expiry,
      cvv: c.cvv,
      holder: c.holder,
      network: c.network || 'Unknown',
      color: c.color || c.bank.toLowerCase(),
      notes: c.notes,
      benefits: c.benefits || [],
      rewardPoints: c.rewardPoints,
      pointValue: c.pointValue,
      limit: c.limit,
      usedCredit: c.usedCredit,
      dueDateDay: c.dueDateDay,
      isPinned: c.isPinned,
      paidBill: c.paidBill,
    })),
  };
}
