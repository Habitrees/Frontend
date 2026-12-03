
// import type { Habit } from "../services/garden.types";

// import { assetUrl } from "../utils/gardenAssets";
// import {
//   formatPercent,
//   stageLabels,
// } from "../utils/growthStage";

// import { GardenHabitPicker } from "./GardenHabitPicker";
// import { AnimatedPlant } from "./AnimatedPlant";


// // موقعیت پنج گیاه در باغچه
// const positions = [
//   // نوشیدن آب
//   "left-[60%] top-[60px] flex-col-reverse max-[700px]:left-[51%] max-[700px]:top-[60px]",

//   // مطالعه روزانه
//   "left-[15%] top-[262px] max-[700px]:left-[2%] max-[700px]:top-[288px]",

//   // ورزش صبحگاهی
//   "left-[65%] top-[270px] max-[700px]:left-[51%] max-[700px]:top-[302px]",

//   // ذهن‌آگاهی
//   "left-[27%] top-[120px] max-[700px]:left-[12%] max-[700px]:top-[145px]",

//   // خواب منظم
//   "left-[76.5%] top-[130px] flex-col-reverse max-[700px]:left-[64%] max-[700px]:top-[184px]",
// ];

// const plantClass =
//   "absolute flex w-[14.2%] min-w-[130px] flex-col items-center [direction:rtl] max-[700px]:w-[112px] max-[700px]:min-w-0";

// const labelClass =
//   "flex min-h-[50px] w-full flex-col items-center rounded-xl border border-[#e7dfcc] bg-[#fffcf9] px-2 py-1 text-center leading-[1.9] shadow-[0_3px_10px_rgba(57,44,49,0.09)] max-[700px]:min-h-[43px] max-[700px]:px-[5px] max-[700px]:py-[3px]";

// type Props = {
//   habits: Habit[];
//   visibleHabits: (Habit | null)[];
//   selectedIds: (string | null)[];

//   pickerOpen: boolean;
//   onPickerOpenChange: (open: boolean) => void;
//   onToggleHabit: (id: string) => void;

//   // وضعیت درخواست‌های API
//   isLoadingGarden: boolean;
//   isLoadingHabits: boolean;
//   isUpdatingHabit: boolean;
//   pickerError: string | null;
// };

// export function GardenScene({
//   habits,
//   visibleHabits,
//   selectedIds,

//   pickerOpen,
//   onPickerOpenChange,
//   onToggleHabit,

//   isLoadingGarden,
//   isLoadingHabits,
//   isUpdatingHabit,
//   pickerError,
// }: Props) {
//   return (
//     <section
//       className="relative h-[540px] w-full overflow-hidden rounded-3xl bg-[#dee8c9] [direction:ltr] max-[1100px]:h-[500px] max-[700px]:h-[450px] max-[700px]:rounded-[20px]"
//       aria-label="نمای باغچه من"
//     >
//       {/* Background */}
//       <img
//         className="absolute inset-0 h-full w-full object-cover max-[700px]:object-[51%_center]"
//         src={assetUrl("1644a.png")}
//         alt="باغچه‌ای سرسبز با مسیر سنگی و گل‌های رنگارنگ"
//       />

//       {/* Garden Info */}
//       {/* <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full bg-[#fffcf9] px-3 py-[6px] text-[12px] leading-[1.9] text-[#526f60] [direction:rtl] max-[700px]:top-3 max-[700px]:left-3 max-[700px]:px-[9px] max-[700px]:py-[5px] max-[700px]:text-[10px]">
//         <GardenIcon file="77dbd.svg" size={16} />
//         <span>باغچه سارا • نور ملایم صبح</span>
//       </div> */}

//       {/* Three Dots */}
//       <button
//         type="button"
//         className="absolute top-4 right-4 z-[11] grid h-10 w-10 cursor-pointer place-items-center rounded-xl border border-[#e9dfdf] bg-[#fffcf9] text-[29px] leading-[26px] text-[#6e2948] shadow-[0_3px_10px_rgba(57,44,49,0.09)] hover:bg-[#f5eaef] aria-expanded:bg-[#f5eaef] max-[700px]:top-3 max-[700px]:right-3 max-[700px]:h-9 max-[700px]:w-9"
//         aria-label="انتخاب عادت‌های نمایش‌داده‌شده"
//         aria-expanded={pickerOpen}
//         onClick={() => onPickerOpenChange(!pickerOpen)}
//         title="انتخاب عادت‌ها"
//       >
//         ⋯
//       </button>

//       {/* Habit Picker */}
//       {pickerOpen && (
//         <GardenHabitPicker
//           habits={habits}
//           selectedIds={selectedIds}
//           onToggle={onToggleHabit}
//           onClose={() => onPickerOpenChange(false)}
//           isLoading={isLoadingHabits}
//           isUpdating={isUpdatingHabit}
//           error={pickerError}
//         />
//       )}

//       {/* Garden Loading */}
//       {isLoadingGarden ? (
//         <div
//           className="absolute inset-0 z-[5] grid place-items-center bg-white/30 text-[#6e2948]"
//           role="status"
//           aria-live="polite"
//         >
//           در حال دریافت اطلاعات باغچه...
//         </div>
//       ) : (
//         /* Five Garden Slots */
//         visibleHabits.map((habit, index) => (
//           <div
//             className={`${plantClass} ${positions[index]}`}
//             key={index}
//           >
//             {habit ? (
//               <>
//                 {/* Animated Plant */}
//                 <AnimatedPlant
//                   habit={habit}
//                   index={index}
//                 />

//                 {/* Habit Label */}
//                 <div
//                   className={`${labelClass} ${
//                     index === 0 || index === 4
//                       ? "mb-[-4px] mt-0"
//                       : "mt-[-3px]"
//                   }`}
//                 >
//                   <strong className="text-[14px] leading-[1.9] font-bold max-[700px]:text-[11px]">
//                     {habit.name}
//                   </strong>

//                   <span className="text-[12px] text-[#526f60] max-[700px]:text-[9px]">
//                     {stageLabels[habit.growthStage]} •{" "}
//                     {formatPercent(habit.progress)}
//                   </span>
//                 </div>
//               </>
//             ) : (
//               /* Empty Garden Slot */
//               <button
//                 type="button"
//                 className="mt-[45px] min-h-[50px] min-w-[105px] cursor-pointer rounded-xl border border-dashed border-[#84465b] bg-[rgba(255,252,249,0.95)] p-2 text-[12px] text-[#84465b]"
//                 onClick={() => onPickerOpenChange(true)}
//                 aria-label="انتخاب عادت برای این جای خالی"
//               >
//                 <span className="ml-[5px] text-[22px]">
//                   ＋
//                 </span>
//                 جای خالی
//               </button>
//             )}
//           </div>
//         ))
//       )}
//     </section>
//   );
// }
import type { Habit } from "../services/garden.types";

import { assetUrl } from "../utils/gardenAssets";
import {
  formatPercent,
  stageLabels,
} from "../utils/growthStage";

import { AnimatedPlant } from "./AnimatedPlant";

// موقعیت پنج گیاه در باغچه
const positions = [
  // نوشیدن آب
  "left-[60%] top-[60px] flex-col-reverse max-[700px]:left-[51%] max-[700px]:top-[60px]",

  // مطالعه روزانه
  "left-[15%] top-[262px] max-[700px]:left-[2%] max-[700px]:top-[288px]",

  // ورزش صبحگاهی
  "left-[65%] top-[270px] max-[700px]:left-[51%] max-[700px]:top-[302px]",

  // ذهن‌آگاهی
  "left-[27%] top-[120px] max-[700px]:left-[12%] max-[700px]:top-[145px]",

  // خواب منظم
  "left-[76.5%] top-[130px] flex-col-reverse max-[700px]:left-[64%] max-[700px]:top-[184px]",
];

const plantClass =
  "absolute flex w-[14.2%] min-w-[130px] flex-col items-center [direction:rtl] max-[700px]:w-[112px] max-[700px]:min-w-0";

const labelClass =
  "flex min-h-[50px] w-full flex-col items-center rounded-xl border border-[#e7dfcc] bg-[#fffcf9] px-2 py-1 text-center leading-[1.9] shadow-[0_3px_10px_rgba(57,44,49,0.09)] max-[700px]:min-h-[43px] max-[700px]:px-[5px] max-[700px]:py-[3px]";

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
      className="relative h-[540px] w-full overflow-hidden rounded-3xl bg-[#dee8c9] [direction:ltr] max-[1100px]:h-[500px] max-[700px]:h-[450px] max-[700px]:rounded-[20px]"
      aria-label="نمای باغچه من"
    >
      {/* Background */}
      <img
        className="absolute inset-0 h-full w-full object-cover max-[700px]:object-[51%_center]"
        src={assetUrl("1644a.png")}
        alt="باغچه‌ای سرسبز با مسیر سنگی و گل‌های رنگارنگ"
      />

      {/* Garden Info */}
      {/* <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full bg-[#fffcf9] px-3 py-[6px] text-[12px] leading-[1.9] text-[#526f60] [direction:rtl] max-[700px]:top-3 max-[700px]:left-3 max-[700px]:px-[9px] max-[700px]:py-[5px] max-[700px]:text-[10px]">
        <GardenIcon file="77dbd.svg" size={16} />
        <span>باغچه سارا • نور ملایم صبح</span>
      </div> */}

      {/* Garden Loading */}
      {isLoadingGarden ? (
        <div
          className="absolute inset-0 z-[5] grid place-items-center bg-white/30 text-[#6e2948]"
          role="status"
          aria-live="polite"
        >
          در حال دریافت اطلاعات باغچه...
        </div>
      ) : (
        /* Five Garden Slots */
        visibleHabits.map((habit, index) => (
          <div
            className={`${plantClass} ${positions[index]}`}
            key={index}
          >
            {habit ? (
              <>
                {/* Animated Plant */}
                <AnimatedPlant
                  habit={habit}
                  index={index}
                />

                {/* Habit Label */}
                <div
                  className={`${labelClass} ${
                    index === 0 || index === 4
                      ? "mb-[-4px] mt-0"
                      : "mt-[-3px]"
                  }`}
                >
                  <strong className="text-[14px] leading-[1.9] font-bold max-[700px]:text-[11px]">
                    {habit.name}
                  </strong>

                  <span className="text-[12px] text-[#526f60] max-[700px]:text-[9px]">
                    {stageLabels[habit.growthStage]} •{" "}
                    {formatPercent(habit.progress)}
                  </span>
                </div>
              </>
            ) : (
              /* Empty Garden Slot */
              <button
                type="button"
                className="mt-[45px] min-h-[50px] min-w-[105px] cursor-pointer rounded-xl border border-dashed border-[#84465b] bg-[rgba(255,252,249,0.95)] p-2 text-[12px] text-[#84465b]"
                onClick={() => onPickerOpenChange(true)}
                aria-label="انتخاب عادت برای این جای خالی"
              >
                <span className="ml-[5px] text-[22px]">
                  ＋
                </span>
                جای خالی
              </button>
            )}
          </div>
        ))
      )}
    </section>
  );
}
