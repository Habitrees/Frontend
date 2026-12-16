import type { Habit } from "../services/garden.types";
import { assetUrl } from "../utils/gardenAssets";
import { formatPercent, stageLabels } from "../utils/growthStage";
import { AnimatedPlant } from "./AnimatedPlant";

// 1644a.png is 1584 × 672. The centered 2:1 crop trims 120px per side.
const imageWidth = 1584;
const imageHeight = 672;
const cropWidth = imageHeight * 2;
const cropLeft = (imageWidth - cropWidth) / 2;

// Soil centers in source pixels, in visibleHabits order.
const positions = [
  { x: 1053, y: 301, labelAbove: true, labelOffset: "-2cqw" },
  { x: 414, y: 470, labelAbove: false, labelOffset: "0px" },
  { x: 1100, y: 487, labelAbove: false, labelOffset: "0px" },
  { x: 588, y: 302, labelAbove: true, labelOffset: "0px" },
  { x: 1271, y: 382, labelAbove: true, labelOffset: "1.5cqw" },
].map(({ x, y, ...label }) => ({
  ...label,
  left: `${((x - cropLeft) / cropWidth) * 100}%`,
  top: `${(y / imageHeight) * 100}%`,
}));

type Props = {
  visibleHabits: (Habit | null)[];
  onPickerOpenChange: (open: boolean) => void;
  isLoadingGarden: boolean;
};

export function GardenScene({
  visibleHabits,
  onPickerOpenChange,
  isLoadingGarden,
}: Props) {
  return (
    <section
      className="relative w-full overflow-hidden rounded-3xl bg-[#dee8c9] [direction:ltr] max-[700px]:rounded-[20px]"
      style={{ aspectRatio: "2 / 1", containerType: "inline-size" }}
      aria-label="نمای باغچه من"
    >
      <img
        className="absolute inset-0 h-full w-full object-cover object-center"
        src={assetUrl("1644a.png")}
        alt="باغچه‌ای سرسبز با مسیر سنگی و گل‌های رنگارنگ"
      />

      {isLoadingGarden ? (
        <div
          className="absolute inset-0 z-[5] grid place-items-center bg-white/30 text-[#6e2948]"
          role="status"
          aria-live="polite"
        >
          در حال دریافت اطلاعات باغچه...
        </div>
      ) : (
        visibleHabits.map((habit, index) => {
          const position = positions[index];
          if (!position) return null;

          const { left, top, labelAbove, labelOffset } = position;

          // Anchor the plant base at 80% of its transparent square.
          // Labels are outside the flow so text cannot move the plant.
          return (
            <div
              key={index}
              className="absolute aspect-square [direction:rtl]"
              style={{
                left,
                top,
                width: "min(12cqw, 140px)",
                transform: "translate(-50%, -80%)",
              }}
            >
              {habit ? (
                <>
                  <AnimatedPlant habit={habit} index={index} />
                  <div
                    title={habit.name}
                    className="absolute flex flex-col items-center rounded-xl border border-[#e7dfcc] bg-[#fffcf9] text-center shadow-[0_3px_10px_rgba(57,44,49,0.09)]"
                    style={{
                      left: `calc(50% + ${labelOffset})`,
                      transform: "translateX(-50%)",
                      ...(labelAbove ? { bottom: "100%" } : { top: "100%" }),
                      width: labelAbove ? "min(18.5cqw, 154px)" : "min(28cqw, 154px)",
                      padding: "min(0.5cqw, 4px) min(0.8cqw, 8px)",
                      lineHeight: 1.35,
                    }}
                  >
                    <strong
                      className="w-full truncate font-bold"
                      style={{ fontSize: "clamp(10px, 2.8cqw, 14px)" }}
                    >
                      {habit.name}
                    </strong>
                    <span
                      className="w-full truncate text-[#526f60]"
                      style={{ fontSize: "clamp(9px, 2.4cqw, 12px)" }}
                    >
                      {stageLabels[habit.growthStage]} • {formatPercent(habit.progress)}
                    </span>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  className="absolute left-1/2 flex cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border border-dashed border-[#84465b] bg-[rgba(255,252,249,0.95)] text-[#84465b]"
                  style={{
                    top: "80%",
                    marginLeft: ["-1cqw", "0px", "0px", "3cqw", "2cqw"][index],
                    transform: labelAbove ? "translate(-50%, -95%)" : "translate(-50%, -25%)",
                    width: "min(17cqw, 105px)",
                    height: "clamp(24px, 7cqw, 50px)",
                    fontSize: "clamp(9px, 2.6cqw, 12px)",
                  }}
                  onClick={() => onPickerOpenChange(true)}
                  aria-label="انتخاب عادت برای این جای خالی"
                >
                  <span className="text-[1.5em] leading-none">＋</span>
                  جای خالی
                </button>
              )}
            </div>
          );
        })
      )}
    </section>
  );
}
