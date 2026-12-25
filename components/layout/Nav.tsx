"use client";
import { useUiStore, type Tab } from '../../store/uiStore';
import Icon, { type IconName } from '../ui/Icon';
import { Wordmark } from '../ui/TijoriLogo';

const TABS: { id: Tab; icon: IconName; label: string }[] = [
  { id: 'home', icon: 'home', label: 'Home' },
  { id: 'cards', icon: 'cards', label: 'Cards' },
  { id: 'ask', icon: 'ask', label: 'Which card' },
  { id: 'money', icon: 'money', label: 'Money' },
];

/** Tabs along the bottom on a phone, a side column on a laptop. */
export default function Nav() {
  const { tab, setTab, openAddCard } = useUiStore();
  return (
    <nav className="nav" aria-label="Main">
      <Wordmark />
      {TABS.map(t => (
        <button key={t.id} className="tab" aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
          <Icon name={t.icon} />
          {t.label}
        </button>
      ))}
      <button className="btn sm nav-add" onClick={() => openAddCard()}>
        <Icon name="plus" small />
        Add a card
      </button>
    </nav>
  );
}
