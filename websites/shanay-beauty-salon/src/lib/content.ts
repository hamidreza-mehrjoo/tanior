export type ServiceItem = {
  key: string;
  title: string;
  text: string;
  image: string;
};

export type GalleryItem = {
  file: string;
  alt: string;
  caption: string;
};

export const INSTAGRAM_URL = "https://www.instagram.com/shanaybeautysalon/";
export const INSTAGRAM_HANDLE = "@shanaybeautysalon";

export const RELATED_INSTAGRAM = [
  { handle: "@mitra_hair", label: "پیج میکاپ", url: "https://www.instagram.com/mitra_hair/" },
  {
    handle: "@shanay_haircare",
    label: "پیج رنگ و کراتین",
    url: "https://www.instagram.com/shanay_haircare/",
  },
];

export const SERVICES: ServiceItem[] = [
  {
    key: "color",
    title: "رنگ و لایت مو",
    text: "رنگ مو، مش، آمبره و لایت با تن‌های به‌روز و متریال معتبر؛ با مشاوره تخصصی برای انتخاب رنگ مناسب چهره.",
    image: "gallery-hair-light.jpg",
  },
  {
    key: "keratin",
    title: "کراتین و احیای مو",
    text: "صافی، درخشندگی و ترمیم موهای آسیب‌دیده با درمان‌های تخصصی و متریال باکیفیت.",
    image: "gallery-hair-light.jpg",
  },
  {
    key: "makeup",
    title: "میکاپ و آرایش عروس",
    text: "آرایش ماندگار و حرفه‌ای برای عروس، نامزدی و مهمانی با هماهنگی کامل با لباس و مدل مو.",
    image: "gallery-makeup.jpg",
  },
  {
    key: "nails",
    title: "کاشت و طراحی ناخن",
    text: "مانیکور، پدیکور، کاشت و طراحی ناخن با مواد بهداشتی و طرح‌های متنوع و شیک.",
    image: "gallery-nails.jpg",
  },
  {
    key: "lash-lift",
    title: "لیفت مژه و ابرو",
    text: "لیفت مژه و لیفت ابرو برای فرمی خوش‌حالت، تمیز و طبیعی؛ برای داشتن نگاهی بازتر بدون آرایش روزانه.",
    image: "gallery-lash-lift.jpg",
  },
  {
    key: "lashes",
    title: "اکستنشن مژه",
    text: "اکستنشن مژه با فرم‌های طبیعی و خاص، متناسب با فرم چشم و سلیقه شما.",
    image: "gallery-lashes.jpg",
  },
];

export const GALLERY: GalleryItem[] = [
  {
    file: "gallery-hair-light.jpg",
    alt: "لایت و آمبره مو در سالن زیبایی شانای",
    caption: "لایت و آمبره مو",
  },
  {
    file: "gallery-nails.jpg",
    alt: "کاشت و طراحی ناخن در سالن زیبایی شانای",
    caption: "کاشت و طراحی ناخن",
  },
  {
    file: "gallery-lash-lift.jpg",
    alt: "لیفت مژه و ابرو در سالن زیبایی شانای",
    caption: "لیفت مژه و ابرو",
  },
  {
    file: "gallery-lashes.jpg",
    alt: "اکستنشن مژه در سالن زیبایی شانای",
    caption: "اکستنشن مژه",
  },
  {
    file: "gallery-hair-red.jpg",
    alt: "رنگ مو مسی در سالن زیبایی شانای",
    caption: "رنگ مو مسی",
  },
];

export const STEPS = [
  {
    number: "۰۱",
    title: "تماس بگیرید",
    text: "خدمت و زمان مورد نظر خود را با ما هماهنگ کنید.",
  },
  {
    number: "۰۲",
    title: "مشاوره تخصصی",
    text: "پیش از شروع کار، درباره سلیقه و نیاز شما گفت‌وگو می‌کنیم.",
  },
  {
    number: "۰۳",
    title: "تجربه زیبایی",
    text: "خدمات با آرامش و دقت انجام می‌شود و با رضایت شما پایان می‌یابد.",
  },
];

export const FAQ = [
  {
    question: "برای رزرو نوبت چه باید کرد؟",
    answer:
      "کافی است با شماره‌های ثبت‌شده سالن تماس بگیرید. زمان و خدمت مورد نظر را با هماهنگی مشخص می‌کنیم تا در زمان مراجعه معطل نشوید.",
  },
  {
    question: "سالن پذیرای آقایان است؟",
    answer:
      "این مجموعه یک سالن زیبایی زنانه است و خدمات آن ویژه بانوان ارائه می‌شود.",
  },
  {
    question: "نمونه کارهای سالن را از کجا ببینم؟",
    answer:
      `نمونه کارها و خدمات سالن در پیج اینستاگرام ${INSTAGRAM_HANDLE} منتشر می‌شود. خدمات میکاپ در پیج @mitra_hair و رنگ و کراتین مو در پیج @shanay_haircare هم معرفی شده است.`,
  },
  {
    question: "آیا خدمات شامل مشاوره هم می‌شود؟",
    answer:
      "بله. پیش از اجرای خدمات، با توجه به فرم چهره، جنس مو و پوست و سلیقه شما مشاوره انجام می‌شود.",
  },
];
