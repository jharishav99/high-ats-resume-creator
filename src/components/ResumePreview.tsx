import { ResumeData } from '@/types';
import { dateRangeLabel, linkHost } from '@/lib/format';

interface Props {
  data: ResumeData;
  scale?: number;
}

function Header({ data }: { data: ResumeData }) {
  const { personal } = data;
  const contact: string[] = [];
  if (personal.email) contact.push(personal.email);
  if (personal.phone) contact.push(personal.phone);
  if (personal.linkedin) contact.push(linkHost(personal.linkedin));
  if (personal.github) contact.push(linkHost(personal.github));
  if (personal.portfolio) contact.push(linkHost(personal.portfolio));

  return (
    <header className="text-center">
      <h1 className="text-[22px] font-bold tracking-[0.08em] uppercase leading-tight" style={{ color: '#111' }}>
        {personal.fullName || 'Your Name'}
      </h1>
      {contact.length > 0 && (
        <p className="mt-0.5 text-[10px] leading-snug" style={{ color: '#333' }}>
          {contact.map((c, i) => (
            <span key={i}>
              {c}
              {i < contact.length - 1 && <span className="mx-1.5" style={{ color: '#999' }}>•</span>}
            </span>
          ))}
        </p>
      )}
    </header>
  );
}

function SectionHeading({ children }: { children: string }) {
  return (
    <h2
      className="mt-2 mb-1 border-b pb-0.5 text-[11px] font-bold uppercase tracking-[0.12em]"
      style={{ color: '#111', borderColor: '#111' }}
    >
      {children}
    </h2>
  );
}

function Bullets({ text }: { text: string }) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  return (
    <ul className="mt-0.5 space-y-[1px]">
      {lines.map((line, i) => (
        <li key={i} className="flex text-[10px] leading-[1.45]" style={{ color: '#222' }}>
          <span className="mr-1.5 shrink-0">•</span>
          <span>{line}</span>
        </li>
      ))}
    </ul>
  );
}

function Skills({ data }: { data: ResumeData }) {
  const entries = Object.entries(data.skills).filter(([, s]) => s.length > 0);
  if (!entries.length) return null;
  return (
    <section>
      <SectionHeading>Technical Skills</SectionHeading>
      <div className="space-y-[1px]">
        {entries.map(([cat, skills]) => (
          <p key={cat} className="text-[10px] leading-[1.5]" style={{ color: '#222' }}>
            <span className="font-semibold" style={{ color: '#111' }}>
              {cat === 'languages' ? 'Programming Languages' :
               cat === 'frameworks' ? 'Frameworks & Libraries' :
               cat === 'databases' ? 'Databases' :
               cat === 'cloud' ? 'Cloud & DevOps' :
               cat === 'tools' ? 'Developer Tools' : 'Other Technical Skills'}:
            </span>{' '}
            {skills.join(', ')}
          </p>
        ))}
      </div>
    </section>
  );
}

function Experience({ data }: { data: ResumeData }) {
  if (!data.experiences.length) return null;
  return (
    <section>
      <SectionHeading>Professional Experience</SectionHeading>
      <div className="space-y-1.5">
        {data.experiences.map((exp) => (
          <div key={exp.id}>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-[10.5px] font-bold leading-snug" style={{ color: '#111' }}>
                {exp.title || 'Job Title'}{exp.company ? `, ${exp.company}` : ''}
              </p>
              <p className="shrink-0 text-[10px] italic" style={{ color: '#444' }}>
                {dateRangeLabel(exp.startDate, exp.endDate, exp.currentlyWorking)}
              </p>
            </div>
            {exp.location && (
              <p className="text-[10px] italic leading-snug" style={{ color: '#444' }}>{exp.location}</p>
            )}
            {exp.description && <Bullets text={exp.description} />}
          </div>
        ))}
      </div>
    </section>
  );
}

function Projects({ data }: { data: ResumeData }) {
  if (!data.projects.length) return null;
  return (
    <section>
      <SectionHeading>Projects</SectionHeading>
      <div className="space-y-1.5">
        {data.projects.map((proj) => (
          <div key={proj.id}>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-[10.5px] font-bold leading-snug" style={{ color: '#111' }}>
                {proj.name || 'Project Name'}
                {proj.techStack && <span className="font-normal" style={{ color: '#333' }}> | {proj.techStack}</span>}
              </p>
              {proj.url && (
                <p className="shrink-0 text-[10px]" style={{ color: '#444' }}>{linkHost(proj.url)}</p>
              )}
            </div>
            {(proj.description || proj.contributions || proj.results) && (
              <Bullets text={[proj.description, proj.contributions, proj.results].map((s) => s.trim()).filter(Boolean).join('\n')} />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function Education({ data }: { data: ResumeData }) {
  const e = data.education;
  if (!e.institution && !e.degree) return null;
  return (
    <section>
      <SectionHeading>Education</SectionHeading>
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-[10.5px] font-bold leading-snug" style={{ color: '#111' }}>
          {e.institution || 'University Name'}
          {e.location ? `, ${e.location}` : ''}
        </p>
        <p className="shrink-0 text-[10px] italic" style={{ color: '#444' }}>
          {e.graduationDate ? dateRangeLabel(e.graduationDate, '', false) : ''}
        </p>
      </div>
      <p className="text-[10px] leading-snug" style={{ color: '#222' }}>
        {e.degree}{e.major ? ` in ${e.major}` : ''}
        {e.cgpa ? ` — CGPA: ${e.cgpa}` : ''}
      </p>
    </section>
  );
}

function Certifications({ data }: { data: ResumeData }) {
  if (!data.certifications.length) return null;
  return (
    <section>
      <SectionHeading>Certifications</SectionHeading>
      <ul className="space-y-[1px]">
        {data.certifications.map((cert) => (
          <li key={cert.id} className="text-[10px] leading-[1.5]" style={{ color: '#222' }}>
            <span className="font-semibold" style={{ color: '#111' }}>{cert.name || 'Certification'}</span>
            {cert.issuer ? ` — ${cert.issuer}` : ''}
            {cert.issueDate ? ` (${dateRangeLabel(cert.issueDate, '', false)})` : ''}
            {cert.credentialUrl ? ` — ${linkHost(cert.credentialUrl)}` : ''}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Publications({ data }: { data: ResumeData }) {
  if (!data.publications.length) return null;
  return (
    <section>
      <SectionHeading>Research Publications</SectionHeading>
      <ol className="list-decimal space-y-[1px] pl-4">
        {data.publications.map((pub) => (
          <li key={pub.id} className="text-[10px] leading-[1.5]" style={{ color: '#222' }}>
            <span className="font-semibold" style={{ color: '#111' }}>{pub.title || 'Paper Title'}</span>
            {pub.authors ? ` — ${pub.authors}` : ''}
            {pub.venue ? `. ${pub.venue}` : ''}
            {pub.year ? `, ${pub.year}` : ''}
            {pub.url ? `. ${linkHost(pub.url)}` : ''}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function ResumePreview({ data, scale = 1 }: Props) {
  return (
    <div
      className="bg-white text-[#111] shadow-[0_2px_16px_rgba(0,0,0,0.12)]"
      style={{
        width: 794 * scale,
        height: 1123 * scale,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: 794,
          height: 1123,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          padding: '44px 52px',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: '"Source Serif 4", Georgia, serif',
        }}
      >
        <Header data={data} />
        <div className="flex-1 mt-2" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Skills data={data} />
          <Experience data={data} />
          <Projects data={data} />
          <Education data={data} />
          <Certifications data={data} />
          <Publications data={data} />
        </div>
      </div>
    </div>
  );
}
