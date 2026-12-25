"use client";
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, useIsPresent } from 'framer-motion';
import { usePinStore } from '../../store/pinStore';
import { useUiStore } from '../../store/uiStore';
import { useModal } from '../../lib/useModal';
import PinGate from './PinGate';

const STEPS = [
  { title: 'Your PIN now', hint: 'Enter the one you use today' },
  { title: 'Choose a new PIN', hint: 'Six digits' },
  { title: 'Enter it once more', hint: 'To make sure it’s the one you meant' },
];

export default function ChangePinModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return createPortal(<AnimatePresence>{isOpen && <ChangePin onClose={onClose} />}</AnimatePresence>, document.body);
}

function ChangePin({ onClose }: { onClose: () => void }) {
  const changePin = usePinStore(s => s.changePin);
  const addToast = useUiStore(s => s.addToast);
  const [entered, setEntered] = useState<string[]>([]);
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');
  const gate = useRef<HTMLElement>(null);
  useModal(gate, useIsPresent(), onClose);

  const restart = (from: string[], why: string) => {
    setEntered(from);
    setPin('');
    setMessage(why);
  };

  const handleChange = async (next: string) => {
    setPin(next);
    setMessage('');
    if (next.length < 6) return;
    if (entered.length < 2) {
      setEntered([...entered, next]);
      setPin('');
      return;
    }
    const [oldPin, newPin] = entered;
    if (next !== newPin) return restart([oldPin], 'Those didn’t match. Choose a new PIN again.');
    try {
      if (!(await changePin(oldPin, newPin))) return restart([], 'Your PIN now was wrong, so nothing changed.');
      addToast('PIN changed', 'success');
      onClose();
    } catch {
      restart([], 'The PIN couldn’t be changed. Your old one still works.');
    }
  };

  return (
    <PinGate ref={gate} {...STEPS[entered.length]} pin={pin} onChange={handleChange} message={message} disabled={pin.length === 6}>
      <button type="button" className="quiet" onClick={onClose}>Keep my old PIN</button>
    </PinGate>
  );
}
