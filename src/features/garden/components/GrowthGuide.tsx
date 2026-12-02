import { getPlantImages } from "../utils/gardenAssets";
import { stageLabels } from "../utils/growthStage";
import type { GrowthStage } from "../services/garden.types";

// Reversed to preserve the right-to-left visual ordering in the Figma design.
const stages: GrowthStage[] = ["bloom", "plant", "seedling", "sprout", "seed"];

export function GrowthGuide() {
  return (
    <section className="rounded-[20px] border border-[#e9dfdf] bg-white p-5 shadow-[0_4px_18px_rgba(110,41,72,0.03)] max-[700px]:px-[10px] max-[700px]:py-4">
      <h2 className="text-[18px] leading-[1.9] font-bold text-[#6e2948] max-[700px]:text-[16px]">
        از یک بذر کوچک تا شکوفایی
      </h2>
      <div className="mt-4 grid grid-cols-5 gap-1 overflow-hidden [direction:ltr]">
        {stages.map((stage) => (
          <div className="flex flex-col items-center gap-1 text-[12px] leading-[1.9] text-[#75616a] max-[700px]:text-[10px]" key={stage}>
            <img className="h-[78px] w-[78px] max-[700px]:h-[min(62px,16vw)] max-[700px]:w-[min(62px,16vw)]" src={getPlantImages("daisy", stage).full} alt="" aria-hidden="true" />
            <span>{stageLabels[stage]}</span>
          </div>
        ))}
      </div>
      <p className="mt-1 text-[12px] leading-[1.9] text-[#75616a] max-[700px]:px-[6px]">
        رشد گیاه با تداوم عادت پیش می‌رود؛ هر مرحله، یک قدم رو به جلوست.
      </p>
    </section>
  );
}
