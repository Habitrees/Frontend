
// import type { Habit } from "../services/garden.types";
// import { plantNames } from "../utils/gardenAssets";
// import { formatPercent } from "../utils/growthStage";

// type Props = {
//   habits: Habit[];
//   selectedIds: (string | null)[];
//   onToggle: (id: string) => void | Promise<void>;
//   onClose: () => void;

//   isLoading?: boolean;
//   isUpdating?: boolean;
//   error?: string | null;
// };

// export function GardenHabitPicker({
//   habits,
//   selectedIds,
//   onToggle,
//   onClose,
//   isLoading = false,
//   isUpdating = false,
//   error = null,
// }: Props) {
//   const chosenCount = selectedIds.filter(Boolean).length;
//   const isFull = chosenCount >= 5;

//   return (
//     <div
//       className="absolute top-[62px] right-4 z-[12] max-h-[calc(100%_-_80px)] w-[340px] max-w-[calc(100%_-_32px)] overflow-auto rounded-2xl border border-[#e9dfdf] bg-[#fffcf9] p-[14px] shadow-[0_10px_36px_rgba(57,44,49,0.18)] [direction:rtl] max-[700px]:top-[54px] max-[700px]:right-3 max-[700px]:max-h-[calc(100%_-_66px)] max-[700px]:w-[310px] max-[700px]:max-w-[calc(100%_-_24px)]"
//       role="dialog"
//       aria-label="انتخاب عادت‌های باغچه"
//       aria-busy={isLoading || isUpdating}
//     >
//       {/* Header */}
//       <div className="flex items-start justify-between gap-3">
//         <div>
//           <strong className="block text-[15px] font-bold text-[#6e2948]">
//             عادت‌های باغچه
//           </strong>

//           <small className="mt-1 block text-[11px] text-[#75616a]">
//             {chosenCount.toLocaleString("fa-IR")} از ۵ جایگاه پر شده
//           </small>
//         </div>

//         <button
//           type="button"
//           className="text-[24px] leading-none text-[#84465b]"
//           onClick={onClose}
//           aria-label="بستن فهرست"
//         >
//           ×
//         </button>
//       </div>

//       <p className="my-3 text-[11px] leading-[1.8] text-[#75616a]">
//         حداکثر ۵ عادت در باغچه نمایش داده می‌شود.
//         برای جایگزینی، اول یکی از انتخاب‌ها را بردار.
//       </p>

//       {/* Error */}
//       {error && (
//         <div
//           className="my-2 rounded-lg bg-red-50 px-3 py-2 text-[12px] leading-6 text-red-600"
//           role="alert"
//         >
//           {error}
//         </div>
//       )}

//       {/* Loading habits */}
//       {isLoading ? (
//         <div
//           className="py-6 text-center text-[12px] text-[#75616a]"
//           role="status"
//         >
//           در حال دریافت عادت‌ها...
//         </div>
//       ) : habits.length === 0 ? (
//         /* Empty habits */
//         <div className="py-6 text-center text-[12px] text-[#75616a]">
//           هنوز عادتی برای انتخاب وجود ندارد.
//         </div>
//       ) : (
//         /* Habits list */
//         <div className="flex flex-col gap-[6px]">
//           {habits.map((habit) => {
//             const selected = selectedIds.includes(habit.id);

//             const disabled =
//               isUpdating || (isFull && !selected);

//             return (
//               <button
//                 type="button"
//                 key={habit.id}
//                 className={`flex w-full items-center gap-[10px] rounded-[10px] border p-[9px] text-right transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
//                   selected
//                     ? "border-[#84465b] bg-[#f5eaef]"
//                     : "border-[#e9dfdf] bg-white"
//                 }`}
//                 onClick={() => void onToggle(habit.id)}
//                 disabled={disabled}
//                 aria-pressed={selected}
//               >
//                 {/* Selection Icon */}
//                 <span
//                   className="grid h-[23px] w-[23px] flex-[0_0_23px] place-items-center rounded-[7px] bg-[#edf2ee] text-[#84465b]"
//                   aria-hidden="true"
//                 >
//                   {selected ? "✓" : "+"}
//                 </span>

//                 {/* Habit Information */}
//                 <span className="flex-1 text-[13px] font-bold">
//                   {habit.name}

//                   <small className="block text-[11px] font-normal text-[#75616a]">
//                     {habit.speciesLabel ?? plantNames[habit.kind]}
//                   </small>
//                 </span>

//                 {/* Progress */}
//                 <span className="text-[11px] text-[#84465b]">
//                   {formatPercent(habit.progress)}
//                 </span>
//               </button>
//             );
//           })}
//         </div>
//       )}

//       {/* Updating Status */}
//       {isUpdating && (
//         <p
//           className="mt-3 text-center text-[11px] text-[#84465b]"
//           role="status"
//         >
//           در حال ذخیره تغییرات...
//         </p>
//       )}
//     </div>
//   );
// }
import type { Habit } from "../services/garden.types";
import { plantNames } from "../utils/gardenAssets";
import { formatPercent } from "../utils/growthStage";

type Props = {
  habits: Habit[];
  selectedIds: (string | null)[];
  onToggle: (id: string) => void | Promise<void>;
  onClose: () => void;

  isLoading?: boolean;
  isUpdating?: boolean;
  error?: string | null;
};

export function GardenHabitPicker({
  habits,
  selectedIds,
  onToggle,
  onClose,
  isLoading = false,
  isUpdating = false,
  error = null,
}: Props) {
  const chosenCount = selectedIds.filter(Boolean).length;
  const isFull = chosenCount >= 5;

  return (
    <div
      id="garden-habit-picker"
      
className="absolute left-0 right-auto top-full z-[30] mt-2 max-h-[400px] w-[340px] max-w-[calc(100vw-48px)] overflow-auto rounded-2xl border border-[#e9dfdf] bg-[#fffcf9] p-[14px] shadow-[0_10px_36px_rgba(57,44,49,0.18)] [direction:rtl] max-[700px]:w-[310px]"

      role="dialog"
      aria-label="انتخاب عادت‌های باغچه"
      aria-busy={isLoading || isUpdating}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <strong className="block text-[15px] font-bold text-[#6e2948]">
            عادت‌های باغچه
          </strong>

          <small className="mt-1 block text-[11px] text-[#75616a]">
            {chosenCount.toLocaleString("fa-IR")} از ۵ جایگاه پر شده
          </small>
        </div>

        <button
          type="button"
          className="text-[24px] leading-none text-[#84465b]"
          onClick={onClose}
          aria-label="بستن فهرست"
        >
          ×
        </button>
      </div>

      <p className="my-3 text-[11px] leading-[1.8] text-[#75616a]">
        حداکثر ۵ عادت در باغچه نمایش داده می‌شود.
        برای جایگزینی، اول یکی از انتخاب‌ها را بردار.
      </p>

      {/* Error */}
      {error && (
        <div
          className="my-2 rounded-lg bg-red-50 px-3 py-2 text-[12px] leading-6 text-red-600"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* Loading habits */}
      {isLoading ? (
        <div
          className="py-6 text-center text-[12px] text-[#75616a]"
          role="status"
        >
          در حال دریافت عادت‌ها...
        </div>
      ) : habits.length === 0 ? (
        /* Empty habits */
        <div className="py-6 text-center text-[12px] text-[#75616a]">
          هنوز عادتی برای انتخاب وجود ندارد.
        </div>
      ) : (
        /* Habits list */
        <div className="flex flex-col gap-[6px]">
          {habits.map((habit) => {
            const selected = selectedIds.includes(habit.id);

            const disabled =
              isUpdating || (isFull && !selected);

            return (
              <button
                type="button"
                key={habit.id}
                className={`flex w-full items-center gap-[10px] rounded-[10px] border p-[9px] text-right transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                  selected
                    ? "border-[#84465b] bg-[#f5eaef]"
                    : "border-[#e9dfdf] bg-white"
                }`}
                onClick={() => void onToggle(habit.id)}
                disabled={disabled}
                aria-pressed={selected}
              >
                {/* Selection Icon */}
                <span
                  className="grid h-[23px] w-[23px] flex-[0_0_23px] place-items-center rounded-[7px] bg-[#edf2ee] text-[#84465b]"
                  aria-hidden="true"
                >
                  {selected ? "✓" : "+"}
                </span>

                {/* Habit Information */}
                <span className="flex-1 text-[13px] font-bold">
                  {habit.name}

                  <small className="block text-[11px] font-normal text-[#75616a]">
                    {habit.speciesLabel ?? plantNames[habit.kind]}
                  </small>
                </span>

                {/* Progress */}
                <span className="text-[11px] text-[#84465b]">
                  {formatPercent(habit.progress)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Updating Status */}
      {isUpdating && (
        <p
          className="mt-3 text-center text-[11px] text-[#84465b]"
          role="status"
        >
          در حال ذخیره تغییرات...
        </p>
      )}
    </div>
  );
}
