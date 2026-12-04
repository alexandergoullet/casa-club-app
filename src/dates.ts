// Dates are kept as ISO day keys ("2026-12-04") so they compare as strings.

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function todayKey(d = new Date()): string {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

export function fmt(k: string | null | undefined, withYear = false): string {
  if (!k) return '';
  const [y, m, d] = k.split('-');
  return Number(d) + ' ' + MONTHS[Number(m) - 1] + (withYear ? ' ' + y : '');
}

export function nights(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
}
