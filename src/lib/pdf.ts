import { jsPDF } from 'jspdf';
import { ResumeData, skillCategoryLabels } from '@/types';
import { dateRangeLabel, linkHost } from '@/lib/format';

// A4 in points
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 46;
const CONTENT_W = PAGE_W - MARGIN * 2;
const MAX_Y = PAGE_H - MARGIN;

const SERIF = 'times';
const BODY = 10;
const SMALL = 9.5;
const NAME_SIZE = 20;
const HEADING_SIZE = 11;

type Doc = jsPDF;

interface TextLine {
  x: number;
  y: number;
  text: string;
  size: number;
  bold?: boolean;
  italic?: boolean;
  color?: [number, number, number];
}

function setFont(doc: Doc, opts: { size: number; bold?: boolean; italic?: boolean; color?: [number, number, number] }) {
  doc.setFont(SERIF, opts.bold ? 'bold' : opts.italic ? 'italic' : 'normal');
  doc.setFontSize(opts.size);
  const c = opts.color ?? [17, 17, 17];
  doc.setTextColor(c[0], c[1], c[2]);
}

function wrap(doc: Doc, text: string, size: number, bold: boolean, width: number): string[] {
  setFont(doc, { size, bold });
  return doc.splitTextToSize(text, width) as string[];
}

/**
 * Lays out resume content onto A4 pages with exact coordinates.
 * Returns null if the content cannot fit within reasonable font/spacing limits
 * (never shrinks text below readable size to force a fit).
 */
export function layoutResume(data: ResumeData): { pages: TextLine[][]; overflow: boolean } {
  const MIN_BODY = 9;
  const MAX_BODY = 10;
  const MIN_SECTION_GAP = 5;
  const MAX_SECTION_GAP = 11;

  // Try from the most readable config down; accept the first that fits one page
  for (let bodySize = MAX_BODY; bodySize >= MIN_BODY; bodySize -= 0.5) {
    for (let sectionGap = MAX_SECTION_GAP; sectionGap >= MIN_SECTION_GAP; sectionGap -= 2) {
      const result = tryLayout(data, bodySize, sectionGap);
      if (result && result.pages.length === 1) {
        return { ...result, overflow: false };
      }
      if (result && bodySize === MIN_BODY && sectionGap === MIN_SECTION_GAP) {
        // Even the tightest readable layout overflows — ship it as-is
        // but flag it so the UI can warn the user to trim content.
        return { ...result, overflow: result.pages.length > 1 };
      }
    }
  }
  const fallback = tryLayout(data, MIN_BODY, MIN_SECTION_GAP)!;
  return { ...fallback, overflow: fallback.pages.length > 1 };
}

function tryLayout(data: ResumeData, bodySize: number, sectionGap: number): { pages: TextLine[][] } | null {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' }); // used only for text measurement
  const headingSize = bodySize + 1;
  const lineGap = bodySize * 0.16;

  const pages: TextLine[][] = [];
  let lines: TextLine[] = [];
  let y = MARGIN;

  const newPage = () => {
    pages.push(lines);
    lines = [];
    y = MARGIN;
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > MAX_Y) newPage();
  };

  const addLine = (line: Omit<TextLine, 'y'>, gapBefore = 0) => {
    ensureSpace(line.size + lineGap);
    y += gapBefore;
    lines.push({ ...line, y });
    y += line.size * 0.72 + lineGap;
  };

  const centerLine = (text: string, size: number, bold: boolean, gapBefore = 0) => {
    setFont(doc, { size, bold });
    const w = doc.getTextWidth(text);
    addLine({ x: (PAGE_W - w) / 2, text, size, bold }, gapBefore);
  };

  const heading = (text: string) => {
    ensureSpace(headingSize * 2 + sectionGap);
    y += sectionGap;
    lines.push({ x: MARGIN, y, text: text.toUpperCase(), size: headingSize, bold: true });
    y += headingSize * 0.9;
    // size 0.1 is drawn as a horizontal rule by drawLines
    lines.push({ x: MARGIN, y, text: '', size: 0.1 });
    y += 3;
  };

  const bullet = (text: string, indent = 10) => {
    const wrapped = wrap(doc, text, bodySize, false, CONTENT_W - indent - 6);
    wrapped.forEach((wline, i) => {
      addLine({
        x: MARGIN + indent + (i === 0 ? -6 : 0),
        text: i === 0 ? `•  ${wline}` : `   ${wline}`,
        size: bodySize,
        color: [34, 34, 34],
      });
    });
  };

  // --- Header ---
  const name = data.personal.fullName || 'Your Name';
  centerLine(name, NAME_SIZE, true);
  const contact = [personalContact(data)].filter(Boolean);
  if (contact[0]) centerLine(contact[0], SMALL, false, 2);

  // --- Skills ---
  const skillEntries = (Object.entries(data.skills) as [keyof typeof data.skills, string[]][])
    .filter(([, s]) => s.length > 0);
  if (skillEntries.length) {
    heading('Technical Skills');
    skillEntries.forEach(([cat, list]) => {
      const full = `${skillCategoryLabels[cat]}: ${list.join(', ')}`;
      const wrapped = wrap(doc, full, bodySize, false, CONTENT_W);
      wrapped.forEach((wline) => {
        addLine({ x: MARGIN, text: wline, size: bodySize, color: [34, 34, 34] });
      });
    });
  }

  // --- Experience ---
  if (data.experiences.length) {
    heading('Professional Experience');
    data.experiences.forEach((e) => {
      const title = [e.title, e.company].filter(Boolean).join(', ');
      const dates = dateRangeLabel(e.startDate, e.endDate, e.currentlyWorking);
      addLine({ x: MARGIN, text: title, size: bodySize + 0.5, bold: true });
      if (dates) {
        setFont(doc, { size: SMALL, italic: true });
        const w = doc.getTextWidth(dates);
        // overwrite right-aligned date on the same line as title
        lines[lines.length - 1] = { ...lines[lines.length - 1] };
        lines.push({ x: PAGE_W - MARGIN - w, y: lines[lines.length - 1].y, text: dates, size: SMALL, italic: true, color: [68, 68, 68] });
        y += SMALL * 0.72 + lineGap;
      }
      if (e.location) {
        addLine({ x: MARGIN, text: e.location, size: SMALL, italic: true, color: [68, 68, 68] });
      }
      e.description.split('\n').map((l) => l.trim()).filter(Boolean).forEach((l) => bullet(l));
      y += 2;
    });
  }

  // --- Projects ---
  if (data.projects.length) {
    heading('Projects');
    data.projects.forEach((p) => {
      addLine({ x: MARGIN, text: [p.name, p.techStack].filter(Boolean).join(' | '), size: bodySize + 0.5, bold: true });
      if (p.url) {
        setFont(doc, { size: SMALL });
        const w = doc.getTextWidth(linkHost(p.url));
        lines.push({ x: PAGE_W - MARGIN - w, y: lines[lines.length - 1].y, text: linkHost(p.url), size: SMALL, color: [68, 68, 68] });
      }
      [p.description, p.contributions, p.results].map((s) => s.trim()).filter(Boolean).forEach((l) => bullet(l));
      y += 2;
    });
  }

  // --- Education ---
  if (data.education.institution || data.education.degree) {
    heading('Education');
    const e = data.education;
    const inst = [e.institution, e.location].filter(Boolean).join(', ');
    addLine({ x: MARGIN, text: inst, size: bodySize + 0.5, bold: true });
    if (e.graduationDate) {
      setFont(doc, { size: SMALL, italic: true });
      const dateStr = dateRangeLabel(e.graduationDate, '', false);
      const w = doc.getTextWidth(dateStr);
      lines.push({ x: PAGE_W - MARGIN - w, y: lines[lines.length - 1].y, text: dateStr, size: SMALL, italic: true, color: [68, 68, 68] });
    }
    const degreeLine = [e.degree + (e.major ? ` in ${e.major}` : ''), e.cgpa ? `CGPA: ${e.cgpa}` : ''].filter(Boolean).join(' — ');
    if (degreeLine) addLine({ x: MARGIN, text: degreeLine, size: bodySize, color: [34, 34, 34] });
  }

  // --- Certifications ---
  if (data.certifications.length) {
    heading('Certifications');
    data.certifications.forEach((c) => {
      const parts = [
        c.name,
        c.issuer,
        c.issueDate ? `(${dateRangeLabel(c.issueDate, '', false)})` : '',
        c.credentialUrl ? linkHost(c.credentialUrl) : '',
      ].filter(Boolean);
      const full = parts.join(' — ');
      const wrapped = wrap(doc, full, bodySize, false, CONTENT_W - 10);
      wrapped.forEach((wline, i) => {
        addLine({ x: MARGIN + 10, text: `${i === 0 ? '•' : ' '}  ${wline}`, size: bodySize, color: [34, 34, 34] });
      });
    });
  }

  // --- Publications ---
  if (data.publications.length) {
    heading('Research Publications');
    data.publications.forEach((p, idx) => {
      const parts = [
        p.title,
        p.authors,
        p.venue,
        p.year,
        p.url ? linkHost(p.url) : '',
      ].filter(Boolean);
      const full = parts.join('. ');
      const wrapped = wrap(doc, `${idx + 1}. ${full}`, bodySize, false, CONTENT_W - 10);
      wrapped.forEach((wline) => {
        addLine({ x: MARGIN + 10, text: wline, size: bodySize, color: [34, 34, 34] });
      });
    });
  }

  pages.push(lines);
  return { pages };
}

function personalContact(data: ResumeData): string {
  const p = data.personal;
  return [p.email, p.phone, p.linkedin, p.github, p.portfolio]
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (s.includes('@') ? s : linkHost(s)))
    .join('  •  ');
}

function drawLines(doc: Doc, lines: TextLine[]) {
  lines.forEach((l) => {
    if (l.size === 0.1) {
      // horizontal rule under headings
      setFont(doc, { size: 0.1, color: [17, 17, 17] });
      doc.setDrawColor(17, 17, 17);
      doc.setLineWidth(0.8);
      doc.line(l.x, l.y - 1.5, PAGE_W - MARGIN, l.y - 1.5);
      return;
    }
    setFont(doc, { size: l.size, bold: l.bold, italic: l.italic, color: l.color });
    doc.text(l.text, l.x, l.y);
  });
}

export function generateResumePdf(data: ResumeData): { blob: Blob; overflow: boolean } {
  const { pages, overflow } = layoutResume(data);
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  doc.setFont(SERIF, 'normal');

  pages.forEach((lines, i) => {
    if (i > 0) doc.addPage();
    drawLines(doc, lines);
  });

  const blob = doc.output('blob');
  return { blob, overflow };
}

export function pdfFileName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'Resume.pdf';
  const first = parts[0].replace(/[^a-zA-Z]/g, '');
  const last = parts.length > 1 ? parts[parts.length - 1].replace(/[^a-zA-Z]/g, '') : '';
  return `${first}${last ? '_' : ''}${last}_Resume.pdf` || 'Resume.pdf';
}
