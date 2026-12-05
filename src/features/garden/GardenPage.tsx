

// import { useState } from "react";

// import { Button } from "../../shared/components/Button";

// import {
//   GardenHeader,
//   GardenIcon,
//   GardenMobileDrawer,
// } from "./components/GardenLayout";

// import { GardenScene } from "./components/GardenScene";
// import { GrowthGuide } from "./components/GrowthGuide";
// import { PlantCard } from "./components/PlantCard";

// import { useGarden } from "./hooks/useGarden";

// import type { GardenFilter } from "./services/garden.types";

// const headingClass =
//   "text-[#6e2948] text-[18px] leading-[1.9] font-bold max-[700px]:text-[16px]";

// export default function GardenPage() {
//   const [menuOpen, setMenuOpen] = useState(false);
//   const [pickerOpen, setPickerOpen] = useState(false);

//   const garden = useGarden();

//   // باز و بسته کردن منوی انتخاب عادت‌ها
//   function handlePickerOpenChange(open: boolean) {
//     if (open) {
//       void garden.loadHabits();
//     }

//     setPickerOpen(open);
//   }

//   const tabs: { value: GardenFilter; label: string }[] = [
//     { value: "all", label: "همه" },
//     { value: "growing", label: "درحال‌رشد" },
//     { value: "complete", label: "تکمیل‌شده" },
//   ];

//   return (
//     <div
//       dir="rtl"
//       className="flex min-h-[100dvh] bg-[#fffcf9] font-sans text-[#392c31]"
//     >
//       {/* Mobile Drawer */}
//       <GardenMobileDrawer
//         open={menuOpen}
//         onClose={() => setMenuOpen(false)}
//       />

//       {/* Sidebar intentionally removed */}

//       <div className="min-w-0 flex-1 overflow-hidden">

//         {/* Top Header */}
//         <GardenHeader onMenu={() => setMenuOpen(true)} />

//         <main
//           id="main"
//           className="flex flex-col gap-6 p-7 max-[700px]:gap-5 max-[700px]:px-4 max-[700px]:py-5"
//         >
//           {/* Page Heading */}
//           <section className="flex flex-col gap-2">
//             <div className="flex items-center gap-5 max-[700px]:items-start">
//               <h2 className="flex-1 text-[26px] leading-none font-extrabold text-[#6e2948] max-[700px]:pt-2 max-[700px]:text-[22px]">
//                 باغچه من
//               </h2>

//               <Button
//                 variant="brand"
//                 className="h-auto! min-h-12 w-auto! gap-2 rounded-xl! px-6! py-2! text-[15px]! leading-[1.9] transition-[background-color,transform] duration-150 active:translate-y-px max-[700px]:min-h-11 max-[700px]:px-[14px]! max-[700px]:py-[7px]! max-[700px]:text-[14px]! max-[370px]:w-11! max-[370px]:px-0!"
//                 onClick={() => handlePickerOpenChange(true)}
//               >
//                 <span className="max-[370px]:hidden">
//                   افزودن عادت
//                 </span>

//                 <GardenIcon file="4ca6d.svg" size={18} />
//               </Button>
//             </div>

//             <p className="text-[14px] leading-[1.9] text-[#75616a]">
//               هر عادت، ریشه‌ای برای حال خوب تو. اینجا داستان رشد تو زنده است.
//             </p>
//           </section>

//           {/* Garden Error */}
//           {garden.error && (
//             <p
//               className="rounded-lg bg-red-50 p-3 text-[#a43d50]"
//               role="alert"
//             >
//               {garden.error}
//             </p>
//           )}

//           {/* Garden Scene */}
//           <GardenScene
//             habits={garden.habits}
//             visibleHabits={garden.visibleHabits}
//             selectedIds={garden.slots}
//             pickerOpen={pickerOpen}
//             onPickerOpenChange={handlePickerOpenChange}
//             onToggleHabit={(id) => void garden.toggleHabit(id)}
//             isLoadingGarden={garden.isLoadingGarden}
//             isLoadingHabits={garden.isLoadingHabits}
//             isUpdatingHabit={garden.isUpdatingHabit}
//             pickerError={garden.pickerError}
//           />

//           {/* Garden Message */}
//           <section className="flex items-center gap-3 rounded-[20px] border border-[#e9dfdf] bg-[#edf2ee] p-5 shadow-[0_4px_18px_rgba(110,41,72,0.03)] max-[700px]:items-start max-[700px]:p-4">
//             <div className="flex-1">
//               <h2 className={headingClass}>
//                 باغچه‌ات هر روز زنده‌تر می‌شود
//               </h2>

//               <p className="text-[14px] leading-[1.9] text-[#75616a] max-[700px]:text-[12px]">
//                 {garden.chosenHabits.length === 0
//                   ? "با انتخاب اولین عادت، باغچه‌ات را بساز."
//                   : garden.chosenHabits.length < 5
//                     ? `${5 - garden.chosenHabits.length} جای خالی دیگر برای عادت‌هایت باقی مانده است.`
//                     : "همه جایگاه‌های باغچه پر شده‌اند."}
//               </p>
//             </div>

//             <GardenIcon file="52085.svg" size={28} />
//           </section>

//           {/* Growth Guide */}
//           <GrowthGuide />

//           {/* My Plants */}
//           <section className="flex flex-col gap-5">
//             <h2 className={headingClass}>
//               گیاه‌های من
//             </h2>

//             {/* Garden Filters */}
//             <div
//               className="grid grid-cols-3 gap-2 max-[700px]:gap-[6px]"
//               role="group"
//               aria-label="فیلتر گیاه‌ها"
//             >
//               {tabs.map((tab) => (
//                 <button
//                   key={tab.value}
//                   type="button"
//                   className={`min-h-12 rounded-xl border px-2 py-2 text-[12px] leading-[1.9] max-[700px]:min-h-11 max-[700px]:px-[2px] max-[700px]:py-[6px] max-[700px]:text-[11px] ${
//                     garden.filter === tab.value
//                       ? "border-[#84465b] bg-[#f5eaef] text-[#84465b]"
//                       : "border-[#e9dfdf] bg-white text-[#75616a]"
//                   }`}
//                   aria-pressed={garden.filter === tab.value}
//                   onClick={() => garden.setFilter(tab.value)}
//                 >
//                   {tab.label} (
//                   {garden.counts[tab.value].toLocaleString("fa-IR")})
//                 </button>
//               ))}
//             </div>

//             {/* Plants Grid */}
//             <div className="grid grid-cols-5 gap-4 [direction:ltr] max-[1100px]:grid-cols-3 max-[1100px]:gap-y-6 max-[700px]:grid-cols-2 max-[700px]:gap-x-[10px] max-[700px]:gap-y-5 max-[370px]:grid-cols-1">
//               {garden.filteredHabits.map((habit) => (
//                 <PlantCard
//                   key={habit.id}
//                   habit={habit}
//                   selected={garden.selectedPlantId === habit.id}
//                   onSelect={() => garden.setSelectedPlantId(habit.id)}
//                 />
//               ))}
//             </div>
//           </section>
//         </main>

//         {/* Footer */}
//         <footer className="h-[63px] p-5 text-center text-[12px] leading-[1.9] text-[#75616a]">
//           رشد، نتیجه قدم‌های کوچک و پیوسته توست.
//         </footer>
//       </div>
//     </div>
//   );
// }

import { useState } from "react";

import { Button } from "../../shared/components/Button";

import {
  GardenHeader,
  GardenIcon,
  GardenMobileDrawer,
} from "./components/GardenLayout";

import { GardenScene } from "./components/GardenScene";
import { GardenHabitPicker } from "./components/GardenHabitPicker";
import { GrowthGuide } from "./components/GrowthGuide";
import { PlantCard } from "./components/PlantCard";

import { useGarden } from "./hooks/useGarden";

import type { GardenFilter } from "./services/garden.types";

const headingClass =
  "text-[#6e2948] text-[18px] leading-[1.9] font-bold max-[700px]:text-[16px]";

export default function GardenPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const garden = useGarden();

  // باز و بسته کردن منوی انتخاب عادت‌ها
  function handlePickerOpenChange(open: boolean) {
    if (open) {
      void garden.loadHabits();
    }

    setPickerOpen(open);
  }

  const tabs: { value: GardenFilter; label: string }[] = [
    { value: "all", label: "همه" },
    { value: "growing", label: "درحال‌رشد" },
    { value: "complete", label: "تکمیل‌شده" },
  ];

  return (
    <div
      dir="rtl"
      className="flex min-h-[100dvh] bg-[#fffcf9] font-sans text-[#392c31]"
    >
      {/* Mobile Drawer */}
      <GardenMobileDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />

      {/* Sidebar intentionally removed */}

      <div className="min-w-0 flex-1 overflow-hidden">
        {/* Top Header */}
        <GardenHeader onMenu={() => setMenuOpen(true)} />

        <main
          id="main"
          className="flex flex-col gap-6 p-7 max-[700px]:gap-5 max-[700px]:px-4 max-[700px]:py-5"
        >
          {/* Page Heading */}
          <section className="flex flex-col gap-2">
            <div className="flex items-center gap-5 max-[700px]:items-start">
              <h2 className="flex-1 text-[26px] leading-none font-extrabold text-[#6e2948] max-[700px]:pt-2 max-[700px]:text-[22px]">
                باغچه من
              </h2>

              {/* Garden editor button and its dropdown */}
              <div className="relative z-20 shrink-0">
                <Button
                  variant="brand"
                  className="h-auto! min-h-12 w-auto! shrink-0 whitespace-nowrap rounded-xl! px-5! py-2! text-[14px]! leading-[1.9] text-white! transition-[background-color,transform] duration-150 active:translate-y-px max-[700px]:min-h-11 max-[700px]:px-3! max-[700px]:py-[7px]! max-[700px]:text-[13px]!"
                  onClick={() => handlePickerOpenChange(!pickerOpen)}
                  aria-label="ویرایش باغچه"
                  aria-haspopup="dialog"
                  aria-expanded={pickerOpen}
                  aria-controls="garden-habit-picker"
                >
                  ویرایش باغچه
                </Button>

                {pickerOpen && (
                  <GardenHabitPicker
                    habits={garden.habits}
                    selectedIds={garden.slots}
                    onToggle={(id: string) => void garden.toggleHabit(id)}
                    onClose={() => handlePickerOpenChange(false)}
                    isLoading={garden.isLoadingHabits}
                    isUpdating={garden.isUpdatingHabit}
                    error={garden.pickerError}
                  />
                )}
              </div>
            </div>

            <p className="text-[14px] leading-[1.9] text-[#75616a]">
              هر عادت، ریشه‌ای برای حال خوب تو. اینجا داستان رشد تو زنده است.
            </p>
          </section>

          {/* Garden Error */}
          {garden.error && (
            <p
              className="rounded-lg bg-red-50 p-3 text-[#a43d50]"
              role="alert"
            >
              {garden.error}
            </p>
          )}

          {/* Garden Scene */}
          <GardenScene
            visibleHabits={garden.visibleHabits}
            onPickerOpenChange={handlePickerOpenChange}
            isLoadingGarden={garden.isLoadingGarden}
          />

          {/* Garden Message */}
          <section className="flex items-center gap-3 rounded-[20px] border border-[#e9dfdf] bg-[#edf2ee] p-5 shadow-[0_4px_18px_rgba(110,41,72,0.03)] max-[700px]:items-start max-[700px]:p-4">
            <div className="flex-1">
              <h2 className={headingClass}>
                باغچه‌ات هر روز زنده‌تر می‌شود
              </h2>

              <p className="text-[14px] leading-[1.9] text-[#75616a] max-[700px]:text-[12px]">
                {garden.chosenHabits.length === 0
                  ? "با انتخاب اولین عادت، باغچه‌ات را بساز."
                  : garden.chosenHabits.length < 5
                    ? `${5 - garden.chosenHabits.length} جای خالی دیگر برای عادت‌هایت باقی مانده است.`
                    : "همه جایگاه‌های باغچه پر شده‌اند."}
              </p>
            </div>

            <GardenIcon file="52085.svg" size={28} />
          </section>

          {/* Growth Guide */}
          <GrowthGuide />

          {/* My Plants */}
          <section className="flex flex-col gap-5">
            <h2 className={headingClass}>
              گیاه‌های من
            </h2>

            {/* Garden Filters */}
            <div
              className="grid grid-cols-3 gap-2 max-[700px]:gap-[6px]"
              role="group"
              aria-label="فیلتر گیاه‌ها"
            >
              {tabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  className={`min-h-12 rounded-xl border px-2 py-2 text-[12px] leading-[1.9] max-[700px]:min-h-11 max-[700px]:px-[2px] max-[700px]:py-[6px] max-[700px]:text-[11px] ${
                    garden.filter === tab.value
                      ? "border-[#84465b] bg-[#f5eaef] text-[#84465b]"
                      : "border-[#e9dfdf] bg-white text-[#75616a]"
                  }`}
                  aria-pressed={garden.filter === tab.value}
                  onClick={() => garden.setFilter(tab.value)}
                >
                  {tab.label} (
                  {garden.counts[tab.value].toLocaleString("fa-IR")})
                </button>
              ))}
            </div>

            {/* Plants Grid */}
            <div className="grid grid-cols-5 gap-4 [direction:ltr] max-[1100px]:grid-cols-3 max-[1100px]:gap-y-6 max-[700px]:grid-cols-2 max-[700px]:gap-x-[10px] max-[700px]:gap-y-5 max-[370px]:grid-cols-1">
              {garden.filteredHabits.map((habit) => (
                <PlantCard
                  key={habit.id}
                  habit={habit}
                  selected={garden.selectedPlantId === habit.id}
                  onSelect={() => garden.setSelectedPlantId(habit.id)}
                />
              ))}
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="h-[63px] p-5 text-center text-[12px] leading-[1.9] text-[#75616a]">
          رشد، نتیجه قدم‌های کوچک و پیوسته توست.
        </footer>
      </div>
    </div>
  );
}
