"use client";
import { useEffect, useEffectEvent, type Ref } from 'react';
import { motion } from 'framer-motion';
import Figure from '../ui/Figure';
import Icon from '../ui/Icon';
import TijoriLogo from '../ui/TijoriLogo';

interface PinGateProps {
  title: string;
  hint: string;
  pin: string;
  onChange: (pin: string) => void;
  /** Shown under the figures, which shake whenever this changes to something new. */
  message?: string;
  disabled?: boolean;
  /** Replaces the keypad, for example while locked out. */
  instead?: React.ReactNode;
  children?: React.ReactNode;
  ref?: Ref<HTMLElement>;
}

const HEIGHTS = [24, 22, 24, 20, 15, 22];
const SWING = { duration: 0.82, ease: [0.77, 0, 0.175, 1] as const };

/** A plum front door with a keypad. When it leaves, both halves swing open. */
export default function PinGate({ title, hint, pin, onChange, message = '', disabled = false, instead, children, ref }: PinGateProps) {
  const blocked = disabled || !!instead;
  const press = (digit: string) => {
    if (!blocked && pin.length < 6) onChange(pin + digit);
  };
  const erase = () => {
    if (!blocked) onChange(pin.slice(0, -1));
  };

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^\d$/.test(e.key)) press(e.key);
    if (e.key === 'Backspace') erase();
  });
  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKey(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  return (
    <section ref={ref} tabIndex={-1} className="lock outline-none" aria-label={title}>
      {([-1, 1] as const).map(side => (
        <motion.div
          key={side}
          className={side < 0 ? 'gate l' : 'gate r'}
          style={{ originX: side < 0 ? 0 : 1 }}
          initial={{ rotateY: side * -86 }}
          animate={{ rotateY: 0 }}
          exit={{ rotateY: side * -86 }}
          transition={SWING}
        />
      ))}
      <motion.div
        className="lock-in"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: 0.5, duration: 0.25 } }}
        exit={{ opacity: 0, transition: { duration: 0.16 } }}
      >
        <TijoriLogo size={64} tile="gold" />
        <h1>{title}</h1>
        <p>{hint}</p>
        {instead ?? (
          <>
            <motion.div
              key={message}
              className="pins"
              role="img"
              aria-label={`${pin.length} of 6 digits entered`}
              animate={message ? { x: [0, -9, 9, -6, 6, 0] } : undefined}
              transition={{ duration: 0.36 }}
            >
              {HEIGHTS.map((h, i) => (
                <span key={i} className={i < pin.length ? 'on' : undefined}>
                  <Figure height={h} />
                </span>
              ))}
            </motion.div>
            <p className="msg" role="alert">{message}</p>
            <div className="pad">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
                <button key={d} type="button" disabled={disabled} onClick={() => press(d)}>{d}</button>
              ))}
              <span />
              <button type="button" disabled={disabled} onClick={() => press('0')}>0</button>
              <button type="button" disabled={disabled} onClick={erase} aria-label="Delete last digit"><Icon name="back" /></button>
            </div>
          </>
        )}
        {children}
      </motion.div>
    </section>
  );
}
