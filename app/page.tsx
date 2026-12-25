"use client";
import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { usePinStore } from '../store/pinStore';
import { useCardStore } from '../store/cardStore';
import { useFamilyStore } from '../store/familyStore';
import { applyPrefs, usePrefsStore } from '../store/prefsStore';
import { useUiStore } from '../store/uiStore';
import PinLock from '../components/pin/PinLock';
import PinSetup from '../components/pin/PinSetup';
import Nav from '../components/layout/Nav';
import HomeScreen from '../components/screens/HomeScreen';
import PersonScreen from '../components/screens/PersonScreen';
import CardsScreen from '../components/screens/CardsScreen';
import AskScreen from '../components/screens/AskScreen';
import MoneyScreen from '../components/screens/MoneyScreen';
import FamilyScreen from '../components/screens/FamilyScreen';
import Toast from '../components/ui/Toast';
import CardDetail from '../components/cards/CardDetail';
import CardForm from '../components/cards/CardForm';

export default function App() {
  const { isLocked, isFirstLaunch, initialize, lock, timeoutDuration } = usePinStore();
  const loadCards = useCardStore(s => s.loadCards);
  const loadMembers = useFamilyStore(s => s.loadMembers);
  const loadPrefs = usePrefsStore(s => s.load);
  const { tab, person, reset } = useUiStore();
  const [isInit, setIsInit] = useState(false);

  useEffect(() => {
    loadPrefs();
    initialize().then(() => setIsInit(true));
  }, [initialize, loadPrefs]);

  // Follow the phone when it switches between light and dark
  useEffect(() => {
    const dark = matchMedia('(prefers-color-scheme: dark)');
    dark.addEventListener('change', applyPrefs);
    return () => dark.removeEventListener('change', applyPrefs);
  }, []);

  // Handle auto-lock on background
  useEffect(() => {
    if (timeoutDuration === -1) return; // Never lock

    let timeout: NodeJS.Timeout;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        timeout = setTimeout(() => {
          lock();
        }, timeoutDuration * 60 * 1000);
      } else {
        clearTimeout(timeout);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearTimeout(timeout);
    };
  }, [lock, timeoutDuration]);

  // Load cards and members when unlocked, and close everything when locked
  useEffect(() => {
    if (!isInit) return;
    if (isLocked) {
      reset();
    } else {
      loadCards();
      loadMembers();
    }
  }, [isLocked, isInit, loadCards, loadMembers, reset]);

  if (!isInit) return null;

  return (
    <MotionConfig reducedMotion="user">
      {!isLocked && !isFirstLaunch && (
        <>
          <div className="shell" id="shell">
            <Nav />
            <main className="main" id="main">
              {tab === 'home' && <HomeScreen />}
              {tab === 'cards' && <CardsScreen />}
              {tab === 'ask' && <AskScreen />}
              {tab === 'money' && <MoneyScreen />}
              {tab === 'family' && <FamilyScreen />}
              {person && <PersonScreen key={person.key} personKey={person.key} from={person.from} />}
            </main>
          </div>
          <CardDetail />
          <CardForm />
        </>
      )}

      {/* The front doors swing open over the app as the lock leaves */}
      <AnimatePresence initial={false}>
        {isFirstLaunch ? <PinSetup key="setup" /> : isLocked ? <PinLock key="lock" /> : null}
      </AnimatePresence>
      <Toast />
    </MotionConfig>
  );
}
