"use client";
import { useUiStore } from '../../store/uiStore';
import { copyToClipboard } from '../../lib/cardUtils';

export function useCopy() {
  const addToast = useUiStore(s => s.addToast);
  return async (text: string, what: 'Number' | 'CVV') => {
    try {
      await copyToClipboard(text);
      addToast(`${what} copied`, 'success');
    } catch {
      addToast(`${what} not copied. Open the card and tap Show instead.`, 'error');
    }
  };
}
