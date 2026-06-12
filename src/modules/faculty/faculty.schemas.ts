import { z } from "zod";

export const listFacultyQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
});

export const createFacultySchema = z.object({
  address: z.string().trim().max(500).optional(),
  confirmPassword: z.string().min(8, "Confirm password is required."),
  designation: z.enum([
    "PROFESSOR",
    "ASSOCIATE_PROFESSOR",
    "ASSISTANT_PROFESSOR",
    "DEAN",
    "PRINCIPAL",
  ]),
  email: z.string().trim().email().toLowerCase(),
  employeeCode: z.string().trim().min(1, "Employee code is required.").max(50),
  facultyOtpVerificationId: z.uuid("Please verify the faculty email before saving."),
  fullName: z.string().trim().min(1, "Full name is required.").max(200),
  password: z.string().min(8, "Password must be at least 8 characters."),
  phone: z.string().trim().min(7, "Phone number is required.").max(30),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});

export const sendFacultyOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

export const verifyFacultyOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit OTP."),
});

export type CreateFacultyInput = z.infer<typeof createFacultySchema>;
export type ListFacultyQuery = z.infer<typeof listFacultyQuerySchema>;
export type SendFacultyOtpInput = z.infer<typeof sendFacultyOtpSchema>;
export type VerifyFacultyOtpInput = z.infer<typeof verifyFacultyOtpSchema>;
