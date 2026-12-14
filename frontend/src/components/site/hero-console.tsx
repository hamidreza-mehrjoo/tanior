import { CheckCircle2, Clock3, FileText, Sparkles } from "lucide-react";

const rows = [
  { name: "کافه راز", type: "وب‌سایت شرکتی", status: "در حال انجام", tone: "text-sky-300" },
  { name: "دیجی‌خانه", type: "فروشگاه اینترنتی", status: "تکمیل شده", tone: "text-emerald-300" },
  { name: "ملک‌یار", type: "وب‌سایت املاک", status: "در انتظار بررسی", tone: "text-amber-300" },
];

export function HeroConsole() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div
        className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-tr from-[#2f5bff]/40 via-transparent to-[#16e0cd]/30 blur-2xl"
        aria-hidden="true"
      />
      <div className="rounded-3xl border border-white/12 bg-white/[0.06] p-3 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur-xl">
        <div className="rounded-2xl bg-[#0c1224] p-5 ring-1 ring-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-[#2f5bff] to-[#16bfae]">
                <Sparkles className="size-4 text-white" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-medium text-white">پنل مشتری تانیور</p>
                <p className="text-[0.65rem] text-white/45">خوش آمدید، سارا احمدی</p>
              </div>
            </div>
            <span className="rounded-full bg-white/8 px-2 py-1 text-[0.6rem] text-white/60">
              نسخه ۱.۰
            </span>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2">
            {[
              { label: "کل درخواست", value: "۳", icon: FileText },
              { label: "در انتظار", value: "۱", icon: Clock3 },
              { label: "تکمیل‌شده", value: "۱", icon: CheckCircle2 },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/8 bg-white/[0.04] p-2.5"
              >
                <item.icon className="size-3.5 text-aqua" aria-hidden="true" />
                <p className="mt-2 text-lg font-bold text-white">{item.value}</p>
                <p className="text-[0.6rem] text-white/50">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2">
            <p className="text-[0.65rem] text-white/45">آخرین درخواست‌ها</p>
            {rows.map((row) => (
              <div
                key={row.name}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2.5"
              >
                <div>
                  <p className="text-xs text-white">{row.name}</p>
                  <p className="text-[0.6rem] text-white/40">{row.type}</p>
                </div>
                <span className={`text-[0.6rem] ${row.tone}`}>{row.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="animate-float absolute -bottom-6 -left-4 hidden rounded-2xl border border-white/12 bg-[#0c1224]/90 px-4 py-3 backdrop-blur-md sm:block">
        <p className="text-[0.65rem] text-white/50">زمان ثبت درخواست</p>
        <p className="mt-1 text-sm font-semibold text-white">کمتر از ۳ دقیقه</p>
      </div>
    </div>
  );
}
