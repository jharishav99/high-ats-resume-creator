import { Experience } from '@/types';
import { Field, TextInput, TextArea, MonthYearInput, SectionCard, AddButton, RemoveButton, ItemBox, Toggle } from './Field';

interface Props {
  experiences: Experience[];
  errors: Record<string, string>;
  onChange: (experiences: Experience[]) => void;
}

export default function ExperienceSection({ experiences, errors, onChange }: Props) {
  const addExperience = () => {
    onChange([
      ...experiences,
      {
        id: crypto.randomUUID(),
        company: '',
        title: '',
        location: '',
        startDate: '',
        endDate: '',
        currentlyWorking: false,
        description: '',
      },
    ]);
  };

  const update = (id: string, patch: Partial<Experience>) => {
    onChange(experiences.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  };

  return (
    <SectionCard
      title="Work Experience"
      subtitle="Optional — fresh graduates can skip this entirely."
      action={<AddButton onClick={addExperience} label="Add Experience" />}
    >
      {experiences.length === 0 && (
        <p className="text-sm text-ink-400 py-2">
          No experience added yet. This section is optional — internships, part-time roles, and full-time positions all count.
        </p>
      )}
      <div className="space-y-4">
        {experiences.map((exp, idx) => (
          <ItemBox key={exp.id}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-ink-500">Experience {idx + 1}</span>
              <RemoveButton onClick={() => onChange(experiences.filter((e) => e.id !== exp.id))} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Company Name" required>
                <TextInput value={exp.company} onChange={(v) => update(exp.id, { company: v })} placeholder="Google" />
              </Field>
              <Field label="Job Title">
                <TextInput value={exp.title} onChange={(v) => update(exp.id, { title: v })} placeholder="Software Engineer" />
              </Field>
              <Field label="Location (City, Country)" required error={errors[`exp-location-${exp.id}`]}>
                <TextInput value={exp.location} onChange={(v) => update(exp.id, { location: v })} placeholder="Mountain View, USA" error={!!errors[`exp-location-${exp.id}`]} />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Start Date" required>
                  <MonthYearInput value={exp.startDate} onChange={(v) => update(exp.id, { startDate: v })} />
                </Field>
                {!exp.currentlyWorking && (
                  <Field label="End Date" required error={errors[`exp-end-${exp.id}`]}>
                    <MonthYearInput value={exp.endDate} onChange={(v) => update(exp.id, { endDate: v })} />
                  </Field>
                )}
              </div>
            </div>
            <Toggle
              checked={exp.currentlyWorking}
              onChange={(v) => update(exp.id, { currentlyWorking: v, endDate: v ? '' : exp.endDate })}
              label="I currently work here"
            />
            <Field label="Responsibilities & Achievements" required hint="One bullet per line. Include technologies used and any measurable outcomes.">
              <TextArea
                value={exp.description}
                onChange={(v) => update(exp.id, { description: v })}
                placeholder={'Built a data pipeline processing 2M events/day using Kafka and Spark\nReduced API latency by 40% by introducing Redis caching'}
                rows={4}
              />
            </Field>
          </ItemBox>
        ))}
      </div>
      {experiences.length > 0 && (
        <div className="mt-3">
          <AddButton onClick={addExperience} label="Add Another Experience" />
        </div>
      )}
      {Object.keys(errors).some((k) => k.startsWith('exp-')) && experiences.length === 0 && (
        <p className="text-xs text-red-600">Please fix the highlighted fields above.</p>
      )}
    </SectionCard>
  );
}
