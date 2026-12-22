import { Field, TextInput, SectionCard } from './Field';
import { PersonalInfo } from '@/types';

interface Props {
  personal: PersonalInfo;
  errors: Record<string, string>;
  onChange: (patch: Partial<PersonalInfo>) => void;
}

export default function PersonalSection({ personal, errors, onChange }: Props) {
  return (
    <SectionCard title="Personal Information" subtitle="Contact details recruiters and ATS parsers look for first.">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Full Name" required error={errors.fullName}>
          <TextInput value={personal.fullName} onChange={(v) => onChange({ fullName: v })} placeholder="Ada Lovelace" error={!!errors.fullName} />
        </Field>
        <Field label="Email" required error={errors.email}>
          <TextInput value={personal.email} onChange={(v) => onChange({ email: v })} placeholder="ada@example.com" type="email" error={!!errors.email} />
        </Field>
        <Field label="Phone (with country code)" required error={errors.phone}>
          <TextInput value={personal.phone} onChange={(v) => onChange({ phone: v })} placeholder="+1 555 123 4567" error={!!errors.phone} />
        </Field>
        <Field label="LinkedIn URL" error={errors.linkedin}>
          <TextInput value={personal.linkedin} onChange={(v) => onChange({ linkedin: v })} placeholder="linkedin.com/in/ada" error={!!errors.linkedin} />
        </Field>
        <Field label="GitHub URL" error={errors.github}>
          <TextInput value={personal.github} onChange={(v) => onChange({ github: v })} placeholder="github.com/ada" error={!!errors.github} />
        </Field>
        <Field label="Portfolio URL (optional)" error={errors.portfolio}>
          <TextInput value={personal.portfolio} onChange={(v) => onChange({ portfolio: v })} placeholder="ada.dev" error={!!errors.portfolio} />
        </Field>
      </div>
    </SectionCard>
  );
}
