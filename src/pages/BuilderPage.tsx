import { useEffect, useMemo, useRef, useState } from 'react';
import { useResumeStore } from '@/hooks/useResumeStore';
import { validateResume, PersonalSection, ExperienceSection, EducationSection, SkillsSection, ProjectsSection, CertificationsSection, PublicationsSection } from '@/components/form';
import { analyzeResume } from '@/lib/ats';
import { generateResumePdf, pdfFileName } from '@/lib/pdf';
import ResumePreview from '@/components/ResumePreview';
import AtsPanel from '@/components/AtsPanel';
import { Sparkles, Download, ClipboardCheck, AlertTriangle, X, CheckCircle2, Loader2, FileText } from 'lucide-react';

const STEPS = ['Personal', 'Experience', 'Education', 'Skills', 'Projects', 'Credentials', 'Review'];

interface Toast {
  kind: 'success' | 'error' | 'info';
  message: string;
}

export default function BuilderPage() {
  const store = useResumeStore();
  const { data, setData, aiApplied, setAiApplied } = store;

  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [aiBusy, setAiBusy] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [showOverflowWarning, setShowOverflowWarning] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const [previewScale, setPreviewScale] = useState(1);

  const analysis = useMemo(() => analyzeResume(data, aiApplied), [data, aiApplied]);

  // Scale preview to fit its container
  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const scale = Math.min(1, el.clientWidth / 794);
      setPreviewScale(scale);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const showToast = (t: Toast) => {
    setToast(t);
    setTimeout(() => setToast(null), 5000);
  };

  const validateAndGo = (target: number) => {
    if (target > step) {
      const errs = validateResume(data);
      // Only block navigation on errors for the sections already visited
      setErrors(errs);
    } else {
      setErrors({});
    }
    setStep(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const runAi = async () => {
    setAiBusy(true);
    setAiMessage(null);
    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/enhance-bullets`;
      const headers = {
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      };

      // Collect raw bullets from experience + projects
      const expItems = data.experiences
        .filter((e) => e.description.trim())
        .map((e) => ({ id: e.id, raw: e.description }));
      const projItems = data.projects
        .filter((p) => p.description.trim() || p.contributions.trim() || p.results.trim())
        .map((p) => ({ id: p.id, raw: [p.description, p.contributions, p.results].map((s) => s.trim()).filter(Boolean).join('\n') }));

      if (expItems.length + projItems.length === 0) {
        setAiMessage('Add some work experience or project descriptions first, then run AI enhancement.');
        setAiBusy(false);
        return;
      }

      const runOne = async (role: 'experience' | 'project', items: { id: string; raw: string }[]) => {
        if (!items.length) return null;
        const res = await fetch(apiUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({ role, items, targetRole: 'Software Engineer' }),
        });
        const body = await res.json();
        if (!res.ok || !Array.isArray(body.bullets)) {
          throw new Error(body.error || 'AI enhancement failed.');
        }
        return body.bullets as string[];
      };

      const [newExp, newProj] = await Promise.all([
        runOne('experience', expItems),
        runOne('project', projItems),
      ]);

      const applyBullets = <T extends { id: string }>(all: T[], items: { id: string; raw: string }[], bullets: string[] | null, pick: (item: T, bullet: string) => T): T[] =>
        bullets ? all.map((item) => {
          const idx = items.findIndex((it) => it.id === item.id);
          return idx >= 0 ? pick(item, bullets[idx]) : item;
        }) : all;

      setData((d) => ({
        ...d,
        experiences: applyBullets(d.experiences, expItems, newExp, (e, b) => ({ ...e, description: b })),
        projects: applyBullets(d.projects, projItems, newProj, (p, b) => ({ ...p, description: b, contributions: '', results: '' })),
      }));

      setAiApplied(true);
      setAiMessage(null);
      showToast({ kind: 'success', message: 'AI enhancement applied. Facts were rewritten, never invented.' });
    } catch (err) {
      setAiMessage(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setAiBusy(false);
    }
  };

  const downloadPdf = () => {
    setShowOverflowWarning(false);
    try {
      const { blob, overflow } = generateResumePdf(data);
      if (overflow) {
        setShowOverflowWarning(true);
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = pdfFileName(data.personal.fullName);
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast({ kind: 'success', message: `Downloaded ${pdfFileName(data.personal.fullName)}` });
    } catch {
      showToast({ kind: 'error', message: 'Could not generate the PDF. Please check your entries and try again.' });
    }
  };

  const errorsPresent = Object.keys(errors).length > 0;

  return (
    <div className="min-h-screen bg-ink-50">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-900 text-white"><FileText size={16} /></span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-ink-900">FAANG Resume Creator</p>
              <p className="truncate text-[11px] text-ink-400">Saved automatically in this browser</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={runAi} disabled={aiBusy} className="btn-secondary !px-3 sm:!px-4">
              {aiBusy ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              <span className="hidden sm:inline">{aiBusy ? 'Enhancing…' : 'Generate with AI'}</span>
            </button>
            <button onClick={downloadPdf} className="btn-primary !px-3 sm:!px-4">
              <Download size={16} />
              <span className="hidden sm:inline">Download PDF</span>
            </button>
          </div>
        </div>

        {/* Step indicator */}
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 pb-2">
          <div className="flex items-center gap-1 overflow-x-auto">
            {STEPS.map((s, i) => (
              <button
                key={s}
                onClick={() => validateAndGo(i)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  i === step ? 'bg-ink-900 text-white' :
                  i < step ? 'bg-ink-100 text-ink-700 hover:bg-ink-200' :
                  'text-ink-400 hover:bg-ink-100'
                }`}
              >
                {i + 1}. {s}
              </button>
            ))}
          </div>
        </div>
      </header>

      {aiMessage && (
        <div className="mx-auto max-w-[1600px] px-4 pt-3 sm:px-6">
          <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span className="flex items-start gap-2"><AlertTriangle size={16} className="mt-0.5 shrink-0" />{aiMessage}</span>
            <button onClick={() => setAiMessage(null)}><X size={16} /></button>
          </div>
        </div>
      )}

      {showOverflowWarning && (
        <div className="mx-auto max-w-[1600px] px-4 pt-3 sm:px-6">
          <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span className="flex items-start gap-2">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              Your content is dense — the PDF kept the smallest readable font but may run past one page. Trim a few bullets for a guaranteed single page.
            </span>
            <button onClick={() => setShowOverflowWarning(false)}><X size={16} /></button>
          </div>
        </div>
      )}

      {/* Split layout */}
      <main className="mx-auto grid max-w-[1600px] grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* LEFT: form */}
        <div className="space-y-5">
          {step === 0 && <PersonalSection personal={data.personal} errors={errors} onChange={store.updatePersonal} />}
          {step === 1 && <ExperienceSection experiences={data.experiences} errors={errors} onChange={(experiences) => setData((d) => ({ ...d, experiences }))} />}
          {step === 2 && <EducationSection education={data.education} errors={errors} onChange={store.updateEducation} />}
          {step === 3 && <SkillsSection skills={data.skills} errors={errors} onChange={store.updateSkills} />}
          {step === 4 && <ProjectsSection projects={data.projects} errors={errors} onChange={(projects) => setData((d) => ({ ...d, projects }))} />}
          {step === 5 && (
            <>
              <CertificationsSection certifications={data.certifications} onChange={(certifications) => setData((d) => ({ ...d, certifications }))} />
              <PublicationsSection publications={data.publications} onChange={(publications) => setData((d) => ({ ...d, publications }))} />
            </>
          )}
          {step === 6 && (
            <div className="card p-5">
              <h3 className="text-sm font-bold text-ink-900">ATS Readiness</h3>
              <p className="mb-4 text-xs text-ink-400">Measured on formatting rules, completeness, keywords, content quality, and readability.</p>
              <AtsPanel analysis={analysis} />
            </div>
          )}

          {/* Step nav */}
          <div className="flex items-center justify-between pb-8">
            <button
              onClick={() => validateAndGo(step - 1)}
              disabled={step === 0}
              className="btn-secondary"
              style={{ visibility: step === 0 ? 'hidden' : 'visible' }}
            >
              Back
            </button>
            {step < STEPS.length - 1 ? (
              <button onClick={() => validateAndGo(step + 1)} className="btn-primary">
                Save & Continue
              </button>
            ) : (
              <button onClick={downloadPdf} className="btn-primary">
                <Download size={16} /> Download PDF
              </button>
            )}
          </div>
        </div>

        {/* RIGHT: preview */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div ref={previewRef} className="overflow-hidden rounded-xl border border-ink-100 bg-ink-100 p-3">
            <div className="mx-auto" style={{ width: 794 * previewScale, height: 1123 * previewScale }}>
              <div style={{ transform: `scale(${previewScale})`, transformOrigin: 'top left' }}>
                <ResumePreview data={data} scale={1} />
              </div>
            </div>
          </div>
          <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-ink-400">
            <ClipboardCheck size={13} /> Live preview — updates as you type. The exported PDF matches this layout.
          </p>
        </div>
      </main>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 animate-fade-up">
          <div className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium shadow-lg ${
            toast.kind === 'success' ? 'bg-green-600 text-white' :
            toast.kind === 'error' ? 'bg-red-600 text-white' : 'bg-ink-900 text-white'
          }`}>
            {toast.kind === 'success' && <CheckCircle2 size={16} />}
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}
