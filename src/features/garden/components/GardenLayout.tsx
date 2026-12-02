import { assetUrl } from "../utils/gardenAssets";

const navigation = [
  { label: "عادت‌های من", icon: "2c669.svg" },
  { label: "باغچه من", icon: "ec405.svg", active: true },
  { label: "چالش‌ها", icon: "0ee8d.svg" },
  { label: "گروه‌ها", icon: "8405b.svg" },
  { label: "تنظیمات", icon: "6db6d.svg" },
];

export function GardenIcon({ file, size = 20 }: { file: string; size?: number }) {
  return <img src={assetUrl(file)} width={size} height={size} alt="" aria-hidden="true" />;
}

export function GardenSidebar() {
  return (
    <aside
      className="flex min-h-[100dvh] w-56 flex-[0_0_224px] flex-col items-stretch border-l border-[#e9dfdf] bg-white max-[1100px]:hidden"
      aria-label="منوی اصلی"
    >
      <div className="min-h-[508px] px-6 pt-6 pb-6">
        {/* <div className="mb-7 flex items-center gap-[10px] text-[22px] leading-none font-extrabold text-[#8d425c] [direction:ltr]">
          <span>habitree</span>
          <span className="grid h-[42px] w-[42px] place-items-center rounded-[14px] bg-[#8d425c]">
            <GardenIcon file="73806.svg" size={26} />
          </span>
        </div> */}
        <nav className="flex flex-col gap-2">
          {navigation.map((item) => (
            <a
              href="#main"
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-[14px] leading-[1.9] no-underline ${item.active ? "bg-[#f5eaef] text-[#84465b]" : "text-[#75616a]"}`}
              key={item.label}
            >
              <span className="flex-1">{item.label}</span>
              <GardenIcon file={item.icon} />
            </a>
          ))}
        </nav>
      </div>
      <nav className="flex flex-col gap-2 px-6">
        <a href="#main" className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-[14px] leading-[1.9] text-[#75616a] no-underline">
          <span className="flex-1">گزارش‌ها</span><GardenIcon file="0a014.svg" />
        </a>
        <a href="#main" className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-[14px] leading-[1.9] text-[#75616a] no-underline">
          <span className="flex-1">پروفایل</span><GardenIcon file="becab.svg" />
        </a>
      </nav>
      <div className="m-6 h-[183px] rounded-[20px] border border-[#e9dfdf] bg-[#edf2ee] p-5 leading-[1.9] text-[#75616a] shadow-[0_4px_18px_rgba(110,41,72,0.03)]">
        <h2 className="mb-4 text-[18px] leading-[1.9] font-bold text-[#6e2948]">یک برگ تازه</h2>
        <p className="mb-[14px] text-[14px]">قدم‌های کوچک امروزت،<br />ریشه‌های فرداست.</p>
        <small className="text-[12px] text-[#84465b]">با مهربانی ادامه بده</small>
      </div>
      <p className="mx-6 mt-[-8px] mb-6 text-[12px] leading-[1.9] text-[#75616a]">
        سارا محمدی • حساب شخصی
      </p>
    </aside>
  );
}

export function GardenHeader({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="flex h-[76px] items-center gap-4 border-b border-[#e9dfdf] bg-[#fffcf9] px-8 max-[700px]:h-[68px] max-[700px]:gap-[10px] max-[700px]:px-4">
      <div className="flex items-center gap-4 [direction:ltr] max-[700px]:gap-[10px]">
        <button className="h-10 w-10 rounded-[14px] bg-[#f5eaef] text-[16px] leading-[1.9] font-bold text-[#84465b] max-[700px]:h-9 max-[700px]:w-9 max-[700px]:rounded-xl" type="button" aria-label="نمایه سارا">س</button>
        <button className="grid h-[22px] w-[22px] place-items-center" type="button" aria-label="اعلان‌ها">
          <GardenIcon file="ebffe.svg" size={22} />
        </button>
      </div>
      <h1 className="-order-1 flex-1 text-right text-[22px] leading-none font-extrabold max-[1100px]:order-0 max-[700px]:text-[18px]">
        باغچه من
      </h1>
      <button
        className="hidden h-10 w-10 content-center gap-1 max-[1100px]:-order-1 max-[1100px]:grid"
        type="button"
        onClick={onMenu}
        aria-label="باز کردن منو"
      >
        {[0, 1, 2].map((item) => <span key={item} className="block h-[2px] w-5 rounded-[2px] bg-[#84465b]" />)}
      </button>
    </header>
  );
}

export function GardenMobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <>
      <div
        className={`fixed inset-y-0 right-0 z-50 hidden w-[260px] flex-col gap-2 bg-white p-6 transition-transform duration-200 max-[1100px]:flex ${open ? "translate-x-0" : "translate-x-full"}`}
        aria-hidden={!open}
      >
        <button
          type="button"
          className="mb-4 self-start text-[26px] leading-none text-[#84465b]"
          onClick={onClose}
          aria-label="بستن منو"
        >×</button>
        {navigation.map((item) => (
          <a
            href="#main"
            key={item.label}
            onClick={onClose}
            className={`rounded-xl p-3 no-underline ${item.active ? "bg-[#f5eaef] text-[#84465b]" : "text-[#75616a]"}`}
          >
            {item.label}
          </a>
        ))}
      </div>
      {open && <button type="button" className="fixed inset-0 z-40 bg-[rgba(57,44,49,0.25)] min-[1101px]:hidden" onClick={onClose} aria-label="بستن منو" />}
    </>
  );
}
