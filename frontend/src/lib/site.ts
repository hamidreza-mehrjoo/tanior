import type { ProjectStatus, RequestStatus, RequestType, StoreStatus, WebsiteType } from "./types";

export const site = {
  name: "تانیور",
  nameEn: "TANIOR",
  tagline: "پلتفرم ساخت و مدیریت وب‌سایت کسب‌وکارها",
  description:
    "تانیور پلتفرم ارائه، مدیریت و توسعه وب‌سایت برای کسب‌وکارهاست. درخواست خود را ثبت می‌کنید و تیم تانیور ساخت، تحویل و پشتیبانی وب‌سایت شما را انجام می‌دهد.",
  contact: {
    phone: "۰۲۱-۹۱۰۰۲۰۳۰",
    phoneHref: "+982191002030",
    email: "hello@tanior.ir",
    address: "تهران، خیابان ولیعصر، برج تانیور، طبقه ۹",
    hours: "شنبه تا چهارشنبه، ۹ تا ۱۸",
  },
  social: [
    { label: "لینکدین", href: "#" },
    { label: "اینستاگرام", href: "#" },
    { label: "تلگرام", href: "#" },
  ],
};

export const navigation = [
  { label: "خانه", href: "/" },
  { label: "درباره ما", href: "/about" },
  { label: "خدمات", href: "/services" },
  { label: "نمونه‌کارها", href: "/portfolio" },
  { label: "تماس با ما", href: "/contact" },
];

export const services = [
  {
    title: "طراحی وب‌سایت اختصاصی",
    description:
      "رابط کاربری مدرن و اختصاصی برای برند شما؛ سریع، واکنش‌گرا و مناسب همه دستگاه‌ها.",
  },
  {
    title: "فروشگاه اینترنتی",
    description:
      "فروش آنلاین با مدیریت محصولات، سبد خرید، درگاه پرداخت و پنل گزارش فروش.",
  },
  {
    title: "وب‌سایت شرکتی",
    description:
      "معرفی حرفه‌ای شرکت، خدمات، دستاوردها و راه‌های ارتباطی در یک ساختار منظم.",
  },
  {
    title: "سئو و بهینه‌سازی",
    description:
      "ساختار فنی درست، سرعت بالا و محتوای هدفمند تا کسب‌وکار شما در گوگل دیده شود.",
  },
  {
    title: "پشتیبانی و نگهداری",
    description:
      "به‌روزرسانی امنیتی، پشتیبان‌گیری منظم و رفع اشکال توسط تیم فنی تانیور.",
  },
  {
    title: "میزبانی و زیرساخت",
    description:
      "ثبت دامنه، گواهی امنیتی SSL و سرور پرسرعت با پایش دائمی دسترس‌پذیری.",
  },
];

export const requestTypes: { value: RequestType; label: string; description: string }[] = [
  {
    value: "website_design",
    label: "طراحی وب‌سایت جدید",
    description: "ساخت یک وب‌سایت تازه برای کسب‌وکار شما.",
  },
  {
    value: "website_changes",
    label: "تغییرات در وب‌سایت",
    description: "تغییر محتوا، صفحه، طراحی یا بخشی از وب‌سایت فعلی شما.",
  },
  {
    value: "password_change",
    label: "تغییر رمز عبور",
    description: "درخواست رمز عبور جدید برای حساب خود.",
  },
  {
    value: "username_change",
    label: "تغییر نام کاربری",
    description: "درخواست نام کاربری جدید برای حساب خود.",
  },
  {
    value: "general",
    label: "درخواست کلی",
    description: "هر درخواست دیگری که در گزینه‌های بالا نیست.",
  },
];

export const websiteTypes: { value: WebsiteType; label: string; description: string }[] = [
  {
    value: "corporate",
    label: "وب‌سایت شرکتی",
    description: "برای معرفی شرکت، خدمات و تیم شما.",
  },
  {
    value: "ecommerce",
    label: "وب‌سایت فروشگاهی",
    description: "برای فروش آنلاین محصولات و مدیریت سفارش‌ها.",
  },
  {
    value: "real_estate",
    label: "وب‌سایت املاک",
    description: "برای نمایش فایل‌ها، مشاوران و درخواست بازدید.",
  },
  {
    value: "service",
    label: "وب‌سایت خدماتی",
    description: "برای معرفی خدمات و دریافت درخواست مشتری.",
  },
  {
    value: "personal",
    label: "وب‌سایت شخصی و نمونه‌کار",
    description: "برای معرفی مهارت‌ها و پروژه‌های شما.",
  },
  {
    value: "other",
    label: "سایر / هنوز مشخص نیست",
    description: "ایده خود را بنویسید؛ کارشناسان راهنمایی می‌کنند.",
  },
];

export const steps = [
  {
    title: "ثبت درخواست",
    description:
      "در چند دقیقه حساب مشتری بسازید و نام کسب‌وکار، زمینه فعالیت و نوع وب‌سایت را ثبت کنید.",
  },
  {
    title: "بررسی کارشناسان",
    description:
      "تیم تانیور درخواست را بررسی می‌کند و در صورت نیاز برای تکمیل اطلاعات با شما تماس می‌گیرد.",
  },
  {
    title: "طراحی و توسعه",
    description:
      "پس از تأیید، طراحی و ساخت آغاز می‌شود. وضعیت درخواست را همیشه در پنل خود می‌بینید.",
  },
  {
    title: "تحویل و پشتیبانی",
    description:
      "وب‌سایت تحویل داده می‌شود و پشتیبانی، نگهداری و توسعه آن ادامه پیدا می‌کند.",
  },
];

export const advantages = [
  {
    title: "تیم تخصصی، نه پیمانکار موردی",
    description:
      "طراحی، برنامه‌نویسی، محتوا و پشتیبانی در یک تیم منسجم و با یک فرآیند روشن انجام می‌شود.",
  },
  {
    title: "فرآیند شفاف",
    description:
      "هر مرحله از درخواست تا تحویل در پنل مشتری قابل مشاهده است؛ بدون ابهام و بدون پیگیری تلفنی.",
  },
  {
    title: "پنل اختصاصی مشتری",
    description:
      "درخواست‌ها، وضعیت پیشرفت و اطلاعات حساب شما در یک داشبورد ساده جمع شده است.",
  },
  {
    title: "امنیت و پایداری",
    description:
      "گواهی SSL، دسترسی‌های محدود، پشتیبان‌گیری منظم و پایش دائمی سرویس‌ها.",
  },
  {
    title: "پشتیبانی واقعی",
    description:
      "پس از تحویل رها نمی‌شوید؛ به‌روزرسانی، اصلاح و توسعه در کنار شما هستیم.",
  },
  {
    title: "طراحی فارسی و راست‌به‌چپ",
    description:
      "رابط کاربری از ابتدا برای زبان فارسی، تایپوگرافی درست و کاربران ایرانی طراحی می‌شود.",
  },
];

export const portfolio = [
  {
    title: "دیجی‌خانه",
    category: "فروشگاه اینترنتی",
    summary: "فروشگاه لوازم خانگی با بیش از ۴۰۰ محصول و درگاه پرداخت آنلاین.",
    tone: "from-sky-500 to-indigo-600",
  },
  {
    title: "آرمان سازه",
    category: "وب‌سایت شرکتی",
    summary: "معرفی پروژه‌های ساختمانی، خدمات مهندسی و فرم درخواست مشاوره.",
    tone: "from-slate-600 to-slate-900",
  },
  {
    title: "ملک‌یار",
    category: "املاک",
    summary: "جست‌وجوی فایل‌های مسکونی و تجاری با فیلتر پیشرفته و نقشه.",
    tone: "from-emerald-500 to-teal-700",
  },
  {
    title: "کلینیک لبخند",
    category: "خدمات درمانی",
    summary: "معرفی خدمات دندان‌پزشکی و رزرو نوبت آنلاین.",
    tone: "from-rose-400 to-pink-600",
  },
  {
    title: "استودیو نورا",
    category: "شخصی و نمونه‌کار",
    summary: "نمایش نمونه‌کارهای عکاسی با گالری تصویر و فرم تماس.",
    tone: "from-amber-400 to-orange-600",
  },
  {
    title: "کافه‌راز",
    category: "رستوران و کافه",
    summary: "منوی دیجیتال، معرفی شعبه‌ها و امکان سفارش تلفنی.",
    tone: "from-indigo-500 to-violet-700",
  },
];

export const faq = [
  {
    question: "برای ثبت درخواست باید اطلاعات فنی بدانم؟",
    answer:
      "نه. فقط نام کسب‌وکار، زمینه فعالیت و نوع وب‌سایتی که می‌خواهید را ثبت کنید. انتخاب فناوری، قالب و ماژول کار تیم تانیور است.",
  },
  {
    question: "ثبت درخواست هزینه‌ای دارد؟",
    answer:
      "ثبت درخواست و بررسی اولیه رایگان است. قیمت و زمان‌بندی پس از بررسی درخواست و مشخص شدن دامنه کار اعلام می‌شود.",
  },
  {
    question: "وضعیت درخواست را از کجا ببینم؟",
    answer:
      "وارد پنل مشتری شوید. همه درخواست‌ها، تاریخ ثبت و وضعیت فعلی هر درخواست در داشبورد شما نمایش داده می‌شود.",
  },
  {
    question: "می‌توانم چند درخواست ثبت کنم؟",
    answer:
      "بله. هر مشتری می‌تواند برای کسب‌وکارهای مختلف خود درخواست‌های جداگانه ثبت کند و هر کدام را جداگانه پیگیری کند.",
  },
];

export const statusOptions: { value: RequestStatus; label: string }[] = [
  { value: "pending_review", label: "در انتظار بررسی" },
  { value: "under_review", label: "در حال بررسی" },
  { value: "reviewed", label: "بررسی شده" },
  { value: "approved", label: "تأیید شده" },
  { value: "rejected", label: "رد شده" },
  { value: "cancelled", label: "لغو شده" },
];

export const projectStatusOptions: { value: ProjectStatus; label: string }[] = [
  { value: "pending", label: "در انتظار شروع" },
  { value: "planning", label: "برنامه‌ریزی" },
  { value: "designing", label: "طراحی" },
  { value: "developing", label: "توسعه" },
  { value: "testing", label: "آزمایش و تست" },
  { value: "ready_for_delivery", label: "آماده تحویل" },
  { value: "completed", label: "تکمیل شده" },
  { value: "cancelled", label: "لغو شده" },
];

export const storeStatusOptions: { value: StoreStatus; label: string }[] = [
  { value: "active", label: "فعال" },
  { value: "inactive", label: "غیرفعال" },
];

export const goldWorkmanshipOptions: {
  value: import("./types").GoldWorkmanshipType;
  label: string;
}[] = [
  { value: "percentage", label: "درصدی" },
  { value: "per_gram", label: "به ازای هر گرم" },
  { value: "fixed", label: "مبلغ ثابت" },
];

export const goldWorkmanshipLabels: Record<string, string> = {
  percentage: "درصدی",
  per_gram: "به ازای هر گرم",
  fixed: "مبلغ ثابت",
};

export const goldCurrencyOptions = [
  { value: "IRT", label: "تومان (IRT)" },
  { value: "USD", label: "دلار (USD)" },
  { value: "EUR", label: "یورو (EUR)" },
];
