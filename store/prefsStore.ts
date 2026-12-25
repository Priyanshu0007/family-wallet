import { create } from 'zustand';

export type Theme = 'auto' | 'light' | 'dark';

interface PrefsState {
  theme: Theme;
  bigText: boolean;
  familyName: string;
  load: () => void;
  setTheme: (theme: Theme) => void;
  setBigText: (on: boolean) => void;
  setFamilyName: (name: string) => void;
}

/** Puts the saved theme and text size on <html>. app/layout.tsx does the same before first paint. */
export function applyPrefs() {
  try {
    const theme = localStorage.getItem('theme') || 'auto';
    const dark = theme === 'dark' || (theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    const root = document.documentElement;
    root.dataset.theme = dark ? 'dark' : 'light';
    if (localStorage.getItem('big_text') === '1') root.dataset.big = '';
    else delete root.dataset.big;
  } catch {
    // Storage is blocked: fall back to the light theme
  }
}

export const usePrefsStore = create<PrefsState>((set) => ({
  theme: 'auto',
  bigText: false,
  familyName: '',

  load: () => set({
    theme: (localStorage.getItem('theme') as Theme | null) ?? 'auto',
    bigText: localStorage.getItem('big_text') === '1',
    familyName: localStorage.getItem('family_name') ?? '',
  }),
  setTheme: (theme) => {
    localStorage.setItem('theme', theme);
    applyPrefs();
    set({ theme });
  },
  setBigText: (bigText) => {
    localStorage.setItem('big_text', bigText ? '1' : '0');
    applyPrefs();
    set({ bigText });
  },
  setFamilyName: (familyName) => {
    localStorage.setItem('family_name', familyName);
    set({ familyName });
  },
}));
