"use client";
import { useRef, useState } from 'react';
import type { Card } from '../../store/db';
import { useCardStore } from '../../store/cardStore';
import { useUiStore } from '../../store/uiStore';
import { BANKS, PREMIUM_THEMES, themeColor } from '../../lib/constants';
import { formatCardNumber, getCardNetwork } from '../../lib/cardUtils';
import { compressImage } from '../../lib/image';
import { personKey, type Person } from '../../lib/people';
import { usePeople } from '../../lib/usePeople';
import BottomSheet from '../ui/BottomSheet';
import Icon from '../ui/Icon';
import PersonChips from '../ui/PersonChips';
import CardVisual from './CardVisual';

const SOMEONE_ELSE = '+';

/** Numbers stay as text while typing, so a field can be empty. */
interface FormValues {
  bank: string;
  variant: string;
  type: Card['type'];
  number: string;
  expiry: string;
  cvv: string;
  holder: string;
  network: string;
  color: string;
  limit: string;
  usedCredit: string;
  dueDateDay: string;
  rewardPoints: string;
  pointValue: string;
  benefits: string[];
  notes: string;
  isPinned: boolean;
}

const toValues = (card: Card | undefined, holder: string): FormValues => ({
  bank: card?.bank ?? '',
  variant: card?.variant ?? '',
  type: card?.type ?? 'Credit',
  number: card?.number ?? '',
  expiry: card?.expiry ?? '',
  cvv: card?.cvv ?? '',
  holder: card?.holder ?? holder,
  network: card?.network ?? 'Unknown',
  color: card?.color ?? '',
  limit: card?.limit?.toString() ?? '',
  usedCredit: card?.usedCredit?.toString() ?? '',
  dueDateDay: card?.dueDateDay?.toString() ?? '',
  rewardPoints: card?.rewardPoints ? card.rewardPoints.toString() : '',
  pointValue: card?.pointValue?.toString() ?? '0.25',
  benefits: card?.benefits ?? [],
  notes: card?.notes ?? '',
  isPinned: card?.isPinned ?? false,
});

const formatExpiry = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

const amount = (text: string) => (text.trim() === '' ? undefined : Math.max(0, parseFloat(text) || 0));

type Errors = Partial<Record<'number' | 'expiry' | 'cvv' | 'bank' | 'variant' | 'holder' | 'dueDateDay', string>>;

function validate(v: FormValues): Errors {
  const errors: Errors = {};
  const month = parseInt(v.expiry.slice(0, 2), 10);
  const day = parseInt(v.dueDateDay, 10);
  if (!v.holder.trim()) errors.holder = 'Say whose card it is.';
  if (v.number.replace(/\D/g, '').length < 12) errors.number = 'This number looks too short.';
  if (!/^\d\d\/\d\d$/.test(v.expiry) || month < 1 || month > 12) errors.expiry = 'Use month and year, like 09/29.';
  if (!/^\d{3,4}$/.test(v.cvv)) errors.cvv = 'It has 3 or 4 digits.';
  if (!v.bank.trim()) errors.bank = 'Add the bank.';
  if (!v.variant.trim()) errors.variant = 'Add the card’s name.';
  if (v.type === 'Credit' && v.dueDateDay && !(day >= 1 && day <= 31)) errors.dueDateDay = 'Use a day from 1 to 31.';
  return errors;
}

export default function CardForm() {
  const { activeSheet, activeCardId, draftHolder, closeSheet } = useUiStore();
  const cards = useCardStore(s => s.cards);
  const { people } = usePeople();
  const isEdit = activeSheet === 'editCard';
  const card = isEdit ? cards.find(c => c.id === activeCardId) : undefined;

  return (
    <BottomSheet isOpen={activeSheet === 'addCard' || !!card} onClose={closeSheet} title={isEdit ? 'Edit card' : 'Add a card'}>
      <Form key={card?.id ?? 'new'} card={card} people={people} initial={toValues(card, draftHolder ?? people[0]?.name ?? '')} />
    </BottomSheet>
  );
}

function Form({ card, people, initial }: { card?: Card; people: Person[]; initial: FormValues }) {
  const { addCard, updateCard } = useCardStore();
  const { closeSheet, addToast } = useUiStore();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [elsewho, setElsewho] = useState(!people.length);
  const [benefit, setBenefit] = useState('');
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const details = useRef<HTMLDetailsElement>(null);

  const set = (change: Partial<FormValues>) => {
    setValues(v => ({ ...v, ...change }));
    setErrors(e => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in change))));
  };
  const setNumber = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 19);
    set({ number: formatCardNumber(digits), network: getCardNetwork(digits) });
  };

  const scan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    setScanning(true);
    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: await compressImage(file) }),
      });
      if (!res.ok) throw new Error(`Scan failed: ${res.status}`);
      const found = await res.json();
      const digits = (found.number ?? '').replace(/\D/g, '');
      // A printed name like "Neha Arora" belongs to Neha
      const first = personKey(found.holder).split(' ')[0];
      const holder = first && people.find(p => p.key === personKey(found.holder) || p.key.split(' ')[0] === first)?.name;
      set({
        ...(found.bank && { bank: found.bank }),
        ...(found.variant && { variant: found.variant }),
        ...(digits && { number: formatCardNumber(digits.slice(0, 19)), network: getCardNetwork(digits) }),
        ...(found.expiry && { expiry: formatExpiry(found.expiry) }),
        ...(found.network && found.network !== 'Unknown' && { network: found.network }),
        ...(holder && { holder }),
      });
      addToast('Check the details against the card', 'success');
    } catch (err) {
      console.error('[Scan Error]:', err);
      addToast('The photo couldn’t be read. Try again in better light, or type the details in.', 'error');
    } finally {
      setScanning(false);
      input.value = '';
    }
  };

  const addBenefit = () => {
    if (!benefit.trim()) return;
    set({ benefits: [...values.benefits, benefit.trim()] });
    setBenefit('');
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const [firstBad] = Object.keys(found);
    if (firstBad) {
      if (firstBad === 'dueDateDay' && details.current) details.current.open = true;
      form.current?.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }

    const isCredit = values.type === 'Credit';
    const data = {
      ...values,
      bank: values.bank.trim(),
      variant: values.variant.trim(),
      holder: values.holder.trim(),
      notes: values.notes.trim(),
      color: themeColor(values.color) ? values.color : values.bank.trim().toLowerCase(),
      // Something typed but not yet added still counts
      benefits: benefit.trim() ? [...values.benefits, benefit.trim()] : values.benefits,
      limit: isCredit ? amount(values.limit) : undefined,
      usedCredit: isCredit ? amount(values.usedCredit) : undefined,
      dueDateDay: isCredit && values.dueDateDay ? parseInt(values.dueDateDay, 10) : undefined,
      rewardPoints: Math.round(amount(values.rewardPoints) ?? 0),
      pointValue: amount(values.pointValue) ?? 0.25,
    };
    setSaving(true);
    try {
      if (card) {
        await updateCard({ ...card, ...data });
        addToast('Changes saved', 'success');
      } else {
        await addCard(data);
        const owner = people.find(p => p.key === personKey(data.holder));
        addToast(owner?.isSelf ? 'Saved to your cards' : `Saved to ${data.holder}’s cards`, 'success');
      }
      closeSheet();
    } catch (err) {
      console.error('[CardForm] Failed to save card:', err);
      addToast('The card wasn’t saved. Try again.', 'error');
      setSaving(false);
    }
  };

  const text = (name: keyof Errors) => ({
    name,
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });
  const error = (name: keyof Errors) => errors[name] && <span className="err block" id={`${name}-error`}>{errors[name]}</span>;

  return (
    <form className="sheet-in" ref={form} onSubmit={save} noValidate autoComplete="off">
      <CardVisual card={values} showFullNumber={values.number.length > 3} />

      {!card && (
        <>
          <label className={`btn alt full mt-4 focus-within:outline-2 ${scanning ? 'opacity-60' : 'cursor-pointer'}`}>
            <Icon name="cam" small />
            {scanning ? 'Reading the card…' : 'Scan instead'}
            <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={scan} disabled={scanning} />
          </label>
          <p className="dim mt-2 text-[15px]">The photo is sent to Google Gemini to be read. Typing it in keeps everything on this phone.</p>
        </>
      )}

      <div className="fld">Whose card is it?</div>
      <div className="-mt-2.5">
        <PersonChips
          people={people}
          selected={elsewho ? SOMEONE_ELSE : personKey(values.holder)}
          onSelect={key => {
            setElsewho(key === SOMEONE_ELSE);
            set({ holder: people.find(p => p.key === key)?.name ?? '' });
          }}
          label="Whose card is it?"
          after={{ key: SOMEONE_ELSE, label: 'Someone else' }}
        />
      </div>
      {elsewho && (
        <label className="fld">Their name<input {...text('holder')} value={values.holder} onChange={e => set({ holder: e.target.value })} maxLength={40} />{error('holder')}</label>
      )}

      <label className="fld">
        Card number
        <input {...text('number')} inputMode="numeric" placeholder="0000 0000 0000 0000" value={values.number} onChange={e => setNumber(e.target.value)} />
        {error('number')}
      </label>
      <div className="two">
        <label className="fld">
          Valid till
          <input {...text('expiry')} inputMode="numeric" placeholder="MM/YY" value={values.expiry} onChange={e => set({ expiry: formatExpiry(e.target.value) })} />
          {error('expiry')}
        </label>
        <label className="fld">
          CVV
          <input {...text('cvv')} inputMode="numeric" placeholder="123" value={values.cvv} onChange={e => set({ cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })} />
          {error('cvv')}
        </label>
      </div>
      <div className="two">
        <label className="fld">
          Bank
          <input {...text('bank')} list="banks" placeholder="HDFC" value={values.bank} onChange={e => set({ bank: e.target.value })} />
          {error('bank')}
        </label>
        <label className="fld">
          Card name
          <input {...text('variant')} placeholder="Infinia" value={values.variant} onChange={e => set({ variant: e.target.value })} />
          {error('variant')}
        </label>
      </div>
      <datalist id="banks">{BANKS.map(b => <option key={b} value={b} />)}</datalist>
      <div className="fld">Type</div>
      <div className="seg" role="group" aria-label="Type">
        {(['Credit', 'Debit'] as const).map(t => (
          <button key={t} type="button" aria-pressed={values.type === t} onClick={() => set({ type: t })}>{t}</button>
        ))}
      </div>

      <details className="det mt-3" ref={details}>
        <summary>{values.type === 'Credit' ? 'Bill, rewards and note' : 'Rewards and note'}<Icon name="right" small /></summary>
        {values.type === 'Credit' && (
          <>
            <div className="two">
              <label className="fld mt-0">Limit (₹)<input inputMode="numeric" placeholder="500000" value={values.limit} onChange={e => set({ limit: e.target.value.replace(/[^\d.]/g, '') })} /></label>
              <label className="fld mt-0">Used now (₹)<input inputMode="numeric" placeholder="12400" value={values.usedCredit} onChange={e => set({ usedCredit: e.target.value.replace(/[^\d.]/g, '') })} /></label>
            </div>
            <label className="fld">
              Bill is due on day
              <input {...text('dueDateDay')} inputMode="numeric" placeholder="15" value={values.dueDateDay} onChange={e => set({ dueDateDay: e.target.value.replace(/\D/g, '').slice(0, 2) })} />
              {error('dueDateDay')}
            </label>
          </>
        )}
        <div className="two">
          <label className="fld">Points<input inputMode="numeric" placeholder="0" value={values.rewardPoints} onChange={e => set({ rewardPoints: e.target.value.replace(/\D/g, '') })} /></label>
          <label className="fld">₹ per point<input inputMode="decimal" placeholder="0.25" value={values.pointValue} onChange={e => set({ pointValue: e.target.value.replace(/[^\d.]/g, '') })} /></label>
        </div>

        <label className="fld" htmlFor="benefit">Good for</label>
        <div className="write mt-1!">
          <input
            id="benefit"
            className="inp"
            placeholder="5% back on groceries"
            value={benefit}
            onChange={e => setBenefit(e.target.value)}
            onKeyDown={e => {
              if (e.key !== 'Enter') return;
              e.preventDefault();
              addBenefit();
            }}
          />
          <button type="button" className="btn alt sm" onClick={addBenefit}>Add</button>
        </div>
        {values.benefits.length > 0 && (
          <ul className="rows">
            {values.benefits.map((b, i) => (
              <li key={`${b}-${i}`} className="sp">
                <span>{b}</span>
                <button type="button" className="ib -mr-2.5" aria-label={`Remove “${b}”`} onClick={() => set({ benefits: values.benefits.filter((_, at) => at !== i) })}>
                  <Icon name="x" small />
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="dim mt-2 text-[15px]">“Which card” uses these to suggest a card.</p>

        <label className="fld">Note<textarea rows={2} placeholder="Whose phone gets the OTP?" value={values.notes} onChange={e => set({ notes: e.target.value })} /></label>

        <div className="fld">Colour</div>
        <div className="swatches" role="group" aria-label="Colour">
          <button type="button" className="swatch auto" aria-pressed={!themeColor(values.color)} onClick={() => set({ color: '' })}>Bank’s own</button>
          {PREMIUM_THEMES.map(t => (
            <button
              key={t.id}
              type="button"
              className="swatch"
              style={{ '--c': themeColor(t.value) } as React.CSSProperties}
              aria-label={t.name}
              aria-pressed={values.color === t.value}
              onClick={() => set({ color: t.value })}
            />
          ))}
        </div>
        <button type="button" className="set mt-4" role="switch" aria-checked={values.isPinned} onClick={() => set({ isPinned: !values.isPinned })}>
          <Icon name="pin" /><span>Pin to home</span><i className="sw" />
        </button>
      </details>

      <button className="btn full mt-5" disabled={saving}>{card ? 'Save changes' : 'Save card'}</button>
    </form>
  );
}
