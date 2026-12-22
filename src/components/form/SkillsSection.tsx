import { SkillCategoryId, skillCategoryLabels } from '@/types';
import { Field, SectionCard } from './Field';
import { X } from 'lucide-react';

interface Props {
  skills: Record<SkillCategoryId, string[]>;
  errors: Record<string, string>;
  onChange: (category: SkillCategoryId, skills: string[]) => void;
}

function SkillChips({ skills, onRemove }: { skills: string[]; onRemove: (s: string) => void }) {
  if (!skills.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {skills.map((s) => (
        <span key={s} className="inline-flex items-center gap-1 rounded-full border border-ink-200 bg-white py-0.5 pl-2.5 pr-1 text-xs font-medium text-ink-700">
          {s}
          <button onClick={() => onRemove(s)} className="rounded-full p-0.5 text-ink-400 hover:bg-ink-100 hover:text-ink-700 transition-colors" aria-label={`Remove ${s}`}>
            <X size={12} />
          </button>
        </span>
      ))}
    </div>
  );
}

function CategoryInput({ label, skills, onAdd, onRemove, error }: {
  label: string;
  skills: string[];
  onAdd: (s: string) => void;
  onRemove: (s: string) => void;
  error?: string;
}) {
  return (
    <Field label={label} error={error}>
      <input
        type="text"
        placeholder={skills.length ? 'Add another…' : 'Type a skill and press Enter'}
        className="field-input"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const v = (e.target as HTMLInputElement).value.trim().replace(/,+$/, '');
            if (v) onAdd(v);
            (e.target as HTMLInputElement).value = '';
          } else if (e.key === 'Backspace' && (e.target as HTMLInputElement).value === '' && skills.length) {
            onRemove(skills[skills.length - 1]);
          }
        }}
        onBlur={(e) => {
          const v = e.target.value.trim().replace(/,+$/, '');
          if (v) onAdd(v);
          e.target.value = '';
        }}
      />
      <SkillChips skills={skills} onRemove={onRemove} />
    </Field>
  );
}

export default function SkillsSection({ skills, errors, onChange }: Props) {
  const add = (cat: SkillCategoryId) => (s: string) => {
    const trimmed = s.trim();
    if (!trimmed) return;
    if (skills[cat].some((x) => x.toLowerCase() === trimmed.toLowerCase())) return;
    onChange(cat, [...skills[cat], trimmed]);
  };
  const remove = (cat: SkillCategoryId) => (s: string) => {
    onChange(cat, skills[cat].filter((x) => x !== s));
  };

  const categories: SkillCategoryId[] = ['languages', 'frameworks', 'databases', 'cloud', 'tools', 'other'];

  return (
    <SectionCard title="Technical Skills" subtitle="Press Enter or comma after each skill. These feed directly into keyword matching.">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {categories.map((cat) => (
          <CategoryInput
            key={cat}
            label={skillCategoryLabels[cat]}
            skills={skills[cat]}
            onAdd={add(cat)}
            onRemove={remove(cat)}
            error={cat === 'languages' ? errors.skills : undefined}
          />
        ))}
      </div>
    </SectionCard>
  );
}
