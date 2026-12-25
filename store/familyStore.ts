import { create } from 'zustand';
import { db, encryptCardFields, FamilyMember } from './db';
import { useCardStore } from './cardStore';
import { personKey } from '../lib/people';
import { nanoid } from 'nanoid';

export type NewMember = Omit<FamilyMember, 'id' | 'addedAt'>;

interface FamilyState {
  members: FamilyMember[];
  isLoading: boolean;
  
  loadMembers: () => Promise<void>;
  addMember: (member: NewMember) => Promise<void>;
  /** Cards store their holder by name, so a rename moves that person's cards too. */
  updateMember: (member: FamilyMember) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;
  /** Used once, during setup. Does nothing if a family is already stored. */
  createFamily: (members: NewMember[]) => Promise<void>;
}

export const useFamilyStore = create<FamilyState>((set, get) => ({
  members: [],
  isLoading: true,

  loadMembers: async () => {
    set({ isLoading: true });
    try {
      const members = await db.family.toArray();
      set({ members, isLoading: false });
    } catch (e) {
      console.error(e);
      set({ members: [], isLoading: false });
    }
  },

  addMember: async (memberData) => {
    const newMember: FamilyMember = {
      ...memberData,
      id: nanoid(),
      addedAt: Date.now()
    };
    await db.family.add(newMember);
    await get().loadMembers();
  },

  updateMember: async (member) => {
    const before = get().members.find(m => m.id === member.id);
    const renamed = before && before.name !== member.name
      ? useCardStore.getState().cards.filter(c => personKey(c.holder) === personKey(before.name))
      : [];
    // Encrypt first: awaiting Web Crypto inside an IndexedDB transaction would auto-commit it.
    const cards = await Promise.all(renamed.map(c => encryptCardFields({ ...c, holder: member.name })));
    await db.transaction('rw', db.family, db.cards, async () => {
      await db.family.put(member);
      await db.cards.bulkPut(cards);
    });
    await get().loadMembers();
    if (cards.length) await useCardStore.getState().loadCards();
  },

  deleteMember: async (id: string) => {
    await db.family.delete(id);
    await get().loadMembers();
  },

  createFamily: async (members) => {
    if (await db.family.count()) return;
    const now = Date.now();
    await db.family.bulkAdd(members.map((m, i) => ({ ...m, id: nanoid(), addedAt: now + i })));
  }
}));
