import { z } from "zod";

export const gnoAddressRegex = /^g1[a-z0-9]{38}$/;

export const depositSchema = z.object({
  amountGnot: z.coerce
    .number()
    .positive("Enter an amount greater than 0")
    .max(1_000_000, "Maximum single deposit is 1,000,000 GNOT"),
});

export const withdrawSchema = z.object({
  amountGnot: z.coerce
    .number()
    .positive("Enter an amount greater than 0")
    .max(1_000_000, "Invalid withdrawal amount"),
});

export const authorizeAgentSchema = z
  .object({
    name: z.string().trim().min(2, "Agent name is too short").max(32, "Max 32 characters"),
    address: z.string().trim().regex(gnoAddressRegex, "Must be a valid Gno address (g1... 40 chars)"),
    maxPerCallGnot: z.coerce.number().positive("Max per call must be > 0"),
    dailyCapGnot: z.coerce.number().positive("Daily cap must be > 0"),
  })
  .refine((v) => v.maxPerCallGnot <= v.dailyCapGnot, {
    message: "Max per call cannot exceed daily cap",
    path: ["maxPerCallGnot"],
  });

export const registerProviderSchema = z.object({
  name: z
    .string()
    .trim()
    .regex(/^[a-z0-9_-]{3,24}$/, "3-24 chars: lowercase a-z, 0-9, - or _"),
  priceGnot: z.coerce.number().positive("Price must be > 0").max(100_000, "Price too high"),
  category: z.enum(["Finance", "Research", "AI", "Analytics"]),
  description: z.string().trim().min(8, "Add a brief service description").max(180),
});
