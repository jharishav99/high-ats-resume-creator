import { Project } from '@/types';
import { Field, TextInput, TextArea, SectionCard, AddButton, RemoveButton, ItemBox } from './Field';

interface Props {
  projects: Project[];
  errors: Record<string, string>;
  onChange: (projects: Project[]) => void;
}

export default function ProjectsSection({ projects, errors, onChange }: Props) {
  const addProject = () => {
    onChange([
      ...projects,
      { id: crypto.randomUUID(), name: '', techStack: '', url: '', description: '', contributions: '', results: '' },
    ]);
  };

  const update = (id: string, patch: Partial<Project>) => {
    onChange(projects.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  return (
    <SectionCard
      title="Projects"
      subtitle="Required — at least one project. This is where freshers can shine."
      action={<AddButton onClick={addProject} label="Add Project" />}
    >
      {projects.length === 0 && (
        <p className="text-sm text-ink-400 py-2">Add your first project below — personal, academic, and open-source projects all count.</p>
      )}
      <div className="space-y-4">
        {projects.map((proj, idx) => (
          <ItemBox key={proj.id}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-ink-500">Project {idx + 1}</span>
              <RemoveButton onClick={() => onChange(projects.filter((p) => p.id !== proj.id))} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Project Name" required error={errors[`proj-name-${proj.id}`]}>
                <TextInput value={proj.name} onChange={(v) => update(proj.id, { name: v })} placeholder="Distributed URL Shortener" error={!!errors[`proj-name-${proj.id}`]} />
              </Field>
              <Field label="Technologies / Tech Stack">
                <TextInput value={proj.techStack} onChange={(v) => update(proj.id, { techStack: v })} placeholder="Go, PostgreSQL, Redis, Docker" />
              </Field>
            </div>
            <Field label="Project URL / GitHub URL (optional)" error={errors[`proj-url-${proj.id}`]}>
              <TextInput value={proj.url} onChange={(v) => update(proj.id, { url: v })} placeholder="github.com/you/project" error={!!errors[`proj-url-${proj.id}`]} />
            </Field>
            <Field label="Project Description" required hint="What it does and why it exists. One bullet per line.">
              <TextArea
                value={proj.description}
                onChange={(v) => update(proj.id, { description: v })}
                placeholder={'Shortens URLs with collision-resistant IDs and serves 30k redirects/day'}
                rows={3}
              />
            </Field>
            <Field label="Key Contributions" hint="What you personally built, designed, or solved.">
              <TextArea
                value={proj.contributions}
                onChange={(v) => update(proj.id, { contributions: v })}
                placeholder={'Designed the ID generation scheme using base62 encoding\nImplemented caching layer cutting lookup time to under 10ms'}
                rows={3}
              />
            </Field>
            <Field label="Measurable Results (optional)" hint="Only real numbers you can stand behind — never invent these.">
              <TextArea
                value={proj.results}
                onChange={(v) => update(proj.id, { results: v })}
                placeholder={'Handles 30,000 redirects daily with 99.9% uptime'}
                rows={2}
              />
            </Field>
          </ItemBox>
        ))}
      </div>
      {projects.length > 0 && (
        <div className="mt-3">
          <AddButton onClick={addProject} label="Add Another Project" />
        </div>
      )}
    </SectionCard>
  );
}
