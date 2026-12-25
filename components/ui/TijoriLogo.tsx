import { FIGURE_PATH } from './Figure';

const TILES = {
  plum: { tile: '#421238', adult: '#ffffff', child: '#f3b73b' },
  gold: { tile: '#f3b73b', adult: '#421238', child: '#421238' },
};

/** Each figure stands on y=77: [centre x, height]. */
const FAMILY = [
  { x: 27.5, h: 54, who: 'adult' },
  { x: 51, h: 33, who: 'child' },
  { x: 73.5, h: 46, who: 'adult' },
] as const;

/** "The family": three keyholes, three people. Keep in step with app/icon.svg. */
export default function TijoriLogo({ size = 32, tile = 'plum' }: { size?: number; tile?: keyof typeof TILES }) {
  const colors = TILES[tile];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Tijori" className="shrink-0">
      <rect width="100" height="100" rx="23" fill={colors.tile} />
      {FAMILY.map(({ x, h, who }) => (
        <g key={x} transform={`translate(${x - (14 * h) / 60} ${77 - h}) scale(${h / 60})`} fill={colors[who]}>
          {FIGURE_PATH}
        </g>
      ))}
    </svg>
  );
}

/** The three dots of i, j, i are three heads. */
export function Wordmark() {
  return (
    <svg className="wm" viewBox="40 -745 2175 950" role="img" aria-label="Tijori">
      <g transform="scale(1 -1)" fill="currentColor"><path d="M309 -15Q149 -15 102 25Q54 65 54 155V599Q65 602 86 606Q106 609 129 609Q178 609 200 592Q222 575 222 529V475H353Q359 465 364 448Q370 431 370 411Q370 376 354 360Q339 345 313 345H222V167Q222 142 238 130Q255 119 285 119Q300 119 316 122Q332 124 344 128Q353 118 360 104Q366 90 366 71Q366 34 338 10Q309 -15 237 -15Z"/><path transform="translate(397)" d="M56 72V484Q67 487 88 490Q108 493 132 493Q182 493 204 476Q226 460 226 413V1Q215 -2 194 -5Q174 -8 150 -8Q101 -8 78 9Q56 26 56 72Z"/><path transform="translate(679)" d="M-7 -98Q17 -86 32 -71Q47 -56 54 -36Q61 -16 61 11V484Q72 487 92 490Q113 493 137 493Q187 493 209 476Q231 460 231 413V-5Q231 -70 212 -111Q192 -152 160 -172Q127 -191 88 -191Q45 -191 20 -164Q-6 -138 -7 -98Z"/><path transform="translate(966)" d="M555 243Q555 163 523 105Q490 47 432 16Q373 -16 293 -16Q214 -16 155 15Q96 46 64 104Q31 162 31 243Q31 322 64 380Q97 438 156 470Q215 501 293 501Q372 501 431 469Q489 437 522 379Q555 321 555 243ZM293 368Q252 368 228 336Q205 303 205 243Q205 181 228 149Q251 117 293 117Q335 117 358 150Q381 182 381 243Q381 302 358 335Q334 368 293 368Z" fillRule="evenodd"/><path transform="translate(1552)" d="M52 72V369Q52 398 68 420Q83 441 108 457Q143 478 190 489Q237 500 287 500Q396 500 396 423Q396 405 391 390Q386 374 379 363Q369 365 355 366Q341 367 324 367Q299 367 271 361Q243 355 222 343V1Q211 -2 190 -5Q170 -8 146 -8Q97 -8 74 9Q52 26 52 72Z"/><path transform="translate(1963)" d="M56 72V484Q67 487 88 490Q108 493 132 493Q182 493 204 476Q226 460 226 413V1Q215 -2 194 -5Q174 -8 150 -8Q101 -8 78 9Q56 26 56 72Z"/></g>
      <g fill="#e0a02a">
        <circle cx="538" cy="-628" r="102" />
        <circle cx="825" cy="-628" r="102" />
        <circle cx="2104" cy="-628" r="102" />
      </g>
    </svg>
  );
}
