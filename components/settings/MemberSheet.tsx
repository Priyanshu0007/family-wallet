"use client";
import { useState } from 'react';
import { useCardStore } from '../../store/cardStore';
import { useFamilyStore } from '../../store/familyStore';
import { useUiStore } from '../../store/uiStore';
import { plural } from '../../lib/format';
import { cardsOf, PEOPLE_COLORS, personKey, type Person } from '../../lib/people';
import { usePeople } from '../../lib/usePeople';
import BottomSheet from '../ui/BottomSheet';
import Confirm from '../ui/Confirm';
import Figure from '../ui/Figure';
import Icon from '../ui/Icon';

const RELATIONS = ['Self', 'Wife', 'Husband', 'Father', 'Mother', 'Son', 'Daughter', 'Brother', 'Sister', 'Grandmother', 'Grandfather'];

/** `person` is who to edit, 'new' to add someone, or null when closed. */
export default function MemberSheet({ person, onClose }: { person: Person | 'new' | null; onClose: () => void }) {
  const existing = person === 'new' ? undefined : person ?? undefined;
  return (
    <BottomSheet isOpen={!!person} onClose={onClose} title={existing?.member ? `Edit ${existing.name}` : 'Add someone'}>
      <MemberForm key={existing?.key ?? 'new'} person={existing} onClose={onClose} />
    </BottomSheet>
  );
}

function MemberForm({ person, onClose }: { person?: Person; onClose: () => void }) {
  const { members, addMember, updateMember, deleteMember } = useFamilyStore();
  const cards = useCardStore(s => s.cards);
  const addToast = useUiStore(s => s.addToast);
  const { people } = usePeople();
  const member = person?.member;

  const unused = PEOPLE_COLORS.find(c => !people.some(p => p.color === c.value)) ?? PEOPLE_COLORS[0];
  const [name, setName] = useState(person?.name ?? '');
  const [relation, setRelation] = useState(member?.relation ?? '');
  const [color, setColor] = useState(person?.color ?? unused.value);
  const [error, setError] = useState('');
  const [removing, setRemoving] = useState(false);
  const cardCount = person ? cardsOf(person, cards).length : 0;
  // Someone may already have a colour from before these were the choices
  const colors = PEOPLE_COLORS.some(c => c.value === color) || !person ? PEOPLE_COLORS : [{ name: 'Current', value: person.color }, ...PEOPLE_COLORS];

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return setError('Add a name.');
    if (members.some(m => m.id !== member?.id && personKey(m.name) === personKey(clean))) {
      return setError(`There’s already a ${clean} in the family.`);
    }
    try {
      const details = { name: clean, relation: relation.trim(), color };
      if (member) await updateMember({ ...member, ...details });
      else await addMember(details);
      addToast(member ? 'Changes saved' : `${clean} added to the family`, 'success');
      onClose();
    } catch (err) {
      console.error('[MemberSheet] Failed to save:', err);
      setError('That wasn’t saved. Try again.');
    }
  };

  const remove = async () => {
    if (!member) return;
    await deleteMember(member.id);
    addToast(`${member.name} removed`, 'success');
    onClose();
  };

  return (
    <form className="sheet-in" onSubmit={save}>
      <div className="mb-1 grid h-28 place-items-center"><Figure color={color} height={104} /></div>
      <label className="fld">
        Name
        <input value={name} aria-invalid={!!error} aria-describedby="member-error" onChange={e => { setName(e.target.value); setError(''); }} maxLength={40} />
        <span className="err block" id="member-error" role="alert">{error}</span>
      </label>
      <label className="fld mt-1!">
        Relation
        <input list="relations" placeholder="Mother" value={relation} onChange={e => setRelation(e.target.value)} maxLength={40} />
      </label>
      <datalist id="relations">{RELATIONS.map(r => <option key={r} value={r} />)}</datalist>
      <div className="fld">Colour</div>
      <div className="swatches" role="group" aria-label="Colour">
        {colors.map(c => (
          <button key={c.name} type="button" className="swatch" style={{ '--c': c.value } as React.CSSProperties} aria-label={c.name} aria-pressed={color === c.value} onClick={() => setColor(c.value)} />
        ))}
      </div>
      <button className="btn full mt-7">{member ? 'Save changes' : 'Add to the family'}</button>
      {member && (cardCount > 0 ? (
        <p className="dim mt-5 text-[15px]">To remove {member.name}, first remove or hand over their {plural(cardCount, 'card')}.</p>
      ) : removing ? (
        <Confirm message={`Remove ${member.name} from the family?`} action={`Remove ${member.name}`} cancel="Go back" onConfirm={remove} onCancel={() => setRemoving(false)} />
      ) : (
        <button type="button" className="set mt-3 text-warn" onClick={() => setRemoving(true)}><Icon name="bin" /><span>Remove {member.name}</span></button>
      ))}
    </form>
  );
}
