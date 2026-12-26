# پروژه وب‌سایت مشتری

این پوشه کد Next.js یک وب‌سایت مشتری است که با دکمه «ساخت وب سایت» در پنل تانیور ساخته شده است.

این سایت با همان Next.js و React خود پلتفرم اجرا می‌شود. برای هر سایت `package.json` یا
`node_modules` جدا ساخته نمی‌شود و نیازی به `npm install` نیست.

## ساختار

```
tsconfig.json        تنظیمات TypeScript؛ نوع‌های React را از پلتفرم می‌گیرد
src/
  site.d.ts          تعریف نوع برای *.css و @/lib/site
  app/page.tsx       صفحه اصلی سایت (کامپوننت سرور React)
  app/globals.css    استایل سایت
  components/...     کامپوننت‌های دلخواه سایت (در صورت نیاز بسازید)
```

## توسعه

- صفحه اصلی را در `src/app/page.tsx` ویرایش کنید. JSX، TypeScript و `async` پشتیبانی می‌شود.
- استایل‌ها را در `src/app/globals.css` بنویسید.
- می‌توانید کامپوننت بسازید و با مسیر نسبی (`./Header`) یا `@/components/Header` import کنید.
- فقط این ماژول‌ها در دسترس‌اند: `react` و `@/lib/site`.

## اطلاعات سایت

`getSiteData` را از `@/lib/site` import کنید:

```tsx
import { getSiteData } from "@/lib/site";

const site = await getSiteData();
// site.business_name, site.business_activity, site.business_address,
// site.description, site.contacts[]
```

اطلاعات در هر درخواست از دیتابیس خوانده می‌شود و با تغییر درخواست مشتری، سایت هم تغییر می‌کند.
متن‌ها با React به‌صورت خودکار escape می‌شوند؛ از `dangerouslySetInnerHTML` استفاده نکنید.

## پیش‌نمایش

آدرس سایت: `http://mehrjoo-golden.localhost:3000/`

فایل‌های موجود این پوشه هنگام ساخت دوباره بازنویسی نمی‌شوند.
