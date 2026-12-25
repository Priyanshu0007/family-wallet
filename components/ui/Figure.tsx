import type { CSSProperties } from 'react';

/** The Tijori keyhole: a round head and a flared body, 28 x 60 units. */
export const FIGURE_PATH = (
  <>
    <circle cx="14" cy="11.5" r="11.5" />
    <path d="M9.2 17h9.6l7.7 37.6Q27.5 60 22.4 60H5.6Q.5 60 1.5 54.6Z" />
  </>
);

interface FigureProps {
  /** Omit to inherit the text colour. A given colour is lightened in dark mode. */
  color?: string;
  height?: number;
}

export default function Figure({ color, height }: FigureProps) {
  const style = {
    ...(color && { '--c': color }),
    ...(height && { '--h': `${height}px` }),
  } as CSSProperties;
  return (
    <svg className={color ? 'fig tint' : 'fig'} viewBox="0 0 28 60" aria-hidden="true" style={style}>
      {FIGURE_PATH}
    </svg>
  );
}
