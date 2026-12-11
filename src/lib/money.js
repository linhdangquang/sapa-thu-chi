const nf = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });

export function formatVnd(n) {
  return `${nf.format(Math.round(Number(n) || 0))} ₫`;
}

export function formatVndPlain(n) {
  return nf.format(Math.round(Number(n) || 0));
}

export function parseVnd(value) {
  const digits = String(value).replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

export function formatDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return `${d}/${m}/${y}`;
}

export function formatRange(start, end) {
  if (!start && !end) return '';
  if (!end || start === end) return formatDate(start || end);
  const [ya, ma, da] = start.split('-').map(Number);
  const [yb, mb, db] = end.split('-').map(Number);
  if (ya === yb && ma === mb) return `${da}–${db}/${ma}/${ya}`;
  if (ya === yb) return `${da}/${ma} – ${db}/${mb}/${ya}`;
  return `${formatDate(start)} – ${formatDate(end)}`;
}

export function formatDayShort(iso) {
  if (!iso) return '';
  const [, m, d] = iso.split('-').map(Number);
  return `${d}/${m}`;
}

export function todayIso() {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function seatCode(index) {
  return `A${index + 1}`;
}

export function padSerial(index) {
  return `V-${String(index + 1).padStart(2, '0')}`;
}