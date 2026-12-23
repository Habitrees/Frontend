import { jalaliToDate } from "../../../shared/utils/jalaliDate";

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
