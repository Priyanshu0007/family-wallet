export const rupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export const shortRupees = (n: number) => (n >= 100_000 ? `₹${+(n / 100_000).toFixed(2)} lakh` : rupees(n));

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
