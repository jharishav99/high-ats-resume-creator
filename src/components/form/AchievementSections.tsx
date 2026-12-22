import { Certification, Publication } from '@/types';
import { Field, TextInput, MonthYearInput, SectionCard, AddButton, RemoveButton, ItemBox } from './Field';

export function CertificationsSection({ certifications, onChange }: {
  certifications: Certification[];
  onChange: (c: Certification[]) => void;
}) {
  const add = () => {
    onChange([...certifications, { id: crypto.randomUUID(), name: '', issuer: '', issueDate: '', credentialUrl: '' }]);
  };
  const update = (id: string, patch: Partial<Certification>) => {
    onChange(certifications.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  return (
    <SectionCard
      title="Certifications"
      subtitle="Optional — relevant coursework certificates, cloud certs, and licenses."
      action={<AddButton onClick={add} label="Add Certification" />}
      collapsible
      defaultOpen={certifications.length > 0}
    >
      {certifications.length === 0 && <p className="text-sm text-ink-400 py-2">No certifications added yet.</p>}
      <div className="space-y-4">
        {certifications.map((cert, idx) => (
          <ItemBox key={cert.id}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-ink-500">Certification {idx + 1}</span>
              <RemoveButton onClick={() => onChange(certifications.filter((c) => c.id !== cert.id))} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Certification Name" required>
                <TextInput value={cert.name} onChange={(v) => update(cert.id, { name: v })} placeholder="AWS Solutions Architect – Associate" />
              </Field>
              <Field label="Issuing Organization">
                <TextInput value={cert.issuer} onChange={(v) => update(cert.id, { issuer: v })} placeholder="Amazon Web Services" />
              </Field>
              <Field label="Issue Date (optional)">
                <MonthYearInput value={cert.issueDate} onChange={(v) => update(cert.id, { issueDate: v })} />
              </Field>
              <Field label="Credential URL (optional)">
                <TextInput value={cert.credentialUrl} onChange={(v) => update(cert.id, { credentialUrl: v })} placeholder="credly.com/badges/…" />
              </Field>
            </div>
          </ItemBox>
        ))}
      </div>
      {certifications.length > 0 && (
        <div className="mt-3">
          <AddButton onClick={add} label="Add Another Certification" />
        </div>
      )}
    </SectionCard>
  );
}

export function PublicationsSection({ publications, onChange }: {
  publications: Publication[];
  onChange: (p: Publication[]) => void;
}) {
  const add = () => {
    onChange([...publications, { id: crypto.randomUUID(), title: '', venue: '', year: '', authors: '', url: '' }]);
  };
  const update = (id: string, patch: Partial<Publication>) => {
    onChange(publications.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  return (
    <SectionCard
      title="Research Publications"
      subtitle="Optional — for researchers and students with published work."
      action={<AddButton onClick={add} label="Add Publication" />}
      collapsible
      defaultOpen={publications.length > 0}
    >
      {publications.length === 0 && <p className="text-sm text-ink-400 py-2">No publications added yet.</p>}
      <div className="space-y-4">
        {publications.map((pub, idx) => (
          <ItemBox key={pub.id}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-ink-500">Publication {idx + 1}</span>
              <RemoveButton onClick={() => onChange(publications.filter((p) => p.id !== pub.id))} />
            </div>
            <Field label="Research Paper Title" required>
              <TextInput value={pub.title} onChange={(v) => update(pub.id, { title: v })} placeholder="Efficient Transformer Inference on Edge Devices" />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Publication / Conference / Journal" required>
                <TextInput value={pub.venue} onChange={(v) => update(pub.id, { venue: v })} placeholder="IEEE ICML 2024" />
              </Field>
              <Field label="Publication Year" required>
                <TextInput value={pub.year} onChange={(v) => update(pub.id, { year: v })} placeholder="2024" type="number" />
              </Field>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Authors (optional)">
                <TextInput value={pub.authors} onChange={(v) => update(pub.id, { authors: v })} placeholder="A. Lovelace, G. Hopper" />
              </Field>
              <Field label="DOI / Publication URL (optional)">
                <TextInput value={pub.url} onChange={(v) => update(pub.id, { url: v })} placeholder="doi.org/10.1000/xyz" />
              </Field>
            </div>
          </ItemBox>
        ))}
      </div>
      {publications.length > 0 && (
        <div className="mt-3">
          <AddButton onClick={add} label="Add Another Publication" />
        </div>
      )}
    </SectionCard>
  );
}
