import axios from "axios";
import type { GrowthReportDto } from "./reportsDto";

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
    report_type: "daily" | "weekly" | "monthly";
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

  return response.data;
}
