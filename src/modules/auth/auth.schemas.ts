import { z } from "zod";

export const authRoleSchema = z.enum([
  "ADMINISTRATOR",
  "IQAC",
  "HOD",
  "FACULTY",
]);

export const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1, "Password is required"),
  role: authRoleSchema,
});

export const sendForgotPasswordOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  role: authRoleSchema,
});

export const verifyForgotPasswordOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit OTP."),
  role: authRoleSchema,
});

export const resetForgotPasswordSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters."),
  role: authRoleSchema,
  verificationId: z.uuid("Please verify the OTP before resetting password."),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ResetForgotPasswordInput = z.infer<
  typeof resetForgotPasswordSchema
>;
export type SendForgotPasswordOtpInput = z.infer<
  typeof sendForgotPasswordOtpSchema
>;
export type VerifyForgotPasswordOtpInput = z.infer<
  typeof verifyForgotPasswordOtpSchema
>;
