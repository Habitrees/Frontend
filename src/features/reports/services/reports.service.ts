import { api, handleRetriedUnauthorized } from "../../../shared/api/axios";
import type { GrowthReport, ReportQuery } from "../types";
import { growthReportSchema, type GrowthReportDto } from "./reportsDto";
import { mapGrowthReport } from "./reportsMapper";
import { reportQueryParams } from "../utils/reportQuery";

export async function getGrowthReportDto(query: ReportQuery, signal?: AbortSignal): Promise<GrowthReportDto> {
  try {
    const { data } = await api.get<unknown>("/reports/growth/", {
      params: reportQueryParams(query),
      signal,
    });
    signal?.throwIfAborted();
    const dto = growthReportSchema.parse(data);
    const matches = query.period === "custom"
      ? dto.period === "custom" && dto.range.start_date === query.start_date &&
        dto.range.end_date === query.end_date
      : dto.period === query.period && (!query.date || dto.date === query.date);
    if (!matches || dto.filters.habit_id !== (query.habit_id ?? null) ||
        (query.habit_id !== undefined && (!dto.options.habits.some((habit) => habit.id === query.habit_id) ||
          dto.habits.some((habit) => habit.id !== query.habit_id)))) {
      throw new Error("Report response does not match the requested dates or habit.");
    }
    return dto;
  } catch (error: unknown) {
    if (!signal?.aborted) handleRetriedUnauthorized(error);
    throw error;
  }
}

export async function getGrowthReport(query: ReportQuery, signal?: AbortSignal): Promise<GrowthReport> {
  return mapGrowthReport(await getGrowthReportDto(query, signal));
}
