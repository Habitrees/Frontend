import type { Habit } from "../services/garden.types";
import { getCardImage, plantNames } from "../utils/gardenAssets";
import {
  formatPercent,
  normalizeProgress,
  stageLabels,
} from "../utils/growthStage";

type Props = { habit: Habit; selected: boolean; onSelect: () => void };

export function PlantCard({ habit, selected, onSelect }: Props) {
  return (
    <article className="flex min-w-0 flex-col gap-[10px] [direction:rtl]">
      <button
        className={`flex h-[184px] w-full flex-col items-center gap-1 rounded-[14px] border p-[10px] max-[700px]:h-[170px] ${
          selected ? "border-2 border-[#84465b] bg-[#f5eaef]" : "border-[#e9dfdf] bg-[#fffcf9]"
        }`}
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
      >
        <img className="h-[104px] w-[104px] max-[700px]:h-[94px] max-[700px]:w-[94px]" src={getCardImage(habit)} alt="" aria-hidden="true" />
        <strong className="text-[14px] leading-[1.9] font-bold">{habit.name}</strong>
        <span className="text-[12px] leading-[1.9] text-[#75616a]">
          {habit.speciesLabel ?? plantNames[habit.kind]} • {stageLabels[habit.growthStage]}
        </span>
      </button>
      <div className="flex gap-2 text-[12px] leading-[1.9] text-[#75616a]">
        <span className="flex-1">رشد گیاه</span>
        <strong className="text-[14px] leading-[1.9] font-bold text-[#84465b]">{formatPercent(habit.progress)}</strong>
      </div>
      <div className="h-[7px] overflow-hidden rounded-full bg-[#f5eaef] [direction:rtl]" aria-label={`${formatPercent(habit.progress)} رشد`}>
        <span className="block h-full rounded-[inherit] bg-[#84465b]" style={{ width: `${normalizeProgress(habit.progress)}%` }} />
      </div>
      <p className="text-[12px] leading-[1.9] text-[#75616a]">{habit.schedule}</p>
    </article>
  );
}
