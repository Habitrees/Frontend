import type { GrowthStage, Habit, PlantKind } from "../services/garden.types";


export const GARDEN_ASSETS = "/assets/garden";
export const assetUrl = (filename: string) => `${GARDEN_ASSETS}/${filename}`;

// These are the same 3 illustrated species used by the garden, cards and modal.
export const plantNames: Record<PlantKind, string> = {
  daisy: "گل صورتی",
  bluebell: "گل زنگوله‌ای آبی",
  lavender: "اسطوخودوس",
};

export type PlantImageSet = {
  full: string;
  base: string;
  leaves?: string;
  blossoms?: string;
};

// All files are exported with identical 320x320 transparent canvases.
// This ensures layered images align perfectly, including on mobile.
export function getPlantImages(kind: PlantKind, stage: GrowthStage): PlantImageSet {
  const folder = `/assets/garden/plants/${kind}/${stage}`;
  if (stage === "seed") {
    return { full: `${folder}/full.png`, base: `${folder}/full.png` };
  }
  return {
    full: `${folder}/full.png`,
    base: `${folder}/base.png`,
    leaves: `${folder}/leaves.png`,
    ...(stage === "plant" || stage === "bloom"
      ? { blossoms: `${folder}/blossoms.png` }
      : {}),
  };
}

// A complete, unanimated image is used in cards and the growth guide.
export function getCardImage(habit: Habit): string {
  return getPlantImages(habit.kind, habit.growthStage).full;
}

export function getSceneImage(habit: Habit): string {
  return getPlantImages(habit.kind, habit.growthStage).full;
}
