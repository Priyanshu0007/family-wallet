/** Clip shapes for a person's page growing out of, and shrinking back into, their door. */
export const FULL_SHAPE = 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)';

/** The doorway's outline, measured inside #main. */
export function doorShape(door: HTMLElement): string | undefined {
  const main = document.getElementById('main')?.getBoundingClientRect();
  const way = door.querySelector('.way')?.getBoundingClientRect();
  if (!main || !way) return;
  const r = way.width / 2;
  return `inset(${way.top - main.top}px ${main.right - way.right}px ${main.bottom - way.bottom}px ${way.left - main.left}px round ${r}px ${r}px 10px 10px)`;
}
