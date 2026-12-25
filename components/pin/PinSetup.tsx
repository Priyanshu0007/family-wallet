"use client";
import { useState } from 'react';
import { usePinStore } from '../../store/pinStore';
import { useFamilyStore, type NewMember } from '../../store/familyStore';
import Welcome from '../onboarding/Welcome';
import PinGate from './PinGate';

export default function PinSetup() {
  const setupPin = usePinStore(s => s.setupPin);
  const createFamily = useFamilyStore(s => s.createFamily);
  const [family, setFamily] = useState<NewMember[] | null>(null);
  const [first, setFirst] = useState('');
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');

  if (!family) return <Welcome onDone={setFamily} />;

  const handleChange = async (next: string) => {
    setPin(next);
    setMessage('');
    if (next.length < 6) return;
    if (!first) {
      setFirst(next);
      setPin('');
    } else if (next === first) {
      await createFamily(family);
      await setupPin(next);
    } else {
      setFirst('');
      setPin('');
      setMessage('Those didn’t match. Choose a PIN again.');
    }
  };

  return (
    <PinGate
      title={first ? 'Enter it once more' : 'Choose a PIN'}
      hint={first ? 'To make sure it’s the one you meant' : 'Six digits. Nobody can recover it, so pick one you’ll remember.'}
      pin={pin}
      onChange={handleChange}
      message={message}
      disabled={pin.length === 6}
    />
  );
}
