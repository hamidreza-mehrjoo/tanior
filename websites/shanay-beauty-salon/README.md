# وب‌سایت سالن زیبایی شانای

سایت معرفی سالن زیبایی شانای با Next.js؛ با همان Next.js و React پلتفرم تانیور اجرا می‌شود.
برای این سایت `package.json` یا `node_modules` جدا ساخته نمی‌شود.

## ساختار

```
tsconfig.json              تنظیمات TypeScript؛ نوع‌های React را از پلتفرم می‌گیرد
images/                    لوگو و تصاویر بهینه‌شده از پیج اینستاگرام سالن (shanaybeautysalon)
src/
  site.d.ts                تعریف نوع برای *.css و @/lib/site
  lib/format.ts            تبدیل اعداد فارسی، لینک تماس و لینک نقشه
  lib/content.ts           فهرست خدمات، گالری، مراحل رزرو و پرسش‌ها
  components/
    SiteShell.tsx          هدر، منوی موبایل، نوار تماس پایین صفحه و فوتر مشترک
    Icons.tsx              آیکون‌های SVG
  app/
    page.tsx               صفحه اصلی
    services/page.tsx      صفحه خدمات
    gallery/page.tsx       صفحه گالری
    about/page.tsx         صفحه درباره ما
    contact/page.tsx       صفحه ارتباط با ما
```

## صفحه‌ها

- **صفحه اصلی** (`/`): معرفی سالن، مزیت‌ها، خدمات، پیش‌نمایش گالری و بخش تماس.
- **خدمات** (`/services`): رنگ و لایت مو، کراتین، میکاپ، کاشت ناخن، لیفت مژه و ابرو و اکستنشن مژه.
- **گالری** (`/gallery`): نمونه‌کارهای پیج اینستاگرام سالن.
- **درباره ما** (`/about`): معرفی سالن و ارزش‌ها.
- **ارتباط با ما** (`/contact`): آدرس، شماره‌های تماس، لینک مسیریابی و نقشه (در صورت وجود).

## اطلاعات سایت

`getSiteData` را از `@/lib/site` import کنید:

```tsx
import { getSiteData } from "@/lib/site";

const site = await getSiteData();
// site.business_name, site.business_activity, site.business_address,
// site.contacts[], site.store_image, site.map_url, site.map_embed_url, site.base_path
```

- نام سالن، زمینه فعالیت، آدرس و شماره‌های تماس در هر درخواست از دیتابیس خوانده می‌شوند.
- `site.base_path` پیشوند آدرس سایت است؛ همه لینک‌های داخلی و تصاویر با آن ساخته می‌شوند.
- متن‌ها با React به‌صورت خودکار escape می‌شوند؛ از `dangerouslySetInnerHTML` استفاده نشده است.

## بهینه‌سازی

- صفحه‌ها کامپوننت سرور هستند و هیچ JavaScript سمت کلاینت اضافه ندارند.
- منوی موبایل و پرسش‌های پرتکرار فقط با HTML و CSS کار می‌کنند.
- تصاویر فشرده شده‌اند و تصاویر پایین صفحه با `loading="lazy"` بارگذاری می‌شوند.
- تصویر اصلی صفحه با `fetchPriority="high"` بارگذاری می‌شود.
- طراحی ریسپانسیو است و روی موبایل نوار ثابت «تماس و رزرو نوبت» پایین صفحه نمایش داده می‌شود.
- ساختار HTML معنایی، عنوان‌های مشخص و `alt` برای تصاویر برای سئو رعایت شده است.

## پیوندها

- پیج اینستاگرام سالن: `https://www.instagram.com/shanaybeautysalon/`
- لوگو: `images/logo.jpg` (عکس پروفایل اینستاگرام سالن)
- نمونه‌کارها: تصاویر گرفته‌شده از پیج اینستاگرام سالن

## پیش‌نمایش

آدرس سایت: `http://shanay-beauty-salon.localhost:3000/`
آدرس مستقیم: `http://localhost:3001/site/shanay-beauty-salon`
