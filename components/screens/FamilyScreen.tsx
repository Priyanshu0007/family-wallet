"use client";
import { useState } from 'react';
import { usePinStore } from '../../store/pinStore';
import { usePrefsStore, type Theme } from '../../store/prefsStore';
import { useUiStore } from '../../store/uiStore';
import { useCardStore } from '../../store/cardStore';
import { readBackup, type CardData } from '../../lib/backup';
import { plural } from '../../lib/format';
import type { Person } from '../../lib/people';
import { usePeople } from '../../lib/usePeople';
import Header from '../layout/Header';
import ChangePinModal from '../pin/ChangePinModal';
import { RestoreBackupSheet, SaveBackupSheet } from '../settings/BackupSheets';
import MemberSheet from '../settings/MemberSheet';
import Confirm from '../ui/Confirm';
import Figure from '../ui/Figure';
import Icon from '../ui/Icon';

const TIMEOUTS = [
  { minutes: 0, label: 'Right away' },
  { minutes: 1, label: '1 minute' },
  { minutes: 2, label: '2 minutes' },
  { minutes: 5, label: '5 minutes' },
  { minutes: 10, label: '10 minutes' },
  { minutes: -1, label: 'Never' },
];

export default function FamilyScreen() {
  const { timeoutDuration, setTimeoutDuration, lock, resetApp } = usePinStore();
  const { theme, bigText, familyName, setTheme, setBigText, setFamilyName } = usePrefsStore();
  const { cards, addCard } = useCardStore();
  const addToast = useUiStore(s => s.addToast);
  const { people } = usePeople();
  const [editing, setEditing] = useState<Person | 'new' | null>(null);
  const [changingPin, setChangingPin] = useState(false);
  const [savingBackup, setSavingBackup] = useState(false);
  const [lockedBackup, setLockedBackup] = useState<string | null>(null);
  const [erasing, setErasing] = useState(false);

  const restore = async (list: CardData[]) => {
    let done = 0;
    try {
      for (const card of list) {
        await addCard(card); // encrypted again with this phone's PIN
        done++;
      }
      addToast(`${plural(done, 'card')} restored`, 'success');
    } catch (err) {
      console.error(err);
      addToast(`Stopped after ${done} of ${plural(list.length, 'card')}. The rest weren’t restored.`, 'error');
    }
  };

  const pickBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    const text = await file.text();
    input.value = ''; // so the same file can be picked again
    try {
      const backup = readBackup(text);
      if (backup.encrypted) setLockedBackup(text);
      else await restore(backup.cards);
    } catch {
      addToast('That file isn’t a Tijori backup.', 'error');
    }
  };

  const erase = async () => {
    await resetApp();
    window.location.reload();
  };

  return (
    <div className="scr">
      <Header />
      <h1 className="t1">{familyName || 'Our family'}</h1>
      <div className="split2">
        <section>
          <div className="fam">
            {people.map(p => (
              <button key={p.key} onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`}>
                <Figure color={p.color} height={84 * p.height} />{p.label}
              </button>
            ))}
          </div>
          <button className="btn alt full" onClick={() => setEditing('new')}><Icon name="plus" small />Add someone</button>
          <label className="fld">
            Family name
            <input value={familyName} placeholder="Our family" maxLength={30} onChange={e => setFamilyName(e.target.value)} />
          </label>
        </section>

        <section className="max-md:mt-6">
          <label className="set">
            <Icon name="sun" /><span>Appearance</span>
            <select value={theme} onChange={e => setTheme(e.target.value as Theme)}>
              <option value="auto">Same as phone</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
          <button className="set" role="switch" aria-checked={bigText} onClick={() => setBigText(!bigText)}>
            <Icon name="big" /><span>Bigger text</span><i className="sw" />
          </button>
          <button className="set" onClick={() => setChangingPin(true)}><Icon name="key" /><span>Change PIN</span></button>
          <label className="set">
            <Icon name="time" /><span>Lock after leaving</span>
            <select value={timeoutDuration} onChange={e => setTimeoutDuration(Number(e.target.value))}>
              {TIMEOUTS.map(t => <option key={t.minutes} value={t.minutes}>{t.label}</option>)}
            </select>
          </label>
          <button className="set" onClick={lock}><Icon name="lock" /><span>Lock now</span></button>
          <button className="set" onClick={() => (cards.length ? setSavingBackup(true) : addToast('There are no cards to back up yet'))}>
            <Icon name="down" /><span>Save a backup</span>
          </button>
          <label className="set cursor-pointer focus-within:outline-2">
            <Icon name="up" /><span>Restore a backup</span>
            <input type="file" accept=".json" className="sr-only" onChange={pickBackup} />
          </label>
          {erasing ? (
            <Confirm
              message="This removes every card, your family and the PIN from this phone. Without a backup you can’t get them back."
              action="Erase everything"
              onConfirm={erase}
              onCancel={() => setErasing(false)}
            />
          ) : (
            <button className="set text-warn" onClick={() => setErasing(true)}><Icon name="bin" /><span>Erase everything</span></button>
          )}
          <p className="dim mt-4.5 text-[15px]">
            Your cards are stored only on this phone, with numbers, CVVs, names and notes encrypted. Scanning a card and asking the advisor use Google Gemini, so they need internet.
          </p>
        </section>
      </div>

      <MemberSheet person={editing} onClose={() => setEditing(null)} />
      <ChangePinModal isOpen={changingPin} onClose={() => setChangingPin(false)} />
      <SaveBackupSheet isOpen={savingBackup} onClose={() => setSavingBackup(false)} />
      <RestoreBackupSheet file={lockedBackup} onClose={() => setLockedBackup(null)} onRestore={restore} />
    </div>
  );
}
