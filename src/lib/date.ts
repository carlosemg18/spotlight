// Small date helpers that work in the user's LOCAL timezone, so "today" and
// review scheduling never drift by a day the way UTC slicing can.

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Local "today" as YYYY-MM-DD. */
export function todayISO(d: Date = new Date()): string {
  return toISODate(d);
}

/** Add (or subtract) whole days to a YYYY-MM-DD string. */
export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}
