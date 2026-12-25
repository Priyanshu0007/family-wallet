"use client";
import { useEffect, useState } from 'react';
import { usePinStore } from '../../store/pinStore';
import { usePrefsStore } from '../../store/prefsStore';
import Confirm from '../ui/Confirm';
import PinGate from './PinGate';

export default function PinLock() {
  const { verifyPin, lockoutUntil, resetApp } = usePinStore();
  const familyName = usePrefsStore(s => s.familyName);
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');
  const [forgot, setForgot] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!lockoutUntil) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [lockoutUntil]);

  const secondsLeft = lockoutUntil ? Math.ceil((lockoutUntil - now) / 1000) : 0;

  const handleChange = async (next: string) => {
    setPin(next);
    setMessage('');
    if (next.length < 6) return;
    if (await verifyPin(next)) return;
    // The store has just counted this try
    const { attempts } = usePinStore.getState();
    const left = Math.max(1, 3 - attempts);
    setNow(Date.now());
    setMessage(`That PIN is wrong. ${left === 1 ? 'One more try' : `${left} more tries`} before a 5 minute wait.`);
    setPin('');
  };

  const erase = async () => {
    await resetApp();
    window.location.reload();
  };

  return (
    <PinGate
      title={familyName || 'Tijori'}
      hint={secondsLeft > 0 ? 'Too many wrong tries' : 'Enter your PIN'}
      pin={pin}
      onChange={handleChange}
      message={message}
      disabled={pin.length === 6}
      instead={secondsLeft > 0 ? (
        <p className="msg num" role="timer">
          Try again in {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
        </p>
      ) : undefined}
    >
      {forgot ? (
        <Confirm
          message="Nobody can recover your PIN, not even us. You can erase everything on this phone and start again, then restore a backup if you have one."
          action="Erase everything"
          cancel="Go back"
          onConfirm={erase}
          onCancel={() => setForgot(false)}
        />
      ) : (
        <button type="button" className="quiet" onClick={() => setForgot(true)}>Forgot your PIN?</button>
      )}
    </PinGate>
  );
}
