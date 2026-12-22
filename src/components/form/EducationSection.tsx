import { Education } from '@/types';
import { Field, TextInput, MonthYearInput, SectionCard } from './Field';

interface Props {
  education: Education;
  errors: Record<string, string>;
  onChange: (patch: Partial<Education>) => void;
}

export default function EducationSection({ education, errors, onChange }: Props) {
  return (
    <SectionCard title="Education" subtitle="Your highest or most relevant qualification.">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="University / Institution" required error={errors.institution}>
          <TextInput value={education.institution} onChange={(v) => onChange({ institution: v })} placeholder="Massachusetts Institute of Technology" error={!!errors.institution} />
        </Field>
        <Field label="Degree" required error={errors.degree}>
          <TextInput value={education.degree} onChange={(v) => onChange({ degree: v })} placeholder="B.Tech / B.E. / M.S. / B.Sc." error={!!errors.degree} />
        </Field>
        <Field label="Major / Specialization" required error={errors.major}>
          <TextInput value={education.major} onChange={(v) => onChange({ major: v })} placeholder="Computer Science" error={!!errors.major} />
        </Field>
        <Field label="Graduation Date" required error={errors.graduationDate}>
          <MonthYearInput value={education.graduationDate} onChange={(v) => onChange({ graduationDate: v })} />
        </Field>
        <Field label="CGPA / GPA (optional)">
          <TextInput value={education.cgpa} onChange={(v) => onChange({ cgpa: v })} placeholder="3.8 / 4.0" />
        </Field>
        <Field label="Location (optional)">
          <TextInput value={education.location} onChange={(v) => onChange({ location: v })} placeholder="Cambridge, USA" />
        </Field>
      </div>
    </SectionCard>
  );
}
