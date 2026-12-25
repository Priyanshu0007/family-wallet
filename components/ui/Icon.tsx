const PATHS = {
  home: <><path d="M5 21V10a7 7 0 0 1 14 0v11"/><path d="M3 21h18M14.5 14v1.5"/></>,
  ask: <><rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10.5h18M7 15h3"/></>,
  money: <><circle cx="12" cy="12" r="9"/><path d="M8.5 7.5h7M8.5 11h7M9 7.5c5.5 0 5.5 6 0 6l5 4.5"/></>,
  fam: <><circle cx="8" cy="7" r="3"/><path d="M6.5 10 4.5 20h7l-2-10"/><circle cx="17" cy="11" r="2.3"/><path d="m16 13-1.3 7h4.6L18 13"/></>,
  cards: <><rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M5.5 4.5h13M3 12.5h18"/></>,
  search: <><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  back: <><path d="M19 12H5M11 6l-6 6 6 6"/></>,
  x: <><path d="M6 6l12 12M18 6 6 18"/></>,
  copy: <><rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/></>,
  say: <><path d="M4 9.5v5h3.5L13 19V5L7.5 9.5Z"/><path d="M16.5 9a4.5 4.5 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></>,
  pin: <><path d="M12 3.5 14.6 9l6 .7-4.4 4.1 1.2 5.9L12 16.8l-5.4 2.9 1.2-5.9L3.4 9.7l6-.7Z"/></>,
  lock: <><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></>,
  key: <><circle cx="8" cy="8" r="4.5"/><path d="m11.5 11.5 8 8M16 16l2.5-2.5"/></>,
  time: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/></>,
  down: <><path d="M12 4v11M7 11l5 5 5-5M4.5 20h15"/></>,
  up: <><path d="M12 16V5M7 9l5-5 5 5M4.5 20h15"/></>,
  bin: <><path d="M4.5 7h15M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></>,
  big: <><path d="m3 19 5.5-14L14 19M5 14.5h7M15.5 19l3-7.5 3 7.5M16.5 16.5h4"/></>,
  cam: <><path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4Z"/><circle cx="12" cy="13" r="3.5"/></>,
  right: <><path d="m9.5 6 6 6-6 6"/></>,
  edit: <><path d="m4 20 1-4.5L16.5 4 20 7.5 8.5 19Z"/></>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7"/></>,
  stop: <rect x="7" y="7" width="10" height="10" rx="2"/>,
  tick: <path d="m6 12.5 4 4 8-9"/>,
};

export type IconName = keyof typeof PATHS;

export default function Icon({ name, small = false }: { name: IconName; small?: boolean }) {
  return (
    <svg className={small ? 'ic s' : 'ic'} viewBox="0 0 24 24" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
