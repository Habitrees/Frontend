
import type { ReactNode } from "react";

import sproutIcon from "../../../assets/66ddf.svg";
import flameIcon from "../../../assets/7887f.svg";
import checkIcon from "../../../assets/7d63a.svg";
import usersIcon from "../../../assets/4476a.svg";
import chartIcon from "../../../assets/6624a.svg";

type Feature = {
  id: string;
  title: string;
  description: string;
  caption: string;
  icon: string;
  order: string;
};

const features: Feature[] = [
  {
    id: "virtual-garden",
    title: "باغچه مجازی تو",
    description:
      "برای هر عادت یک گیاه پرورش بده؛ باغچه‌ات داستان رشد تو را می‌گوید.",
    caption: "هر عادت، یک گیاه تازه",
    icon: sproutIcon,
    order: "order-30",
  },
  {
    id: "consistency",
    title: "استمرار، نه کمال",
    description:
      "زنجیره روزهای پیوسته‌ات را ببین و برای قدم بعدی انگیزه بگیر.",
    caption: "Streak · هر روز یک قدم",
    icon: flameIcon,
    order: "order-20",
  },
  {
    id: "habit-tracking",
    title: "پیگیری عادت‌ها",
    description:
      "عادتت را با هدفی شدنی بساز؛ از یک لیوان آب بیشتر تا چند صفحه کتاب.",
    caption: "هدف‌های کوچک، تیک‌های بزرگ",
    icon: checkIcon,
    order: "order-10",
  },
  {
    id: "group-challenges",
    title: "چالش گروهی",
    description:
      "کنار دوستانت یک چالش بساز؛ به هم دلگرمی بدهید و با هم ادامه دهید.",
    caption: "با هم ریشه می‌گیریم",
    icon: usersIcon,
    order: "order-50",
  },
  {
    id: "clear-reports",
    title: "گزارش‌های روشن",
    description:
      "با مرور پیشرفت هفتگی و ماهانه، ریتم مناسب خودت را پیدا کن.",
    caption: "پیشرفتت را بهتر بشناس",
    icon: chartIcon,
    order: "order-40",
  },
];

type FeatureCardProps = {
  feature: Feature;
};

function FeatureCard({
  feature,
}: FeatureCardProps): ReactNode {
  return (
    <article
      className={`
        ${feature.order}
        flex
        min-w-0
        min-h-[220px]
        flex-col
        items-end
        gap-4
        rounded-[24px]
        border
        border-[var(--surface-soft)]
        bg-white
        p-6
        shadow-[0px_8px_24px_0px_var(--surface-soft)]
        transition-transform
        duration-200
        hover:-translate-y-1
        md:min-h-[240px]
        lg:min-h-[267px]
      `}
    >
      {/* عنوان و آیکون */}
      <div className="flex w-full items-center justify-between gap-4">
        <h3
          className="
            min-w-0
            flex-1
            text-right
            text-[18px]
            font-bold
            leading-[1.9]
            text-[var(--brand-dark)]
            md:text-[20px]
          "
        >
          {feature.title}
        </h3>

        <div
          className="
            flex
            size-[48px]
            shrink-0
            items-center
            justify-center
            rounded-[16px]
            bg-[var(--surface-soft)]
          "
        >
          <img
            src={feature.icon}
            alt=""
            className="size-[24px] object-contain"
          />
        </div>
      </div>

      {/* توضیحات */}
      <p
        className="
          w-full
          text-right
          text-[14px]
          font-normal
          leading-[1.9]
          text-[var(--muted)]
          md:text-[15px]
        "
      >
        {feature.description}
      </p>

      {/* متن پایانی */}
      <div
        className="
          mt-auto
          flex
          w-full
          items-center
          justify-start
          gap-2
          pt-2
        "
      >
        <span
          className="
            h-[3px]
            w-[16px]
            shrink-0
            rounded-[4px]
            bg-[var(--surface-soft)]
          "
        />

        <span
          className="
            text-right
            text-[12px]
            font-normal
            leading-[1.9]
            text-[var(--brand)]
            md:text-[13px]
          "
        >
          {feature.caption}
        </span>
      </div>
    </article>
  );
}

export default function Features(): ReactNode {
  return (
    <section
      id="features"
      dir="rtl"
      className="
        w-full
        overflow-hidden
        px-6
        py-14
        md:px-10
        md:py-20
        lg:px-24
      "
    >
      <div
        className="
          mx-auto
          flex
          w-full
          max-w-[1440px]
          flex-col
          gap-10
          md:gap-12
        "
      >
        {/* عنوان بخش */}
        <div
          className="
            flex
            w-full
            flex-col
            items-center
            gap-2
            text-center
          "
        >
          <p
            className="
              w-full
              text-[13px]
              font-bold
              leading-[1.9]
              text-[var(--brand)]
            "
          >
            ابزارهای ساده برای روزهای بهتر
          </p>

          <h2
            className="
              w-full
              text-[26px]
              font-extrabold
              leading-[1.6]
              text-[var(--brand-dark)]
              md:text-[32px]
              lg:text-[36px]
            "
          >
            همه‌چیز برای ادامه دادن
          </h2>

          <p
            className="
              w-full
              max-w-[640px]
              text-[14px]
              font-normal
              leading-[1.9]
              text-[var(--muted)]
              md:text-[16px]
            "
          >
            کمتر درگیر برنامه‌ریزی شو، بیشتر روی رشد خودت تمرکز کن.
          </p>
        </div>

        {/* کارت‌های امکانات */}
        <div
          className="
            grid
            w-full
            grid-cols-1
            gap-6
            md:grid-cols-2
            lg:grid-cols-3
          "
        >
          {features.map((feature: Feature) => (
            <FeatureCard
              key={feature.id}
              feature={feature}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
