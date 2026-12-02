# راه‌اندازی ساخت عادت در Habitree

این قابلیت چهار مرحله‌ای به‌صورت یک Modal داخل صفحه `/my-habits` پیاده‌سازی شده است. برای این قابلیت Route جدید یا جایگزینی `src/App.tsx` لازم نیست.

## فایل‌های جدید

- `src/features/habits/components/CreateHabitModal.tsx`
- `src/features/habits/components/CreateHabitStepContent.tsx`
- `src/features/habits/components/PlantIllustration.tsx`
- `src/features/habits/hooks/useCreateHabitWizard.ts`
- `src/features/habits/utils/parseLocalizedNumber.ts`

## فایل‌های توسعه‌یافته

- `src/features/habits/HabitsPage.tsx`
- `src/features/habits/types.ts`
- `src/features/habits/hooks/useHabits.ts`
- `src/features/habits/services/habitsRepository.ts`
- `src/features/habits/services/mockHabitsRepository.ts`
- `src/features/habits/services/httpHabitsRepository.ts`
- `src/features/habits/components/HabitCard.tsx`
- `src/features/habits/habits.css`
- `src/features/habits/index.ts`
- `e2e/my-habits.spec.ts`
- `e2e/my-habits-mock.spec.ts`

## رفتار چهار مرحله

1. **اطلاعات عادت:** نام، توضیحات، مثبت/منفی بودن و تاریخ شروع. تاریخ از تقویم بومی مرورگر انتخاب می‌شود و پس از انتخاب معتبر است.
2. **هدف و برنامه:** هدف زمانی، تعدادی یا انجام/عدم انجام؛ تکرار روزانه، هفتگی یا ماهانه؛ روزهای هفته یا روز ماه. خطاهای ورودی کنار همان فیلد نمایش داده می‌شوند.
3. **قوانین و یادآوری:** زنجیره سخت‌گیرانه یا انعطاف‌پذیر، فعال‌سازی یادآوری و زمان آن.
4. **انتخاب گیاه:** پتوس، سانسوریا یا ارکیده؛ نام گیاه و خلاصه نهایی عادت.

فرم با React Hook Form مدیریت می‌شود و اعتبارسنجی هر مرحله با Zod انجام می‌شود. برای دکمه اصلی و فیلدهای متنی از `Button` و `Input` مشترک پروژه استفاده شده است. Modal در دسکتاپ عرض محدود و ارتفاع متناسب با محتوا دارد؛ در نمایشگر کوتاه، فقط بخش محتوا اسکرول می‌شود و Footer ثابت می‌ماند.

## اجرای Mock

از ریشه پروژه:

```bash
npm ci
npm run dev
```

سپس صفحه زیر را باز کن:

```text
http://localhost:5173/my-habits
```

با زدن دکمه «عادت جدید» Modal باز می‌شود. بعد از تکمیل مرحله چهارم، عادت در فهرست اضافه می‌شود و صفحه به تب «همه» می‌رود.

Mock فعلی در حافظه مرورگر اجرا می‌شود؛ بنابراین با Refresh صفحه، عادت‌های ساخته‌شده در این نشست از بین می‌روند.

## بررسی کد و تست‌ها

```bash
npm run lint
npm run build
npm run test:e2e
```

تست‌های جدید، اعتبارسنجی مرحله اول، تکمیل جریان چهارمرحله‌ای، ثبت عادت در Mock، ذخیره برنامه/یادآوری/گیاه و فعال ماندن عادت بعد از اولین ثبت را بررسی می‌کنند.

## اتصال به Django

`HttpHabitsRepository` متد `createHabit` را دارد، اما آدرس Endpoint ساخت عادت عمداً حدس زده نشده است. پس از مشخص‌شدن قرارداد API، مقدار `create` را در `HabitsEndpoints` تنظیم کن و DTO پاسخ Django را با `Habit` هماهنگ کن. تا آن زمان صفحه از `mockHabitsRepository` استفاده می‌کند.
