import { getJalaliParts, jalaliToDate, localDateKey } from "../../../shared/utils/jalaliDate";

export function todayReportDate(timeZone: string): string {
  const options: Intl.DateTimeFormatOptions = { year: "numeric", month: "2-digit", day: "2-digit" };
  let formatter: Intl.DateTimeFormat;
  try {
    formatter = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", { ...options, timeZone });
  } catch {
    formatter = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", { ...options, timeZone: "UTC" });
  }
  const parts = formatter.formatToParts(new Date());
  return ["year", "month", "day"]
    .map((key) => parts.find((part) => part.type === key)?.value ?? "")
    .join("-");
}

const dateFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  day: "numeric", month: "long", year: "numeric",
});

export function formatReportDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  try {
    return dateFormatter.format(jalaliToDate(year, month, day));
  } catch {
    return value;
  }
}

export const MAX_REPORT_RANGE_DAYS = 366;

export function toPickerDateKey(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  return localDateKey(jalaliToDate(year, month, day));
}

export function toReportDateKey(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  const parts = getJalaliParts(new Date(year, month - 1, day, 12));
  return [parts.year, parts.month, parts.day].map((part, index) =>
    String(part).padStart(index === 0 ? 4 : 2, "0")).join("-");
}

export function reportRangeDays(start: string, end: string): number {
  const civilTime = (value: string) => {
    const [year, month, day] = toPickerDateKey(value).split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  };
  return (civilTime(end) - civilTime(start)) / 86_400_000 + 1;
}

export function shiftReportDate(value: string, days: number): string {
  const [year, month, day] = toPickerDateKey(value).split("-").map(Number);
  const date = new Date(year, month - 1, day, 12);
  date.setDate(date.getDate() + days);
  return toReportDateKey(localDateKey(date));
}
