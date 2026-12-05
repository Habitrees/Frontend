import { SidebarToggle } from "../../../app/layout/SidebarToggle";
import { assetUrl } from "../utils/gardenAssets";

export function GardenIcon({ file, size = 20 }: { file: string; size?: number }) {
  return <img src={assetUrl(file)} width={size} height={size} alt="" aria-hidden="true" />;
}

export function GardenHeader() {
  return (
    <header className="flex h-[76px] items-center gap-4 border-b border-[#e9dfdf] bg-[#fffcf9] px-8 max-[700px]:h-[68px] max-[700px]:gap-[10px] max-[700px]:px-4">
      <SidebarToggle />
      <div className="order-last flex items-center gap-4 [direction:ltr] max-[700px]:gap-[10px]">
        <button className="h-10 w-10 rounded-[14px] bg-[#f5eaef] text-[16px] leading-[1.9] font-bold text-[#84465b] max-[700px]:h-9 max-[700px]:w-9 max-[700px]:rounded-xl" type="button" aria-label="نمایه سارا">س</button>
        <button className="grid h-[22px] w-[22px] place-items-center" type="button" aria-label="اعلان‌ها">
          <GardenIcon file="ebffe.svg" size={22} />
        </button>
      </div>
      <h1 className="flex-1 text-right text-[22px] leading-none font-extrabold max-[1100px]:order-0 max-[700px]:text-[18px]">
        باغچه من
      </h1>
    </header>
  );
}
