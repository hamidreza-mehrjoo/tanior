# پروژه وب‌سایت مشتری

این پوشه کد Next.js وب‌سایت معرفی فروشگاه «طلا و جواهری افتخاری» است که با دکمه «ساخت وب سایت» در پنل تانیور ساخته شده است.

این سایت با همان Next.js و React خود پلتفرم اجرا می‌شود. برای هر سایت `package.json` یا
`node_modules` جدا ساخته نمی‌شود و نیازی به `npm install` نیست.

## ساختار

```
tsconfig.json              تنظیمات TypeScript؛ نوع‌های React را از پلتفرم می‌گیرد
src/
  site.d.ts                تعریف نوع برای *.css و @/lib/site
  lib/format.ts            تبدیل اعداد فارسی، وزن، عیار، اجرت و لینک تماس
  components/
    SiteShell.tsx          هدر، منوی فروشگاه و فوتر مشترک همه صفحه‌ها
    ProductCard.tsx        کارت محصول
    Icons.tsx              آیکون‌های SVG
  app/
    page.tsx               صفحه اصلی
    products/page.tsx      صفحه محصولات (فیلتر دسته‌بندی با ?category=slug)
    products/[slug]/page.tsx  صفحه جزئیات هر محصول
    contact/page.tsx       صفحه ارتباط با ما
```

## صفحه‌ها

- **صفحه اصلی** (`/`): معرفی فروشگاه، محصولات منتخب، دسته‌بندی‌ها و اطلاعات بازدید حضوری.
- **محصولات** (`/products`): همه محصولات فعال با فیلتر دسته‌بندی.
- **جزئیات محصول** (`/products/<slug>`): تصاویر، عیار، وزن، اجرت، کد محصول، توضیح سنگ و توضیحات محصول.
- **ارتباط با ما** (`/contact`): آدرس و موقعیت فروشگاه، شماره‌های تماس و تصویر فروشگاه (در صورت وجود).

فروشگاه اینترنتی نیست؛ در صفحه‌ها امکان خرید آنلاین وجود ندارد و کاربر به مراجعه حضوری و تماس تلفنی راهنمایی می‌شود.

## اطلاعات سایت

`getSiteData` را از `@/lib/site` import کنید:

```tsx
import { getSiteData } from "@/lib/site";

const site = await getSiteData();
// site.business_name, site.business_activity, site.business_address,
// site.contacts[], site.store_image, site.base_path,
// site.shop, site.categories[], site.products[]
```

- محصولات و دسته‌بندی‌ها از ماژول GoldShop دیتابیس خوانده می‌شوند (فقط محصولات و دسته‌بندی‌های فعال).
- `site.base_path` پیشوند آدرس سایت است (`/site/<slug>` یا خالی روی دامنه مشتری). برای لینک‌های داخلی از آن استفاده کنید: `` `${site.base_path}/products` ``.
- `site.description` توضیحات درخواست مشتری است و در صفحه‌های سایت نمایش داده نمی‌شود.
- عکس فروشگاه در صورت وجود در `public/store.jpg` (یا `store.png`، `store.webp`، `store.jpeg`) نمایش داده می‌شود؛ یا می‌توان مقدار `store_image` را در تنظیمات فروشگاه گذاشت.
- اطلاعات در هر درخواست از دیتابیس خوانده می‌شود و با تغییر درخواست مشتری یا محصولات، سایت هم تغییر می‌کند.
- متن‌ها با React به‌صورت خودکار escape می‌شوند؛ از `dangerouslySetInnerHTML` استفاده نکنید.

## مسیر صفحه‌ها

هر صفحه یک فایل `page.tsx` در `src/app/` است. پوشه `[slug]` پارامتر مسیر را به‌صورت `params.slug` به صفحه می‌دهد. پارامترهای query مثل `?category=ring` به‌صورت `searchParams.category` در دسترس‌اند.

## پیش‌نمایش

آدرس سایت: `http://eftekhari-gold.localhost:3000/`

فایل‌های موجود این پوشه هنگام ساخت دوباره بازنویسی نمی‌شوند.
