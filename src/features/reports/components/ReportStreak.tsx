import { Flame } from "lucide-react";
import type { StreakUnit } from "../types";
import { formatStreak } from "../utils/reportFormat";

export function ReportStreak({ value, unit }: { value: number; unit: StreakUnit }) {
  return (
    <span className="reports-streak">
      <Flame size={19} aria-hidden="true" />
      <span>{formatStreak(value, unit)}</span>
    </span>
  );
}
