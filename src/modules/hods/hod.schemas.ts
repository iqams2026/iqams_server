import { z } from "zod";

export const listHodsQuerySchema = z.object({
  departmentId: z.uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
});

export const hodIdParamsSchema = z.object({
  id: z.uuid(),
});

export const createHodSchema = z.object({
  address: z.string().trim().max(500).optional(),
  confirmPassword: z.string().min(8, "Confirm password is required."),
  departmentId: z.uuid("Select a valid department."),
  email: z.string().trim().email().toLowerCase(),
  employeeCode: z.string().trim().min(1, "Employee code is required.").max(50),
  fullName: z.string().trim().min(1, "Full name is required.").max(200),
  hodOtpVerificationId: z.uuid("Please verify the HOD email before saving."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  phone: z.string().trim().min(7, "Phone number is required.").max(30),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});

export const updateHodSchema = z.object({
  address: z.string().trim().max(500).optional(),
  departmentId: z.uuid("Select a valid department."),
  email: z.string().trim().email().toLowerCase(),
  employeeCode: z.string().trim().min(1, "Employee code is required.").max(50),
  fullName: z.string().trim().min(1, "Full name is required.").max(200),
  phone: z.string().trim().min(7, "Phone number is required.").max(30),
});

export const updateHodStatusSchema = z.object({
  isActive: z.boolean(),
});

export const sendHodOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

export const verifyHodOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit OTP."),
});

export type CreateHodInput = z.infer<typeof createHodSchema>;
export type HodIdParams = z.infer<typeof hodIdParamsSchema>;
export type ListHodsQuery = z.infer<typeof listHodsQuerySchema>;
export type SendHodOtpInput = z.infer<typeof sendHodOtpSchema>;
export type UpdateHodInput = z.infer<typeof updateHodSchema>;
export type UpdateHodStatusInput = z.infer<typeof updateHodStatusSchema>;
export type VerifyHodOtpInput = z.infer<typeof verifyHodOtpSchema>;
