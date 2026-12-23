import { api, handleRetriedUnauthorized } from "../../../shared/api/axios";
import type { GrowthReport, ReportQuery } from "../types";
import { growthReportSchema } from "./reportsDto";
import { mapGrowthReport } from "./reportsMapper";

export async function getGrowthReport(query: ReportQuery, signal?: AbortSignal): Promise<GrowthReport> {
  try {
    const { data } = await api.get<unknown>("/reports/growth/", {
      params: query,
      signal,
    });
    signal?.throwIfAborted();
    const dto = growthReportSchema.parse(data);
    if (dto.period !== query.period || (query.date && dto.date !== query.date)) {
      throw new Error("Report response does not match the requested period.");
    }
    return mapGrowthReport(dto);
  } catch (error: unknown) {
    if (!signal?.aborted) handleRetriedUnauthorized(error);
    throw error;
  }
}
