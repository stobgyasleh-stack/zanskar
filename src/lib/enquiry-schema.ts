import { z } from "zod";

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(120),
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(/^\+?[\d\s().-]+$/, "Enter a phone number, including the country code.")
    .refine((v) => { const n = v.replace(/\D/g, "").length; return n >= 7 && n <= 15; }, "Enter a phone number, including the country code."),
  email: z.email("Enter an email address, for example name@example.com.").max(190),
  destination: z.string().trim().max(160),
  serviceType: z.string().trim().max(120),
  travelDate: z
    .string()
    .refine((v) => v === "" || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))), "Enter a valid date.")
    .refine((v) => v === "" || v >= today(), "Choose a date from today onwards."),
  travellers: z
    .string()
    .trim()
    .refine((v) => v === "" || (/^\d{1,3}$/.test(v) && +v >= 1 && +v <= 200), "Enter a number between 1 and 200."),
  message: z.string().trim().min(10, "Tell us a little about your trip (at least 10 characters).").max(4000),
});

/** The popup asks for a name and phone number. The rest may stay empty. */
export const quickSchema = enquirySchema.extend({ email: z.union([z.literal(""), enquirySchema.shape.email]), message: z.string().trim().max(4000) });

/** A booking request needs a date and a group size. */
export const bookingSchema = enquirySchema.superRefine((v, ctx) => {
  if (!v.travelDate) ctx.addIssue({ code: "custom", path: ["travelDate"], message: "Choose the date you would like to start." });
  if (!v.travellers) ctx.addIssue({ code: "custom", path: ["travellers"], message: "Enter how many people are travelling." });
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
