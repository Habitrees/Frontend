export type PlantKind = "daisy" | "bluebell" | "lavender";

export type GrowthStage =
  | "seed"
  | "sprout"
  | "seedling"
  | "plant"
  | "bloom";

// مقادیر دریافتی از بک‌اند
export type ApiGrowthStageCode =
  | "seed"
  | "sprout"
  | "small_plant"
  | "growing"
  | "complete";

export type GardenFilter = "all" | "growing" | "complete";

export type Habit = {
  id: string;
  name: string;
  kind: PlantKind;
  growthStage: GrowthStage;
  progress: number;
  schedule: string;
  speciesLabel?: string;
};

export type GardenSlot = string | null;