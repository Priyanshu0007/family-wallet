"use client";
import { useUiStore } from '../../store/uiStore';
import Icon from '../ui/Icon';
import { Wordmark } from '../ui/TijoriLogo';

export default function Header() {
  const setTab = useUiStore(s => s.setTab);
  return (
    <div className="hd top">
      <Wordmark />
      <button className="ib" onClick={() => setTab('family')} aria-label="Family and settings">
        <Icon name="fam" />
      </button>
    </div>
  );
}
