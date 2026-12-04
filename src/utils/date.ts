export function isValidDateKey(dateKey: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    return false;
  }

  const date = new Date(`${dateKey}T00:00:00.000Z`);
  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === dateKey
  );
}

export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayKey(): string {
  return formatDateKey(new Date());
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDaysToKey(dateKey: string, delta: number): string {
  const dt = parseDateKey(dateKey);
  dt.setDate(dt.getDate() + delta);
  return formatDateKey(dt);
}

export function getLastNDaysKeys(n: number, endKey: string): string[] {
  const keys: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    keys.push(addDaysToKey(endKey, -i));
  }
  return keys;
}

export function calculateHabitStreaks(
  completedDates: string[],
  todayKey: string = getTodayKey()
): { currentStreak: number; longestStreak: number } {
  if (completedDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const uniqueSorted = Array.from(new Set(completedDates)).sort();
  const set = new Set(uniqueSorted);

  // Current streak (counts today if checked, or yesterday backwards)
  let cursor = set.has(todayKey) ? todayKey : addDaysToKey(todayKey, -1);
  let currentStreak = 0;
  while (set.has(cursor)) {
    currentStreak++;
    cursor = addDaysToKey(cursor, -1);
  }

  // Longest streak across all history
  let longestStreak = 0;
  let run = 0;
  let prev: string | null = null;
  for (const dateKey of uniqueSorted) {
    if (prev && addDaysToKey(prev, 1) === dateKey) {
      run++;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prev = dateKey;
  }

  return { currentStreak, longestStreak };
}
