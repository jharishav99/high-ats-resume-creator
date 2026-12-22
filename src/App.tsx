import { useMemo, useState } from 'react';
import BuilderPage from './pages/BuilderPage';
import { emptyResume, ResumeData } from '@/types';
import ResumePreview from '@/components/ResumePreview';

const EXAMPLE: ResumeData = {
  personal: {
    fullName: 'Priya Sharma',
    email: 'priya.sharma@email.com',
    phone: '+1 555 018 2244',
    linkedin: 'linkedin.com/in/priyasharma',
    github: 'github.com/priyasharma',
    portfolio: '',
  },
  experiences: [
    {
      id: 'e1',
      company: 'CloudScale Systems',
      title: 'Software Engineering Intern',
      location: 'Bengaluru, India',
      startDate: '5/2025',
      endDate: '',
      currentlyWorking: true,
      description:
        'Developed internal logging service in Go handling 1.2M events daily across 14 microservices\nOptimized PostgreSQL query layer, cutting p95 dashboard latency from 820ms to 190ms\nAutomated release checks in GitHub Actions, reducing deploy failures by 35%',
    },
  ],
  education: {
    institution: 'Indian Institute of Technology, Delhi',
    degree: 'B.Tech',
    major: 'Computer Science & Engineering',
    graduationDate: '5/2026',
    cgpa: '8.9 / 10',
    location: 'New Delhi, India',
  },
  skills: {
    languages: ['Python', 'Go', 'TypeScript', 'C++'],
    frameworks: ['React', 'Node.js', 'FastAPI'],
    databases: ['PostgreSQL', 'Redis'],
    cloud: ['AWS', 'Docker', 'Kubernetes'],
    tools: ['Git', 'GitHub Actions', 'Grafana'],
    other: ['Distributed Systems', 'REST APIs'],
  },
  projects: [
    {
      id: 'p1',
      name: 'PeerGrade',
      techStack: 'Python, FastAPI, PostgreSQL',
      url: 'github.com/priyasharma/peergrade',
      description: 'Peer-review platform used by 300+ students across 4 university courses',
      contributions: 'Designed review-matching algorithm pairing submissions by topic similarity\nBuilt instructor analytics dashboard tracking 12 quality signals',
      results: 'Adopted by 4 courses in Fall semester; reduced grading turnaround from 9 days to 3',
    },
    {
      id: 'p2',
      name: 'CacheSim',
      techStack: 'C++, Google Test',
      url: '',
      description: 'Configurable CPU cache simulator supporting LRU, LFU, and PLRU policies',
      contributions: 'Implemented trace-driven simulation core processing 5M memory references/second\nWrote 48 unit tests covering eviction edge cases',
      results: '',
    },
  ],
  certifications: [
    { id: 'c1', name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', issueDate: '3/2025', credentialUrl: '' },
  ],
  publications: [],
};

export default function App() {
  const [view, setView] = useState<'landing' | 'builder'>(() =>
    window.location.hash === '#builder' ? 'builder' : 'landing',
  );

  const exampleAnalysis = useMemo(() => EXAMPLE, []);

  if (view === 'builder') {
    return <BuilderPage />;
  }

  return (
    <div className="min-h-screen bg-ink-50">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-900 text-white font-serif font-bold">R</span>
            <span className="text-sm font-bold text-ink-900">FAANG Resume Creator</span>
          </div>
          <button
            onClick={() => { window.location.hash = 'builder'; setView('builder'); }}
            className="btn-primary !py-2"
          >
            Create My Resume
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-200 bg-white px-3 py-1 text-xs font-semibold text-ink-600">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                ATS-Ready · Single Page · Real PDF
              </span>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.15] tracking-tight text-ink-900 sm:text-5xl">
                Build an ATS-Ready Resume.
                <br />
                <span className="text-ink-400">Stand Out. Get Hired.</span>
              </h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-ink-500">
                Fill in a guided form and get a polished, single-page resume in the format top
                technology companies expect — with AI-refined bullet points that keep every fact yours.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => { window.location.hash = 'builder'; setView('builder'); }}
                  className="btn-primary !px-6 !py-3 text-base"
                >
                  Create My Resume
                </button>
                <span className="text-xs text-ink-400">Free · No sign-up · Nothing stored on a server</span>
              </div>
              <ul className="mt-8 space-y-2 text-sm text-ink-600">
                {[
                  'Live A4 preview that matches the exported PDF exactly',
                  'Transparent 100-point ATS readiness check — no fake scores',
                  'AI rewrites your bullets with strong action verbs, never invents facts',
                  'Downloadable, text-selectable PDF named YourName_Resume.pdf',
                ].map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-900" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Example resume preview */}
            <div className="relative animate-fade-up" style={{ animationDelay: '0.1s' }}>
              <div className="pointer-events-none select-none" style={{ maskImage: 'linear-gradient(to bottom, black 72%, transparent 98%)', WebkitMaskImage: 'linear-gradient(to bottom, black 72%, transparent 98%)' }}>
                <ResumePreview data={exampleAnalysis} scale={0.62} />
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink-50 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-ink-100 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-ink-900">Everything working, nothing decorative</h2>
          <p className="mx-auto mt-2 max-w-lg text-center text-sm text-ink-500">
            Every button does the real thing — validation, AI enhancement, analysis, and a true PDF.
          </p>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: 'Guided, validated form', body: 'Seven sections with dynamic add/remove, conditional date fields, and inline validation that catches mistakes early.' },
              { title: 'AI bullet rewriting', body: 'Turns plain task lists into impact bullets starting with strong verbs. Facts go in, polished facts come out — nothing invented.' },
              { title: 'ATS readiness checks', body: 'Fourteen transparent checks across formatting, sections, keywords, content, and readability. See exactly what passes and why.' },
              { title: 'True PDF export', body: 'Text-selectable, searchable A4 PDF generated directly — not a screenshot. One-page enforcement with readable fonts, always.' },
            ].map((f) => (
              <div key={f.title} className="card p-5 transition-shadow hover:shadow-md">
                <h3 className="text-sm font-bold text-ink-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-ink-100 bg-ink-50">
        <div className="mx-auto max-w-6xl px-4 py-10 text-center sm:px-6">
          <p className="text-sm font-semibold text-ink-900">FAANG Resume Creator</p>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-ink-400">
            ATS compatibility describes measurable formatting and content qualities. No score can
            guarantee an interview or reflect any specific vendor's parser.
          </p>
          <button
            onClick={() => { window.location.hash = 'builder'; setView('builder'); }}
            className="btn-primary mt-6"
          >
            Create My Resume
          </button>
        </div>
      </footer>
    </div>
  );
}
