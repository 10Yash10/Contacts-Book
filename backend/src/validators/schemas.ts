import { z } from "zod";

export const registerSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(50, "Username must be at most 50 characters")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username may only contain letters, numbers, and underscores",
    ),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
});

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export const contactSchema = z.object({
  first_name: z.string().min(1, "first_name is required").max(100),
  last_name: z.string().max(100).optional().default(""),
  email: z.string().email("email must be a valid email address").max(255),
  phone: z.string().max(30).optional().default(""),
  company: z.string().max(200).optional().default(""),
  notes: z.string().optional().default(""),
  tags: z.array(z.string().max(50)).optional().default([]),
});

export const contactUpdateSchema = contactSchema
  .partial()
  .refine((data: any) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export function formatZodErrors(error: z.ZodError): string[] {
  return error.errors.map((e: any) => {
    const path = e.path.join(".") || "body";
    return `${path}: ${e.message}`;
  });
}
