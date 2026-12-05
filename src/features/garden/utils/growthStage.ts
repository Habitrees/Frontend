import type { GrowthStage } from "../services/garden.types";

export const stageLabels: Record<GrowthStage, string> = {
  seed: "بذر",
  sprout: "جوانه",
  seedling: "نهال",
  plant: "گیاه",
  bloom: "شکوفایی",
};

export function normalizeProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;

  return Math.min(100, Math.max(0, value));
}

export function formatPercent(progress: number): string {
  return `${normalizeProgress(progress).toLocaleString("fa-IR", {
    maximumFractionDigits: 0,
  })}٪`;
}