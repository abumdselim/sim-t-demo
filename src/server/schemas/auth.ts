import { z } from "zod"

/**
 * Authentication form schemas — shared by the client forms (inline
 * validation) and the server actions (source of truth).
 */

export const emailSchema = z
  .string()
  .trim()
  .min(3, "Enter your email address.")
  .max(254, "That email address is too long.")
  .email("Enter a valid email address, like name@example.com.")
  .transform((value) => value.toLowerCase())

export const passwordSchema = z
  .string()
  .min(10, "Use at least 10 characters.")
  .max(128, "Passwords can be up to 128 characters.")
  .regex(/[a-zA-Z]/, "Include at least one letter.")
  .regex(/[0-9]/, "Include at least one number.")

export const roleSchema = z.enum(["PROFESSIONAL", "HIRER"], {
  message: "Choose whether you are a professional or hiring.",
})

export const signUpSchema = z.object({
  role: roleSchema,
  name: z
    .string()
    .trim()
    .min(2, "Enter your name — it appears on your account.")
    .max(80, "Keep the name under 80 characters."),
  email: emailSchema,
  password: passwordSchema,
  turnstileToken: z.string().optional(),
})

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
  turnstileToken: z.string().optional(),
})

export const magicLinkSchema = z.object({
  email: emailSchema,
  turnstileToken: z.string().optional(),
})

export const forgotPasswordSchema = z.object({
  email: emailSchema,
  turnstileToken: z.string().optional(),
})

export const resetPasswordSchema = z
  .object({
    token: z.string().min(16, "This reset link is incomplete."),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "The two passwords do not match.",
    path: ["confirmPassword"],
  })

export type SignUpInput = z.infer<typeof signUpSchema>
