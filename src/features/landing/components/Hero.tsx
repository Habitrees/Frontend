
import { Link } from "react-router-dom";

import sproutIcon from "../../../assets/4f884.svg";
import gardenBackdrop from "../../../assets/93b49.svg";
import gardenOrbit from "../../../assets/c9576.svg";

import gardenPlantLeft from "../../../assets/46545.svg";
import gardenPlantCenter from "../../../assets/942a3.svg";
import gardenPlantRight from "../../../assets/4babf.svg";

import mobileGardenBackdrop from "../../../assets/9c90f.svg";
import mobileGardenOrbit from "../../../assets/6ce3c.svg";

import mobilePlantLeft from "../../../assets/da7e0.svg";
import mobilePlantCenter from "../../../assets/e3989.svg";
import mobilePlantRight from "../../../assets/19d1b.svg";

import floatingSeed from "../../../assets/0f0f3.svg";
import floatingSeedSmall from "../../../assets/323c0.svg";
import checkIcon from "../../../assets/0b857.svg";
import flameIcon from "../../../assets/7887f.svg";

type HeroBadgeProps = {
  children: React.ReactNode;
  className?: string;
};

function HeroBadge({
  children,
  className = "",
}: HeroBadgeProps) {
  return (
    <div
      className={`
        flex
        w-fit
        items-center
        gap-2
        rounded-full
        ${className}
      `}
    >
      {children}
    </div>
  );
}

function GardenIllustration() {
  return (
    <div
      dir="ltr"
      className="
        relative
        mx-auto
        h-[336px]
        w-full
        max-w-[342px]
        shrink-0
        md:h-[472px]
        md:max-w-[552px]
      "
    >
      {/* پس‌زمینه باغچه */}
      <picture>
        <source
          media="(max-width: 767px)"
          srcSet={mobileGardenBackdrop}
        />

        <img
          src={gardenBackdrop}
          alt=""
          className="
            absolute
            left-[15px]
            top-[32px]
            h-[280px]
            w-[310px]
            object-contain
            md:left-[40px]
            md:top-[32px]
            md:h-[400px]
            md:w-[472px]
          "
        />
      </picture>

      {/* حلقه تزئینی */}
      <picture>
        <source
          media="(max-width: 767px)"
          srcSet={mobileGardenOrbit}
        />

        <img
          src={gardenOrbit}
          alt=""
          className="
            absolute
            left-[20px]
            top-[16px]
            h-[290px]
            w-[302px]
            object-contain
            md:left-[24px]
            md:top-[16px]
            md:h-[432px]
            md:w-[504px]
          "
        />
      </picture>

      {/* لایه‌های گیاه */}
      <div
        className="
          absolute
          left-[24px]
          top-[24px]
          h-[276px]
          w-[312px]
          overflow-hidden
          md:left-[56px]
          md:top-[32px]
          md:h-[400px]
          md:w-[448px]
        "
      >
        {/* گیاه سمت چپ */}
        <picture>
          <source
            media="(max-width: 767px)"
            srcSet={mobilePlantLeft}
          />

          <img
            src={gardenPlantLeft}
            alt=""
            className="
              absolute
              left-0
              top-[98px]
              size-[150px]
              object-contain
              md:top-[125px]
              md:size-[216px]
            "
          />
        </picture>

        {/* گیاه مرکزی */}
        <picture>
          <source
            media="(max-width: 767px)"
            srcSet={mobilePlantCenter}
          />

          <img
            src={gardenPlantCenter}
            alt=""
            className="
              absolute
              left-[80px]
              top-0
              size-[224px]
              object-contain
              md:left-[116px]
              md:size-[328px]
            "
          />
        </picture>

        {/* گیاه سمت راست */}
        <picture>
          <source
            media="(max-width: 767px)"
            srcSet={mobilePlantRight}
          />

          <img
            src={gardenPlantRight}
            alt=""
            className="
              absolute
              left-[169px]
              top-[145px]
              size-[112px]
              object-contain
              md:left-[254px]
              md:top-[219px]
              md:size-[160px]
            "
          />
        </picture>
      </div>

      {/* دانه‌های تزئینی */}
      <img
        src={floatingSeed}
        alt=""
        className="
          absolute
          left-[312px]
          top-[212px]
          size-[7px]
          md:left-[520px]
          md:top-[260px]
        "
      />

      <img
        src={floatingSeedSmall}
        alt=""
        className="
          absolute
          left-[24px]
          top-[128px]
          size-[9px]
          md:left-[20px]
        "
      />

      {/* نشان بالای تصویر */}
      <HeroBadge
        className="
          absolute
          left-[208px]
          top-[36px]
          border
          border-[var(--surface-soft)]
          bg-white
          px-4
          py-2
          md:left-[366px]
          md:top-[64px]
        "
      >
        <img
          src={sproutIcon}
          alt=""
          className="size-4 object-contain"
        />

        <span className="whitespace-nowrap text-[12px] text-[var(--brand-dark)]">
          رشد آرام و پیوسته
        </span>
      </HeroBadge>

      {/* نشان استمرار */}
      <div
        className="
          absolute
          left-[8px]
          top-[235px]
          flex
          items-center
          gap-3
          rounded-[16px]
          bg-white
          p-4
          shadow-[0px_16px_40px_0px_var(--surface-soft)]
          md:top-[322px]
        "
      >
        <div
          className="
            flex
            size-10
            shrink-0
            items-center
            justify-center
            rounded-[12px]
            bg-[var(--surface-soft)]
          "
        >
          <img
            src={flameIcon}
            alt=""
            className="size-6 object-contain"
          />
        </div>

        <div className="flex flex-col gap-1">
          <span className="whitespace-nowrap text-[12px] font-bold text-[var(--brand-dark)]">
            هفت روز استمرار
          </span>

          <span className="whitespace-nowrap text-[11px] text-[var(--muted)]">
            یک برگ تازه!
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section
      dir="rtl"
      className="
        w-full
        overflow-hidden
        px-6
        pb-12
        pt-8
        md:px-10
        md:pb-12
        md:pt-8
        lg:px-24
        lg:pb-[72px]
        lg:pt-12
      "
    >
      <div
        className="
          mx-auto
          flex
          w-full
          max-w-[1440px]
          flex-col
          items-center
          gap-8
          lg:flex-row-reverse
          lg:gap-[88px]
        "
      >
        {/* تصویر باغچه */}
        <div
          className="
            order-2
            w-full
            shrink-0
            lg:order-1
            lg:w-[552px]
          "
        >
          <GardenIllustration />
        </div>

        {/* محتوای معرفی */}
        <div
          className="
            order-1
            flex
            w-full
            min-w-0
            flex-col
            items-start
            gap-6
            lg:order-2
            lg:flex-1
          "
        >
          {/* برچسب معرفی */}
          <HeroBadge
            className="
              flex-row-reverse
              bg-[var(--surface-soft)]
              px-4
              py-2
            "
          >
            <img
              src={sproutIcon}
              alt=""
              className="size-4 object-contain"
            />

            <span className="text-[13px] font-medium text-[var(--brand-dark)]">
              هر روز، یک برگ تازه
            </span>
          </HeroBadge>

          {/* عنوان اصلی */}
          <h1
            className="
              w-full
              text-right
              text-[36px]
              font-extrabold
              leading-[1.55]
              text-[var(--brand-dark)]
              md:text-[48px]
              lg:text-[56px]
            "
          >
            عادت‌های کوچک،
            <br />
            زندگی بزرگ‌تر
          </h1>

          {/* توضیحات */}
          <p
            className="
              w-full
              text-right
              text-[16px]
              font-normal
              leading-[1.9]
              text-[var(--muted)]
              md:text-[18px]
            "
          >
            با Habitree عادت‌های خوبت را بساز و هر روز به آن‌ها رسیدگی کن.
            هر بار که ادامه می‌دهی، گیاهی در باغچه‌ات جان می‌گیرد.
          </p>

          {/* دکمه‌ها */}
          <div
            className="
              flex
              w-full
              flex-col
              items-stretch
              gap-4
              md:flex-row-reverse
              md:justify-end
            "
          >
            <Link
              to="/register"
              className="
                flex
                min-h-[48px]
                items-center
                justify-center
                rounded-[12px]
                bg-[var(--brand)]
                px-6
                py-2
                text-[14px]
                font-bold
                text-white
                transition-colors
                hover:bg-[var(--brand-dark)]
                md:w-fit
              "
            >
              رایگان شروع کن
            </Link>

            <a
              href="#how-it-works"
              className="
                flex
                min-h-[48px]
                items-center
                justify-center
                rounded-[12px]
                border
                border-[var(--surface-soft)]
                bg-[var(--background)]
                px-6
                py-2
                text-[14px]
                font-medium
                text-[var(--brand-dark)]
                transition-colors
                hover:bg-[var(--surface-soft)]
                md:w-fit
              "
            >
              ببین چطور کار می‌کند
            </a>
          </div>

          {/* توضیح شروع رایگان */}
          <div
            className="
              flex
              w-full
              flex-row-reverse
              items-center
              justify-end
              gap-2
            "
          >
            <p className="whitespace-nowrap text-[13px] leading-[1.9] text-[var(--muted)]">
              شروع رایگان · بدون نیاز به کارت بانکی
            </p>

            <img
              src={checkIcon}
              alt=""
              className="size-4 shrink-0 object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
