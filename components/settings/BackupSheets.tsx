"use client";
import { useState } from 'react';
import { getDecryptedCards } from '../../store/db';
import { decryptWithPassword, encryptWithPassword } from '../../store/crypto';
import { useUiStore } from '../../store/uiStore';
import { downloadJson, readBackup, type CardData } from '../../lib/backup';
import BottomSheet from '../ui/BottomSheet';
import Confirm from '../ui/Confirm';
import Icon from '../ui/Icon';

export function SaveBackupSheet({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Save a backup">
      <SaveBackup onClose={onClose} />
    </BottomSheet>
  );
}

function SaveBackup({ onClose }: { onClose: () => void }) {
  const addToast = useUiStore(s => s.addToast);
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [error, setError] = useState('');
  const [unprotected, setUnprotected] = useState(false);

  const save = async (withPassword: boolean) => {
    try {
      const cards = await getDecryptedCards();
      if (withPassword) {
        downloadJson(await encryptWithPassword(JSON.stringify(cards), password), 'family_wallet_backup_encrypted.json');
      } else {
        downloadJson(JSON.stringify(cards, null, 2), 'family_wallet_backup_plaintext.json');
      }
      addToast('Backup saved to your downloads', 'success');
      onClose();
    } catch (err) {
      console.error(err);
      setError('The backup wasn’t saved. Try again.');
    }
  };

  return (
    <form
      className="sheet-in"
      onSubmit={e => {
        e.preventDefault();
        if (password.length < 4) return setError('Use at least 4 characters.');
        if (password !== again) return setError('The passwords don’t match.');
        save(true);
      }}
    >
      <p className="dim">The file holds every card, locked with a password. You’ll need the same password to restore it, on this phone or a new one.</p>
      <label className="fld">Password<input type="password" autoComplete="new-password" value={password} onChange={e => { setPassword(e.target.value); setError(''); }} /></label>
      <label className="fld">Password again<input type="password" autoComplete="new-password" value={again} onChange={e => { setAgain(e.target.value); setError(''); }} /></label>
      <p className="err min-h-6" role="alert">{error}</p>
      <button className="btn full mt-2">Save backup</button>
      <details className="more mt-6">
        <summary>Without a password<Icon name="right" small /></summary>
        {unprotected ? (
          <Confirm
            message="Anyone who opens this file can read every card number and CVV in it. Delete it as soon as you’re done."
            action="Save unprotected file"
            cancel="Go back"
            onConfirm={() => save(false)}
            onCancel={() => setUnprotected(false)}
          />
        ) : (
          <button type="button" className="set text-warn" onClick={() => setUnprotected(true)}><Icon name="down" /><span>Save an unprotected file</span></button>
        )}
      </details>
    </form>
  );
}

interface RestoreProps {
  /** The text of a locked backup, or null when there is none waiting. */
  file: string | null;
  onClose: () => void;
  onRestore: (cards: CardData[]) => Promise<void>;
}

export function RestoreBackupSheet({ file, onClose, onRestore }: RestoreProps) {
  return (
    <BottomSheet isOpen={file !== null} onClose={onClose} title="Restore a backup">
      {file !== null && <Restore file={file} onClose={onClose} onRestore={onRestore} />}
    </BottomSheet>
  );
}

function Restore({ file, onClose, onRestore }: RestoreProps & { file: string }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [restoring, setRestoring] = useState(false);

  const restore = async (e: React.FormEvent) => {
    e.preventDefault();
    setRestoring(true); // a second tap would add every card twice
    let cards: CardData[];
    try {
      const backup = readBackup(await decryptWithPassword(file, password));
      if (backup.encrypted) throw new Error('Locked twice');
      cards = backup.cards;
    } catch {
      setRestoring(false);
      return setError('That password doesn’t open this file.');
    }
    await onRestore(cards);
    onClose();
  };

  return (
    <form className="sheet-in" onSubmit={restore}>
      <p className="dim">This backup is locked. Enter the password you chose when you saved it.</p>
      <label className="fld">Password<input type="password" autoComplete="off" value={password} onChange={e => { setPassword(e.target.value); setError(''); }} /></label>
      <p className="err min-h-6" role="alert">{error}</p>
      <button className="btn full mt-2" disabled={!password || restoring}>{restoring ? 'Restoring…' : 'Restore cards'}</button>
    </form>
  );
}
