import { z } from "zod";

const mobileRegex = /^09\d{9}$/;

export const registerSchema = z
  .object({
    first_name: z.string().trim().min(1, "نام را وارد کنید.").max(100, "نام حداکثر ۱۰۰ کاراکتر است."),
    last_name: z
      .string()
      .trim()
      .min(1, "نام خانوادگی را وارد کنید.")
      .max(100, "نام خانوادگی حداکثر ۱۰۰ کاراکتر است."),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, "نام کاربری حداقل ۳ کاراکتر است.")
      .max(60, "نام کاربری حداکثر ۶۰ کاراکتر است.")
      .regex(/^[a-z0-9_.]+$/, "فقط حروف انگلیسی، عدد، نقطه و زیرخط مجاز است."),
    mobile: z
      .string()
      .trim()
      .regex(mobileRegex, "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود."),
    email: z
      .union([z.literal(""), z.string().trim().email("ایمیل معتبر نیست.")])
      .optional(),
    password: z.string().min(8, "گذرواژه باید حداقل ۸ کاراکتر باشد.").max(72),
    password_confirmation: z.string().min(1, "تکرار گذرواژه را وارد کنید."),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "گذرواژه و تکرار آن یکسان نیستند.",
    path: ["password_confirmation"],
  });

export type RegisterValues = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  username: z.string().trim().min(1, "نام کاربری را وارد کنید."),
  password: z.string().min(1, "گذرواژه را وارد کنید."),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const websiteTypeValues = [
  "corporate",
  "ecommerce",
  "real_estate",
  "service",
  "personal",
  "other",
] as const;

export const requestTypeValues = [
  "website_design",
  "website_changes",
  "password_change",
  "username_change",
  "general",
] as const;

export const websiteRequestSchema = z
  .object({
    type: z.enum(requestTypeValues, {
      message: "نوع درخواست را انتخاب کنید.",
    }),
    business_name: z
      .string()
      .trim()
      .max(150, "نام کسب‌وکار حداکثر ۱۵۰ کاراکتر است.")
      .optional(),
    business_activity: z
      .string()
      .trim()
      .max(150, "زمینه فعالیت حداکثر ۱۵۰ کاراکتر است.")
      .optional(),
    website_type: z.enum(websiteTypeValues, {
      message: "نوع وب‌سایت را انتخاب کنید.",
    }),
    description: z.string().trim().max(2000, "توضیحات حداکثر ۲۰۰۰ کاراکتر است.").optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "website_design") {
      if (!data.business_name) {
        ctx.addIssue({ code: "custom", path: ["business_name"], message: "نام کسب‌وکار را وارد کنید." });
      }
      if (!data.business_activity) {
        ctx.addIssue({ code: "custom", path: ["business_activity"], message: "زمینه فعالیت را وارد کنید." });
      }
      return;
    }

    if (!data.description) {
      ctx.addIssue({ code: "custom", path: ["description"], message: "توضیح درخواست را وارد کنید." });
    }
  });

export type WebsiteRequestValues = z.infer<typeof websiteRequestSchema>;

export const profileSchema = z.object({
  first_name: z.string().trim().min(1, "نام را وارد کنید.").max(100),
  last_name: z.string().trim().min(1, "نام خانوادگی را وارد کنید.").max(100),
  mobile: z.string().trim().regex(mobileRegex, "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود."),
  email: z.union([z.literal(""), z.string().trim().email("ایمیل معتبر نیست.")]).optional(),
});

export type ProfileValues = z.infer<typeof profileSchema>;

export const passwordSchema = z
  .object({
    current_password: z.string().min(1, "گذرواژه فعلی را وارد کنید."),
    password: z.string().min(8, "گذرواژه جدید باید حداقل ۸ کاراکتر باشد.").max(72),
    password_confirmation: z.string().min(1, "تکرار گذرواژه جدید را وارد کنید."),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "گذرواژه جدید و تکرار آن یکسان نیستند.",
    path: ["password_confirmation"],
  });

export type PasswordValues = z.infer<typeof passwordSchema>;
