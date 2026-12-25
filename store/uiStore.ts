import { create } from 'zustand';

type ToastType = 'success' | 'error' | 'info';

export interface ToastAction {
  label: string;
  run: () => void;
}

interface Toast {
  id: number;
  message: string;
  type: ToastType;
  action?: ToastAction;
}

export type Tab = 'home' | 'cards' | 'ask' | 'money' | 'family';

interface UiState {
  tab: Tab;
  /** The person whose page is open, and the shape it grew out of when a door was tapped. */
  person: { key: string; from?: string } | null;
  /** The door standing open behind that page. */
  openDoor: string | null;
  toast: Toast | null;
  activeSheet: 'none' | 'addCard' | 'editCard' | 'cardDetail';
  activeCardId: string | null;
  /** Whose card is being added, when that is already known. */
  draftHolder: string | null;

  setTab: (tab: Tab) => void;
  setOpenDoor: (key: string | null) => void;
  openPerson: (key: string, from?: string) => void;
  closePerson: () => void;
  addToast: (message: string, type?: ToastType, action?: ToastAction) => void;
  dismissToast: () => void;
  openSheet: (sheet: UiState['activeSheet'], cardId?: string | null) => void;
  openAddCard: (holder?: string) => void;
  closeSheet: () => void;
  /** Back to a closed-up home, so nothing is left open behind the lock. */
  reset: () => void;
}

const CLOSED = {
  person: null,
  openDoor: null,
  activeSheet: 'none',
  activeCardId: null,
  draftHolder: null,
} as const;

let toastTimer: ReturnType<typeof setTimeout>;
let toastId = 0;

export const useUiStore = create<UiState>((set) => ({
  tab: 'home',
  toast: null,
  ...CLOSED,

  setTab: (tab) => set({ tab, person: null, openDoor: null }),
  setOpenDoor: (openDoor) => set({ openDoor }),
  openPerson: (key, from) => set({ person: { key, from } }),
  closePerson: () => set({ person: null, openDoor: null }),

  addToast: (message, type = 'info', action) => {
    clearTimeout(toastTimer);
    set({ toast: { id: ++toastId, message, type, action } });
    // Longer when there is something to press or a problem to read
    toastTimer = setTimeout(() => set({ toast: null }), action || type === 'error' ? 6000 : 3000);
  },
  dismissToast: () => {
    clearTimeout(toastTimer);
    set({ toast: null });
  },

  openSheet: (activeSheet, activeCardId = null) => set({ activeSheet, activeCardId, draftHolder: null }),
  openAddCard: (holder) => set({ activeSheet: 'addCard', activeCardId: null, draftHolder: holder ?? null }),
  closeSheet: () => set({ activeSheet: 'none', activeCardId: null, draftHolder: null }),
  reset: () => set({ tab: 'home', ...CLOSED }),
}));
