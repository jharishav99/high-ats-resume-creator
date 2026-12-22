const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function formatMonthYear(value: string): string {
  const match = /^(\d{1,2})\/(\d{4})$/.exec(value.trim());
  if (!match) return value.trim();
  const month = MONTHS[parseInt(match[1], 10) - 1];
  if (!month) return value.trim();
  return `${month} ${match[2]}`;
}

export function dateRangeLabel(start: string, end: string, currentlyWorking: boolean): string {
  const s = formatMonthYear(start);
  const e = currentlyWorking ? 'Present' : formatMonthYear(end);
  if (s && e) return `${s} – ${e}`;
  return s || e;
}

export function initialsOf(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .map((p) => p[0] ?? '')
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function linkHost(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, '');
}
