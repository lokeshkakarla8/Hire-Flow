import { z } from "zod";

/** OWASP-aligned minimum length; bcrypt handles long passwords safely. */
export const registerSchema = z.object({
  email: z.string().email().max(255).transform((e) => e.toLowerCase().trim()),
  password: z
    .string()
    .min(12, "Password must be at least 12 characters")
    .max(128, "Password is too long"),
  name: z.string().max(100).optional().or(z.literal("")),
});

export const credentialsSchema = z.object({
  email: z.string().email().max(255).transform((e) => e.toLowerCase().trim()),
  password: z.string().min(1).max(512),
});

export const applicationCreateSchema = z.object({
  company: z.string().min(1).max(200).trim(),
  role: z.string().min(1).max(200).trim(),
  url: z.preprocess(
    (v) => (v === "" || v === undefined || v === null ? undefined : v),
    z.string().url().max(2048).optional(),
  ),
  status: z
    .enum(["SAVED", "APPLIED", "INTERVIEW", "OFFER", "REJECTED", "WITHDRAWN"])
    .optional(),
  notes: z.string().max(5000).optional(),
  appliedAt: z.string().datetime().optional(),
});

export const matchRequestSchema = z.object({
  jobDescription: z.string().min(20).max(50_000),
  applicationId: z.string().cuid().optional(),
});

export const applyQueueCreateSchema = z.object({
  targetUrl: z.string().url().max(2048),
  jobApplicationId: z.string().cuid().optional(),
});

export const applyQueuePatchSchema = z.object({
  action: z.enum([
    "pause_captcha",
    "pause_2fa",
    "resume",
    "complete",
    "fail",
    "cancel",
  ]),
  message: z.string().max(2000).optional(),
});
