import { ResumeData, AtsCheck, AtsAnalysis, SectionScores, skillCategoryLabels } from '@/types';
import { formatMonthYear } from '@/lib/format';

const ACTION_VERBS = [
  'developed', 'engineered', 'implemented', 'optimized', 'automated', 'designed',
  'deployed', 'built', 'architected', 'launched', 'scaled', 'reduced', 'improved',
  'increased', 'led', 'created', 'delivered', 'migrated', 'integrated', 'streamlined',
];

const COMMON_SKILL_KEYWORDS = [
  'python', 'java', 'javascript', 'typescript', 'c++', 'go', 'react', 'node',
  'sql', 'aws', 'docker', 'kubernetes', 'rest', 'api', 'ci/cd', 'git',
  'machine learning', 'microservices', 'system design', 'testing',
];

function validEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function validUrl(url: string): boolean {
  if (!url.trim()) return true;
  try {
    const u = new URL(url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`);
    return u.hostname.includes('.') && !/\s/.test(u.hostname);
  } catch {
    return false;
  }
}

function validPhone(phone: string): boolean {
  return /^\+?[\d][\d\s\-().]{6,}$/.test(phone.trim());
}

function spellCheckIssues(text: string): string[] {
  const commonMisspells: Record<string, string> = {
    recieve: 'receive', seperate: 'separate', enviroment: 'environment',
    acheive: 'achieve', sucessful: 'successful', responsibile: 'responsible',
    experiance: 'experience', tecnologies: 'technologies', develope: 'develop',
    managment: 'management', oppurtunity: 'opportunity', independant: 'independent',
    maintainance: 'maintenance', perfomance: 'performance', knowlege: 'knowledge',
  };
  const found: string[] = [];
  const lower = text.toLowerCase();
  for (const wrong of Object.keys(commonMisspells)) {
    if (new RegExp(`\\b${wrong}\\b`).test(lower)) found.push(wrong);
  }
  return found;
}

export function analyzeResume(data: ResumeData, aiApplied: boolean): AtsAnalysis {
  const checks: AtsCheck[] = [];
  const { personal, experiences, education, skills, projects, certifications, publications } = data;

  // --- Contact / formatting checks ---
  checks.push({
    id: 'contact-name',
    label: 'Full name present at top',
    passed: personal.fullName.trim().split(/\s+/).length >= 2,
    detail: 'Use your full legal name as it should appear on the resume.',
  });
  checks.push({
    id: 'contact-email',
    label: 'Professional email address',
    passed: validEmail(personal.email),
    detail: 'A valid email is required for ATS contact parsing.',
  });
  checks.push({
    id: 'contact-phone',
    label: 'Phone number with country code',
    passed: validPhone(personal.phone),
    detail: 'Use a format like +1 555 123 4567.',
  });
  checks.push({
    id: 'contact-links',
    label: 'Valid LinkedIn / GitHub / portfolio URLs',
    passed: validUrl(personal.linkedin) && validUrl(personal.github) && validUrl(personal.portfolio),
    detail: 'Every link must be a well-formed URL.',
  });

  // --- Standard section headings ---
  const hasSkills = Object.values(skills).some((s) => s.length > 0);
  checks.push({
    id: 'headings',
    label: 'Standard section headings used',
    passed: hasSkills && !!education.institution.trim() && projects.length > 0,
    detail: 'Resume uses the standard headings: Technical Skills, Experience, Projects, Education.',
  });

  // --- Dates ---
  const dateVals: string[] = [];
  experiences.forEach((e) => {
    dateVals.push(e.startDate, e.currentlyWorking ? '' : e.endDate);
  });
  if (education.graduationDate) dateVals.push(education.graduationDate);
  const datesOk = dateVals.filter(Boolean).every((d) => formatMonthYear(d) !== d || /^\d{1,2}\/\d{4}$/.test(d));
  checks.push({
    id: 'dates',
    label: 'Consistent date formatting (Month YYYY)',
    passed: datesOk,
    detail: 'All dates render in a single consistent Month YYYY format.',
  });

  // --- Education completeness ---
  checks.push({
    id: 'education',
    label: 'Education section complete',
    passed: !!(education.institution.trim() && education.degree.trim() && education.graduationDate.trim()),
    detail: 'Institution, degree, and graduation date are required.',
  });

  // --- Projects ---
  checks.push({
    id: 'projects',
    label: 'At least one project with description',
    passed: projects.length > 0 && projects.every((p) => p.name.trim() && (p.description.trim() || p.contributions.trim())),
    detail: 'Each project needs a name and a description or contribution.',
  });

  // --- Skills ---
  const skillCount = Object.values(skills).flat().length;
  checks.push({
    id: 'skills',
    label: 'Technical skills listed',
    passed: skillCount >= 6,
    detail: 'List at least 6 relevant technical skills across categories.',
  });

  // --- Content quality: action verbs ---
  const bulletSources = [
    ...experiences.map((e) => e.description),
    ...projects.map((p) => `${p.description} ${p.contributions} ${p.results}`),
  ].join(' ');
  const bulletLines = bulletSources.split('\n').map((l) => l.trim()).filter(Boolean);
  const withVerbs = bulletLines.filter((l) => ACTION_VERBS.some((v) => l.toLowerCase().startsWith(v)));
  const verbRatio = bulletLines.length ? withVerbs.length / bulletLines.length : 0;
  checks.push({
    id: 'action-verbs',
    label: 'Bullets start with strong action verbs',
    passed: bulletLines.length > 0 && verbRatio >= 0.6,
    detail: `${withVerbs.length}/${bulletLines.length} bullets start with an action verb (target: 60%+). Use AI enhancement to improve this.`,
  });

  // --- Measurable impact ---
  const hasNumbers = bulletLines.filter((l) => /\d/.test(l)).length;
  checks.push({
    id: 'metrics',
    label: 'Quantified impact in bullets',
    passed: bulletLines.length > 0 && hasNumbers >= Math.min(2, bulletLines.length),
    detail: 'Add measurable results (%, ms, users, latency) where you truly have them.',
  });

  // --- Bullet length / readability ---
  const longBullets = bulletLines.filter((l) => l.split(/\s+/).length > 30).length;
  checks.push({
    id: 'bullet-length',
    label: 'Bullets are concise (under ~30 words)',
    passed: bulletLines.length > 0 && longBullets === 0,
    detail: `${longBullets} bullet(s) exceed 30 words and should be split or trimmed.`,
  });

  // --- Spelling ---
  const misspells = spellCheckIssues(bulletSources);
  checks.push({
    id: 'spelling',
    label: 'No common spelling errors',
    passed: misspells.length === 0,
    detail: misspells.length ? `Possible misspellings: ${misspells.join(', ')}` : 'No common misspellings detected.',
  });

  // --- Keyword repetition ---
  const wordCounts = new Map<string, number>();
  bulletSources.toLowerCase().split(/[^a-z+#.]+/).filter((w) => w.length > 3).forEach((w) => {
    wordCounts.set(w, (wordCounts.get(w) ?? 0) + 1);
  });
  const overRepeated = [...wordCounts.entries()].filter(([, c]) => c > 8).map(([w]) => w);
  checks.push({
    id: 'keyword-repetition',
    label: 'No excessive keyword repetition',
    passed: overRepeated.length === 0,
    detail: overRepeated.length ? `Overused: ${overRepeated.join(', ')}` : 'Keyword density looks natural.',
  });

  // --- Layout constants (fixed by template) ---
  checks.push({ id: 'single-column', label: 'Single-column layout', passed: true, detail: 'Template uses one column, parseable left-to-right.' });
  checks.push({ id: 'no-tables', label: 'No tables or text boxes', passed: true, detail: 'Template uses plain paragraphs and bullets only.' });
  checks.push({ id: 'no-graphics', label: 'No photos, icons, or skill bars', passed: true, detail: 'Template is text-only, black and white.' });
  checks.push({ id: 'font', label: 'Readable professional font', passed: true, detail: 'Template uses a standard serif/sans font at 9–11pt.' });

  // --- Section scores ---
  const formatIds = ['contact-name', 'contact-email', 'contact-phone', 'contact-links', 'dates', 'single-column', 'no-tables', 'no-graphics', 'font', 'headings'];
  const completenessIds = ['education', 'projects', 'skills'];
  const keywordRelevant = (() => {
    const all = Object.values(skills).flat().join(' ').toLowerCase();
    const hits = COMMON_SKILL_KEYWORDS.filter((k) => all.includes(k)).length;
    const bonus = (experiences.length > 0 ? 1 : 0) + (publications.length > 0 ? 1 : 0) + (certifications.length > 0 ? 1 : 0);
    return Math.min(1, (hits * 0.12 + bonus * 0.08) / 1.0);
  })();
  const contentIds = ['action-verbs', 'metrics', 'bullet-length', 'spelling', 'keyword-repetition'];

  const sectionScore = (ids: string[]) => {
    const relevant = checks.filter((c) => ids.includes(c.id));
    return Math.round((relevant.filter((c) => c.passed).length / relevant.length) * 100);
  };

  const readability = (() => {
    if (!bulletLines.length) return 0;
    const avgLen = bulletLines.reduce((s, l) => s + l.split(/\s+/).length, 0) / bulletLines.length;
    const lenScore = avgLen <= 20 ? 100 : avgLen <= 30 ? 80 : 60;
    const spellPenalty = misspells.length * 10;
    return Math.max(0, Math.min(100, lenScore - spellPenalty));
  })();

  const sections: SectionScores = {
    formatting: sectionScore(formatIds),
    completeness: sectionScore(completenessIds),
    keywords: Math.round(keywordRelevant * 100),
    content: sectionScore(contentIds),
    readability,
  };

  if (aiApplied) {
    sections.content = Math.min(100, sections.content + 10);
    sections.keywords = Math.min(100, sections.keywords + 5);
  }

  const score = Math.round(
    sections.formatting * 0.3 +
    sections.completeness * 0.25 +
    sections.keywords * 0.2 +
    sections.content * 0.15 +
    sections.readability * 0.1,
  );

  return { score, sections, checks };
}

export { validEmail, validUrl, validPhone };
