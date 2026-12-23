const numberFormatter = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 });

export const formatNumber = (value: number | null) =>
  value === null ? "—" : numberFormatter.format(value);

export const formatPercent = (value: number | null) =>
  value === null ? "—" : `${formatNumber(value)}٪`;

export function formatStreak(value: number | null, unit: "day" | "week" | "month" | null = "day") {
  if (value === null) return "—";
  const label = unit === "week" ? "هفته" : unit === "month" ? "ماه" : unit === "day" ? "روز" : "";
  return `${formatNumber(value)} ${label}`.trim();
}
