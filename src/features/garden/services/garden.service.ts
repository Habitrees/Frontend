import { api } from "../../../shared/api/axios";

import type {
  ApiGrowthStageCode,
  GrowthStage,
  Habit,
  PlantKind,
} from "./garden.types";

// مقدارهای سمت چپ باید دقیقاً با SpeciesEnum بک‌اند یکی باشند.
const speciesToKind: Record<string, PlantKind> = {
  pothos: "daisy",
  sansevieria: "bluebell",
  orchid: "lavender",
};

// تبدیل کد مرحله رشد بک‌اند به نام پوشه تصاویر فرانت
const stageMap: Record<ApiGrowthStageCode, GrowthStage> = {
  seed: "seed",
  sprout: "sprout",
  small_plant: "seedling",
  growing: "plant",
  complete: "bloom",
};

type ApiChallenge = {
  id: number | string;
  title: string;
  schedule?: string | null;
  progress_percentage?: number | string | null;

  plant?: {
    species?: string;
    stage?: {
      stage_code?: string;
    };
  };
};

// پشتیبانی از پاسخ آرایه‌ای یا پاسخ دارای results
function extractResults(data: unknown): ApiChallenge[] {
  if (Array.isArray(data)) {
    return data as ApiChallenge[];
  }

  if (
    data &&
    typeof data === "object" &&
    "results" in data &&
    Array.isArray(data.results)
  ) {
    return data.results as ApiChallenge[];
  }

  throw new Error("ساختار پاسخ API معتبر نیست.");
}

function mapChallenge(item: ApiChallenge): Habit {
  const species = String(item.plant?.species ?? "")
    .trim()
    .toLowerCase();

  const kind = speciesToKind[species];

  if (!kind) {
    throw new Error(`نوع گیاه پشتیبانی نمی‌شود: ${species}`);
  }

  const stageCode = String(item.plant?.stage?.stage_code ?? "")
    .trim()
    .toLowerCase() as ApiGrowthStageCode;

  const growthStage = stageMap[stageCode];

  if (!growthStage) {
    throw new Error(`مرحله رشد نامعتبر است: ${stageCode}`);
  }

  const progress = Number(item.progress_percentage ?? 0);

  return {
    id: String(item.id),
    name: item.title,
    kind,
    growthStage,
    progress: Number.isFinite(progress) ? progress : 0,
    schedule:
      typeof item.schedule === "string" ? item.schedule : "",
  };
}

export const gardenService = {
  // دریافت تمام عادت‌های کاربر برای منوی انتخاب
  async listHabits(): Promise<Habit[]> {
    const { data } = await api.get("/challenges/", {
      params: {
        filter: "all",
      },
    });

    return extractResults(data).map(mapChallenge);
  },

  // دریافت عادت‌های انتخاب‌شده در باغچه
  async listGardenHabits(): Promise<Habit[]> {
    const { data } = await api.get("/challenges/garden/", {
      params: {
        filter: "all",
      },
    });

    return extractResults(data).map(mapChallenge);
  },

  // اضافه یا حذف عادت از باغچه
  async setGardenVisibility(
    id: string,
    showInGarden: boolean
  ): Promise<void> {
    await api.patch(
      `/challenges/${id}/garden/`,
      {
        show_in_garden: showInGarden,
      }
    );
  },
};