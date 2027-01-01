import { test, expect } from "@playwright/test";
import type { ReportChartPoint } from "../src/features/reports/types";
import { buildHabitContinuity, buildReportTrend } from "../src/features/reports/utils/reportTrend";

function day(index: number, completed: number, incomplete: number, pending = 0): ReportChartPoint {
  const date = `1405-09-${String(index + 1).padStart(2, "0")}`;
  return { key: date, date, label: date, completed, incomplete, pending };
}

test("daily success percentages count finalized occurrences and do not invent values for unscheduled or pending days", () => {
  const result = buildReportTrend([day(0, 1, 0), day(1, 0, 1), day(2, 0, 0, 1), day(3, 0, 0), day(4, 2, 1, 1)]);
  expect(result.map((point) => point.dayRate)).toEqual([100, 0, null, null, 66.7]);
});

test("habit continuity bridges unscheduled dates only between consecutive successful scheduled occurrences", () => {
  const result = buildHabitContinuity([day(0, 1, 0), day(1, 0, 0), day(2, 1, 0), day(3, 0, 1),
    day(4, 1, 0), day(5, 0, 0, 1), day(6, 1, 0), day(7, 1, 0), day(8, 0, 0)]);
  expect(result.map((point) => point.continuity)).toEqual([2, 2, 2, null, null, null, 2, 2, null]);
  expect(result.map((point) => point.successful)).toEqual([2, null, 2, null, 2, null, 2, 2, null]);
  expect(result[3].unsuccessful).toBe(0);
  expect(result[5].waiting).toBe(1);
  expect(result[1].successful).toBeNull();
});

test("mixed outcomes are not treated as a fully successful run", () => {
  const result = buildHabitContinuity([day(0, 1, 0), day(1, 1, 1), day(2, 1, 0, 1), day(3, 1, 0)]);
  expect(result.map((point) => point.continuity)).toEqual([null, null, null, null]);
  expect(result[1].successful).toBe(2);
  expect(result[1].unsuccessful).toBe(0);
  expect(result[2].waiting).toBe(1);
});
