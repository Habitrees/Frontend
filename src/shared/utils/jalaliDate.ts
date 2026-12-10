const persianPartsFormatter = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
const monthNames = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { month: "long" });
const dayNames = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
const DAY_MS = 86_400_000;

export interface JalaliParts { year: number; month: number; day: number }

export function getJalaliParts(date: Date): JalaliParts {
  const parts = persianPartsFormatter.formatToParts(date);
  return {
    year: Number(parts.find((part) => part.type === "year")?.value),
    month: Number(parts.find((part) => part.type === "month")?.value),
    day: Number(parts.find((part) => part.type === "day")?.value),
  };
}

export function jalaliMonthTitle(year: number, month: number): string {
  return monthNames.format(jalaliToDate(year, month, 1));
}

/** Convert a valid Jalali civil date to its local Gregorian date at noon. */
export function jalaliToDate(year: number, month: number, day: number): Date {
  const normalizedYear = year + Math.floor((month - 1) / 12);
  const normalizedMonth = ((((month - 1) % 12) + 12) % 12) + 1;
  const dayOfYear = normalizedMonth <= 6
    ? (normalizedMonth - 1) * 31
    : 186 + (normalizedMonth - 7) * 30;
  const estimate = new Date(normalizedYear + 621, 2, 20 + dayOfYear + day - 1, 12);

  // Intl supplies the authoritative Persian-calendar parts. Search around the
  // civil-date estimate so leap years and calendar-boundary variations resolve
  // to the exact matching Gregorian date instead of returning a guessed day.
  for (let distance = -12; distance <= 12; distance += 1) {
    const candidate = new Date(
      estimate.getFullYear(),
      estimate.getMonth(),
      estimate.getDate() + distance,
      12,
    );
    const parts = getJalaliParts(candidate);
    if (parts.year === normalizedYear && parts.month === normalizedMonth && parts.day === day) {
      return candidate;
    }
  }

  throw new RangeError("Invalid Jalali date");
}

export function jalaliMonthDays(year: number, month: number): number {
  const start = jalaliToDate(year, month, 1);
  const nextStart = jalaliToDate(year, month + 1, 1);
  return Math.round((nextStart.getTime() - start.getTime()) / DAY_MS);
}

export function localDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function formatJalaliDate(value: string): string {
  if (!value) return "";
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day, 12));
}

export function weekdayNames(): string[] { return dayNames; }
