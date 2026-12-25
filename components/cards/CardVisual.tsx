import type { CSSProperties } from 'react';
import type { Card } from '../../store/db';
import { formatCardNumber, getExpiryStatus, lastFour } from '../../lib/cardUtils';
import { getCardStyle, type CardShape } from '../../lib/constants';

const ART: Record<CardShape, React.ReactNode> = {
  arc: <path d="M160 0v72A72 72 0 0 1 88 0z" />,
  bars: <path d="M112 101V64h16v37zM132 101V34h16v67zM152 101V6h8v95z" />,
  band: <path d="M92 101 134 0h26v101z" />,
  peak: <path d="M160 14v87H73z" />,
  ring: <circle cx="138" cy="34" r="46" />,
};

function Network({ name }: { name: string }) {
  if (name === 'Mastercard') {
    return (
      <svg viewBox="0 0 44 28" role="img" aria-label="Mastercard">
        <circle cx="14" cy="14" r="13" fill="#fff" opacity=".85" />
        <circle cx="30" cy="14" r="13" fill="#fff" opacity=".5" />
      </svg>
    );
  }
  if (name === 'Unknown') return null;
  return <>{name === 'RuPay' ? name : name.toUpperCase()}</>;
}

type Face = Pick<Card, 'bank' | 'variant' | 'type' | 'number' | 'expiry' | 'holder' | 'network' | 'color'>;

interface CardVisualProps {
  card: Face;
  showFullNumber?: boolean;
  /** Just the bank and its colour, for lists. */
  mini?: boolean;
}

export default function CardVisual({ card, showFullNumber = false, mini = false }: CardVisualProps) {
  const { color, shape } = getCardStyle(card.bank, card.color);
  const expired = getExpiryStatus(card.expiry) === 'expired';
  return (
    <span className={`cf ${mini ? 'mini' : ''} ${expired ? 'gone' : ''}`} style={{ '--a': color } as CSSProperties}>
      <svg className="cf-art" viewBox="0 0 160 101" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">{ART[shape]}</svg>
      <span className="cf-bank">{card.bank || 'Bank'}</span>
      {!mini && (
        <>
          <span className="cf-var">{card.variant}{card.type === 'Debit' && ' debit'}</span>
          <span className="cf-num">{showFullNumber ? formatCardNumber(card.number) : `•••• ${lastFour(card.number)}`}</span>
          <span className="cf-own">{card.holder}</span>
          <span className="cf-exp">{card.expiry}</span>
          <span className="cf-net"><Network name={card.network} /></span>
        </>
      )}
    </span>
  );
}

export function CardBack({ card, cvv }: { card: Face; cvv?: string }) {
  const { color } = getCardStyle(card.bank, card.color);
  return (
    <span className="cf back" style={{ '--a': color } as CSSProperties}>
      <span className="cf-strip" />
      <span className="cf-lab">CVV</span>
      <span className="cf-cvv">{cvv}</span>
    </span>
  );
}
