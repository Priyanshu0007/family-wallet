import { create } from 'zustand';
import { db, getDecryptedCards, Card, encryptCardFields, repairDoubleEncryptedCards } from './db';
import { nanoid } from 'nanoid';

export type CardFilter = 'all' | 'Credit' | 'Debit' | 'expiring' | 'expired';
export type CardSort = 'person' | 'bank' | 'expiry' | 'expiry-last' | 'newest' | 'oldest';

interface CardState {
  cards: Card[];
  isLoading: boolean;
  loadError: string | null;
  searchQuery: string;
  holderFilter: string; // a person's key, or 'all'
  filter: CardFilter;
  sortBy: CardSort;
  
  loadCards: () => Promise<void>;
  addCard: (card: Omit<Card, 'id' | 'addedAt'>) => Promise<void>;
  updateCard: (card: Card) => Promise<void>;
  /** Resolves to a function that puts the card back. */
  deleteCard: (id: string) => Promise<() => Promise<void>>;
  togglePinCard: (id: string) => Promise<void>;
  setPaidBill: (id: string, bill: string | undefined) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setHolderFilter: (holder: string) => void;
  setFilter: (filter: CardFilter) => void;
  setSortBy: (sort: CardSort) => void;
}

// Track whether we've already attempted repair this session
let hasAttemptedRepair = false;

export const useCardStore = create<CardState>((set, get) => ({
  cards: [],
  isLoading: true,
  loadError: null,
  searchQuery: '',
  holderFilter: 'all',
  filter: 'all',
  sortBy: 'person',

  loadCards: async () => {
    set({ isLoading: true, loadError: null });
    try {
      const cards = await getDecryptedCards();
      set({ cards, isLoading: false });
    } catch (e: any) {
      console.error('[CardStore] Failed to load cards:', e);
      
      // If decryption failed and we haven't tried repair yet, attempt auto-repair
      if (!hasAttemptedRepair && e?.message?.includes('Decryption failed')) {
        hasAttemptedRepair = true;
        console.log('[CardStore] Attempting automatic data repair...');
        try {
          const repairedCount = await repairDoubleEncryptedCards();
          if (repairedCount > 0) {
            console.log(`[CardStore] Repaired ${repairedCount} cards. Reloading...`);
            // Retry loading after repair
            const cards = await getDecryptedCards();
            set({ cards, isLoading: false, loadError: null });
            return;
          }
        } catch (repairErr) {
          console.error('[CardStore] Auto-repair also failed:', repairErr);
        }
      }
      
      set({ 
         cards: [], 
         isLoading: false,
         loadError: 'Failed to decrypt card data. If you recently changed your PIN, the data may be corrupted.'
      });
    }
  },

  addCard: async (cardData) => {
    const newCard: Card = {
      ...cardData,
      id: nanoid(),
      addedAt: Date.now()
    };
    // Encrypt BEFORE writing to IndexedDB — crypto.subtle is async and would
    // cause the IDB transaction to auto-commit if done inside Dexie middleware.
    const encrypted = await encryptCardFields(newCard);
    await db.cards.add(encrypted);
    await get().loadCards();
  },

  updateCard: async (card) => {
    // Encrypt BEFORE writing to IndexedDB
    const encrypted = await encryptCardFields(card);
    await db.cards.put(encrypted);
    await get().loadCards();
  },

  deleteCard: async (id: string) => {
    const card = get().cards.find(c => c.id === id);
    await db.cards.delete(id);
    await get().loadCards();
    return async () => {
      if (card) await get().updateCard(card);
    };
  },

  togglePinCard: async (id: string) => {
    const card = get().cards.find(c => c.id === id);
    if (!card) return;
    const updated = { ...card, isPinned: !card.isPinned };
    await get().updateCard(updated);
  },

  setPaidBill: async (id, bill) => {
    const card = get().cards.find(c => c.id === id);
    if (card) await get().updateCard({ ...card, paidBill: bill });
  },

  setSearchQuery: (query) => set({ searchQuery: query }),
  setHolderFilter: (holderFilter) => set({ holderFilter }),
  setFilter: (filter) => set({ filter }),
  setSortBy: (sortBy) => set({ sortBy })
}));
