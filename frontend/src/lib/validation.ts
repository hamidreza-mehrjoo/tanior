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

export const requestContactSchema = z.object({
  title: z.string().trim().min(1, "عنوان شماره تماس را وارد کنید.").max(100, "عنوان حداکثر ۱۰۰ کاراکتر است."),
  phone_number: z.string().trim().min(1, "شماره تماس را وارد کنید.").max(20, "شماره تماس حداکثر ۲۰ کاراکتر است."),
});

export const websiteRequestSchema = z
  .object({
    type: z.enum(requestTypeValues, {
      message: "نوع درخواست را انتخاب کنید.",
    }),
    site_title: z.string().trim().max(150, "عنوان وب‌سایت حداکثر ۱۵۰ کاراکتر است.").optional(),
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
    business_address: z.string().trim().max(500, "نشانی حداکثر ۵۰۰ کاراکتر است.").optional(),
    website_type: z.enum(websiteTypeValues, {
      message: "نوع وب‌سایت را انتخاب کنید.",
    }),
    description: z.string().trim().max(2000, "توضیحات حداکثر ۲۰۰۰ کاراکتر است.").optional(),
    contacts: z
      .array(requestContactSchema)
      .max(5, "حداکثر ۵ شماره تماس می‌توانید ثبت کنید.")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "website_design") {
      if (!data.site_title) {
        ctx.addIssue({ code: "custom", path: ["site_title"], message: "عنوان وب‌سایت را وارد کنید." });
      }
      if (!data.business_name) {
        ctx.addIssue({ code: "custom", path: ["business_name"], message: "نام کسب‌وکار را وارد کنید." });
      }
      if (!data.business_activity) {
        ctx.addIssue({ code: "custom", path: ["business_activity"], message: "زمینه فعالیت را وارد کنید." });
      }
      if (!data.business_address) {
        ctx.addIssue({ code: "custom", path: ["business_address"], message: "نشانی کسب‌وکار را وارد کنید." });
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
