/**
 * Local-timezone-safe date helpers (YYYY-MM-DD in the user's browser timezone).
 * Avoids UTC off-by-one bugs caused by toISOString().slice(0, 10).
 */
export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) {
    return new Date();
  }
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const dt = parseLocalDateKey(dateKey);
  dt.setDate(dt.getDate() + deltaDays);
  return toLocalDateKey(dt);
}

export function formatReadableDate(dateKey: string): string {
  const dt = parseLocalDateKey(dateKey);
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(dt);
}

export function formatFullDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function getStartOfWeekKey(dateKey: string = toLocalDateKey()): string {
  const dt = parseLocalDateKey(dateKey);
  const day = dt.getDay(); // 0 = Sun, 1 = Mon
  const diffToMonday = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diffToMonday);
  return toLocalDateKey(dt);
}

export function getWeekDateKeys(referenceDateKey: string = toLocalDateKey()): string[] {
  const start = getStartOfWeekKey(referenceDateKey);
  return Array.from({ length: 7 }, (_, i) => addDaysToDateKey(start, i));
}

export function getMonthGridDates(year: number, monthIndex: number): Array<{ dateKey: string; inMonth: boolean }> {
  const firstDay = new Date(year, monthIndex, 1);
  const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // Mon start
  const gridStart = new Date(year, monthIndex, 1 - startOffset);
  const cells: Array<{ dateKey: string; inMonth: boolean }> = [];
  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    cells.push({
      dateKey: toLocalDateKey(cellDate),
      inMonth: cellDate.getMonth() === monthIndex,
    });
  }
  return cells;
}

export function getUserTimezoneLabel(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';
  } catch {
    return 'Local Time';
  }
}

export function getGreetingByHour(hour: number = new Date().getHours()): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
