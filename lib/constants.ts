export const BANKS = ['HDFC', 'SBI', 'ICICI', 'Axis', 'Kotak', 'Yes Bank', 'IDFC', 'PNB', 'BOB', 'Canara'];

export type CardShape = 'arc' | 'bars' | 'band' | 'peak' | 'ring';

/** One colour and one quiet shape per bank, so cards are easy to tell apart. */
const BANK_STYLES: Record<string, { color: string; shape: CardShape }> = {
  hdfc: { color: '#1c3566', shape: 'arc' },
  sbi: { color: '#1d5c93', shape: 'bars' },
  icici: { color: '#7b2b3a', shape: 'band' },
  axis: { color: '#671f48', shape: 'peak' },
  kotak: { color: '#9a2c36', shape: 'ring' },
  yes: { color: '#234f8a', shape: 'band' },
  idfc: { color: '#5b2438', shape: 'arc' },
  pnb: { color: '#70293f', shape: 'ring' },
  bob: { color: '#a4502c', shape: 'arc' },
  canara: { color: '#1b5f73', shape: 'peak' },
};
const DEFAULT_STYLE = { color: '#4a3d48', shape: 'arc' as CardShape };

/**
 * Colours a user can pick instead of the bank's. `value` is what is stored on the card: it keeps the
 * original gradient strings, so cards and backups made before the redesign still open correctly.
 */
export const PREMIUM_THEMES = [
  { id: 'obsidian', name: 'Black', value: 'from-[#141419] via-[#242430] to-[#0f0f13]' },
  { id: 'sapphire', name: 'Blue', value: 'from-[#0b1b3d] via-[#1c356b] to-[#0a142c]' },
  { id: 'emerald', name: 'Green', value: 'from-[#09291b] via-[#134d35] to-[#081811]' },
  { id: 'ruby', name: 'Red', value: 'from-[#360a0d] via-[#5c1318] to-[#210608]' },
  { id: 'gold', name: 'Brown', value: 'from-[#2e1d0c] via-[#4d3215] to-[#1a1005]' },
  { id: 'amethyst', name: 'Purple', value: 'from-[#220c30] via-[#3f185c] to-[#150720]' },
  { id: 'silver', name: 'Grey', value: 'from-[#3c3c43] via-[#575764] to-[#2c2c33]' },
  { id: 'sunset', name: 'Wine', value: 'from-[#3b122d] via-[#631c3e] to-[#240b1b]' },
];

/** The solid colour a stored gradient stands for: its middle stop. */
export const themeColor = (value: string) => value.match(/via-\[(#[0-9a-f]{6})\]/i)?.[1];

export function getCardStyle(bank: string, color?: string) {
  const style = BANK_STYLES[bank.trim().toLowerCase().split(' ')[0]] ?? DEFAULT_STYLE;
  return { shape: style.shape, color: (color && themeColor(color)) || style.color };
}
