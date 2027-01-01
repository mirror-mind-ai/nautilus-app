// CV-021.DS-008: dates as a messenger says them, on the phone's own clock.

const DAY_MS = 24 * 60 * 60 * 1000;
/** A date older than this shows its year, so a recent one across New Year still reads as recent. */
export const RECENT_DAYS = 180;

/** The date of a timestamp, or nothing when it cannot be read. */
export function readDate(value: string | undefined): Date | null {
  const date = new Date(value ?? "");
  return Number.isNaN(date.getTime()) ? null : date;
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** How many of the phone's days `when` is before `now`: 0 today, 1 yesterday. */
export function daysBefore(when: Date, now: Date): number {
  return Math.round((startOfDay(now) - startOfDay(when)) / DAY_MS);
}

export function sameDay(left: Date, right: Date): boolean {
  return daysBefore(left, right) === 0;
}

const pad = (value: number) => String(value).padStart(2, "0");

export function clockTime(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
