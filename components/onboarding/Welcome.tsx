"use client";
import { useState } from 'react';
import { motion } from 'framer-motion';
import type { NewMember } from '../../store/familyStore';
import Figure from '../ui/Figure';
import { Wordmark } from '../ui/TijoriLogo';

const CHOICES = [
  { name: 'Papa', relation: 'Father', color: '#2b6f57', height: 0.97 },
  { name: 'Mummy', relation: 'Mother', color: '#dc9a2a', height: 0.9 },
  { name: 'Wife', relation: 'Wife', color: '#ad3a68', height: 0.93 },
  { name: 'Husband', relation: 'Husband', color: '#2f7480', height: 1 },
  { name: 'Son', relation: 'Son', color: '#bc5530', height: 0.6 },
  { name: 'Daughter', relation: 'Daughter', color: '#6d5aa8', height: 0.55 },
  { name: 'Dadi', relation: 'Grandmother', color: '#7a5a3c', height: 0.84 },
  { name: 'Dada', relation: 'Grandfather', color: '#4a6b7c', height: 0.9 },
];
const SELF_COLOR = '#3a4fa6';
const COVER = [
  { color: SELF_COLOR, height: 1 },
  { color: '#ad3a68', height: 0.93 },
  { color: '#dc9a2a', height: 0.86 },
  { color: '#bc5530', height: 0.6 },
];
const POP = { initial: { y: 18, opacity: 0 }, animate: { y: 0, opacity: 1 } };

export default function Welcome({ onDone }: { onDone: (family: NewMember[]) => void }) {
  const [started, setStarted] = useState(false);
  const [name, setName] = useState('');
  const [chosen, setChosen] = useState<string[]>([]);

  if (!started) {
    return (
      <section className="ob">
        <div className="hd"><Wordmark /></div>
        <div className="ob-stage">
          {COVER.map((f, i) => (
            <motion.div key={f.color} {...POP} transition={{ duration: 0.38, delay: i * 0.07, ease: [0.23, 1, 0.32, 1] }}>
              <Figure color={f.color} height={140 * f.height} />
            </motion.div>
          ))}
        </div>
        <h1 className="t1">The family’s cards, in one safe place</h1>
        <p className="mb-6">Locked with your PIN and stored only on this phone. There’s no account to make.</p>
        <button className="btn full" onClick={() => setStarted(true)}>Set up your family</button>
      </section>
    );
  }

  const family = chosen.flatMap(n => CHOICES.filter(c => c.name === n));
  const toggle = (n: string) => setChosen(chosen.includes(n) ? chosen.filter(x => x !== n) : [...chosen, n]);
  const finish = (e: React.FormEvent) => {
    e.preventDefault();
    onDone([
      { name: name.trim() || 'Me', relation: 'Self', color: SELF_COLOR },
      ...family.map(({ name, relation, color }) => ({ name, relation, color })),
    ]);
  };

  return (
    <form className="ob" onSubmit={finish}>
      <h1 className="t1">Who’s at home?</h1>
      <p>Tap everyone whose cards you look after. You can change names later.</p>
      <div className="ob-stage">
        <div><Figure color={SELF_COLOR} height={108} />{name.trim() || 'You'}</div>
        {family.map(f => (
          <motion.div key={f.name} {...POP} transition={{ duration: 0.38, ease: [0.23, 1, 0.32, 1] }}>
            <Figure color={f.color} height={108 * f.height} />{f.name}
          </motion.div>
        ))}
      </div>
      <label className="fld">
        Your name
        <input value={name} onChange={e => setName(e.target.value)} autoComplete="given-name" maxLength={40} />
      </label>
      <div className="ob-pick" role="group" aria-label="Family">
        {CHOICES.map(c => (
          <button key={c.name} type="button" className="chip" aria-pressed={chosen.includes(c.name)} onClick={() => toggle(c.name)}>
            {c.name}
          </button>
        ))}
      </div>
      <button className="btn full">{family.length ? 'Next' : 'Just me for now'}</button>
    </form>
  );
}
