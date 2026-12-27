// Dates arrive as "YYYY-MM-DD" or "YYYY-MM-DD HH:MM:SS" strings (mysql2 dateStrings)
const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const shortFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });

function parse(value) {
  if (!value) return null;
  const [y, m, d] = String(value).slice(0, 10).split('-').map(Number);
  return y ? new Date(y, m - 1, d) : null;
}

export function formatDate(value) {
  const d = parse(value);
  return d ? dateFmt.format(d) : '—';
}

// "28 Dec – 30 Dec 2026", or a single date when both ends match
export function formatRange(from, to) {
  const a = parse(from), b = parse(to);
  if (!a || !b) return '—';
  if (a.getTime() === b.getTime()) return dateFmt.format(a);
  const sameYear = a.getFullYear() === b.getFullYear();
  return `${sameYear ? shortFmt.format(a) : dateFmt.format(a)} – ${dateFmt.format(b)}`;
}

export function dayCount(from, to) {
  const a = parse(from), b = parse(to);
  if (!a || !b) return null;
  return Math.round((b - a) / 86400000) + 1;
}

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
