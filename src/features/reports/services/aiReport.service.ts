import axios from "axios";
import type { ReportMode } from "../types";
import type { GrowthReportDto } from "./reportsDto";
import { toPickerDateKey } from "../utils/reportDate";

// Enable custom AI only after the n8n workflow confirms the custom contract.
export function supportsAIReportMode(mode: ReportMode): boolean {
  return mode !== "custom" || import.meta.env.VITE_ENABLE_CUSTOM_REPORT_AI === "true";
}

const AI_REPORT_WEBHOOK =
  "https://habitree-n8n.liara.run/webhook/habitree-weekly-ai-report";

export interface AIReportHabit {
  habit_id: number | null;
  title: string;
  visibility: "personal" | "group";
  completion_rate: number;
  analysis?: string;
  recommendation?: string;
  cause_analysis?: string;
  improvement_recommendation?: string;
}

export interface AIReportResponse {
  status: "success";
  data: {
    report_id: string;
    report_type: ReportMode;
    language: "fa";
    generated_at: string;
    period: {
      start_date: string | null;
      end_date: string | null;
      label: string | null;
    };
    weekly_progress: {
      completion_rate: number;
      previous_completion_rate: number | null;
      change_percentage_points: number | null;
      trend: "improving" | "declining" | "stable" | "unknown";
      analysis: string;
    };
    successful_habits: AIReportHabit[];
    struggling_habits: AIReportHabit[];
    other_habits: unknown[];
    overall_analysis: {
      summary: string;
      general_recommendation: string;
      action_items: string[];
      next_week_recommendations: string[];
    };
  };
}

export async function generateAIReport(
  report: GrowthReportDto,
  previousCompletionRate: number | null,
): Promise<AIReportResponse> {
  if (!supportsAIReportMode(report.period)) throw new Error("Custom AI reports are not enabled.");
  const payload = {
    report_type: report.period,
    language: "fa",
    period: {
      start_date: report.range.start_date,
      end_date: report.range.end_date,
    },
    summary: {
      completion_rate: report.summary.success_rate,
      previous_completion_rate: previousCompletionRate,
    },
    habits: report.habits.map((habit) => ({
      habit_id: habit.id,
      title: habit.title,
      visibility: habit.visibility,
      habit_kind: habit.habit_kind,
      goal_type: habit.goal_type,
      period_type: habit.period_type,
      success_count: habit.success_count,
      failure_count: habit.failure_count,
      pending_count: habit.pending_count,
      due_count: habit.due_count,
      completion_rate: habit.success_rate,
      current_streak: habit.current_streak,
      best_streak: habit.best_streak,
      streak_unit: habit.streak_unit,
      status: habit.challenge_status,
      participation_status: habit.participation_status,
    })),
  };

  const response = await axios.post<AIReportResponse>(
    AI_REPORT_WEBHOOK,
    payload,
    {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: 120000,
    },
  );

  if (
    response.data?.status !== "success" ||
    !response.data.data ||
    response.data.data.report_type !== report.period
  ) {
    throw new Error("پاسخ گزارش هوشمند معتبر نیست.");
  }

  if (report.filters.habit_id !== null) {
    const { successful_habits, struggling_habits } = response.data.data;
    if (!Array.isArray(successful_habits) || !Array.isArray(struggling_habits) ||
        [...successful_habits, ...struggling_habits].some((habit) => habit.habit_id !== report.filters.habit_id)) {
      throw new Error("پاسخ تحلیل با عادت انتخاب‌شده مطابقت ندارد.");
    }
  }

  if (report.period === "custom") {
    const period = response.data.data.period;
    const matches = (actual: string | null | undefined, expected: string) =>
      actual === expected || actual === toPickerDateKey(expected);
    if (!matches(period?.start_date, report.range.start_date) ||
        !matches(period?.end_date, report.range.end_date)) {
      throw new Error("پاسخ تحلیل با بازه انتخاب‌شده مطابقت ندارد.");
    }
  }

  return response.data;
}
