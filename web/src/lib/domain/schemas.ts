import { z } from "zod";

export const gnoAddressRegex = /^g1[a-z0-9]{38}$/;

export const depositSchema = z.object({
  amountGnot: z.coerce
    .number()
    .positive("Enter an amount greater than 0.")
    .max(1_000_000, "A single deposit can be at most 1,000,000 GNOT."),
});

export const withdrawSchema = z.object({
  amountGnot: z.coerce
    .number()
    .positive("Enter an amount greater than 0.")
    .max(1_000_000, "A single withdrawal can be at most 1,000,000 GNOT."),
});

export const authorizeAgentSchema = z
  .object({
    name: z.string().trim().min(2, "Use at least 2 characters.").max(32, "Use 32 characters or fewer."),
    address: z.string().trim().regex(gnoAddressRegex, "Must be a valid Gno address: g1 followed by 38 characters."),
    maxPerCallGnot: z.coerce.number().positive("The per-call limit must be greater than 0."),
    dailyCapGnot: z.coerce.number().positive("The daily limit must be greater than 0."),
  })
  .refine((v) => v.maxPerCallGnot <= v.dailyCapGnot, {
    message: "The per-call limit can't be higher than the daily limit.",
    path: ["maxPerCallGnot"],
  });

export const registerProviderSchema = z.object({
  name: z
    .string()
    .trim()
    .regex(/^[a-z0-9_-]{3,24}$/, "3 to 24 characters: lowercase letters, numbers, - or _."),
  priceGnot: z.coerce.number().positive("The price must be greater than 0.").max(100_000, "The price can be at most 100,000 GNOT."),
  category: z.enum(["Finance", "Research", "AI", "Analytics"]),
  description: z.string().trim().min(8, "Describe what a call returns, in at least 8 characters.").max(180, "Keep it under 180 characters."),
});
