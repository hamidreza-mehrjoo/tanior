import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import  "./globals.css";

const vazirmatn = localFont({
  variable: "--font-vazirmatn",
  display: "swap",
  src: [
    { path: "./fonts/Vazirmatn-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Vazirmatn-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Vazirmatn-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/Vazirmatn-Bold.woff2", weight: "700", style: "normal" },
  ],
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "تانیور | ساخت و مدیریت حرفه‌ای وب‌سایت کسب‌وکارها",
    template: "%s | تانیور",
  },
  description:
    "تانیور پلتفرم ساخت، مدیریت و توسعه وب‌سایت کسب‌وکارهاست. درخواست وب‌سایت خود را ثبت کنید و روند ساخت و پیشرفت آن را از پنل اختصاصی دنبال کنید.",
  keywords: [
    "طراحی وب‌سایت",
    "ساخت فروشگاه اینترنتی",
    "پلتفرم وب‌سایت",
    "تانیور",
    "مدیریت وب‌سایت",
  ],
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "تانیور",
    title: "تانیور | ساخت و مدیریت حرفه‌ای وب‌سایت کسب‌وکارها",
    description:
      "درخواست وب‌سایت خود را ثبت کنید و ساخت آن را از پنل مشتری تانیور پیگیری کنید.",
    url: siteUrl,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#070b18",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={vazirmatn.variable}>
      <body className="min-h-dvh bg-background font-sans text-foreground">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:right-3 focus:z-100 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          رفتن به محتوای اصلی
        </a>
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
