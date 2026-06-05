import { z } from "zod";

const institutionTypes = [
  "INSTITUTE_OF_NATIONAL_IMPORTANCE",
  "DEEMED_UNIVERSITY",
  "UNIVERSITY",
  "AUTONOMOUS",
  "NON_AUTONOMOUS",
  "OTHER",
] as const;

const ownershipTypes = [
  "CENTRAL_GOVERNMENT",
  "STATE_GOVERNMENT",
  "GRANT_IN_AID",
  "SELF_FINANCING",
  "OTHER",
] as const;

const currentYear = new Date().getFullYear();

export const listInstitutionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
});

export const createInstitutionSchema = z.object({
  establishmentYear: z.coerce
    .number()
    .int()
    .min(1800, "Establishment year must be 1800 or later.")
    .max(currentYear, "Establishment year cannot be in the future."),
  institutionType: z.enum(institutionTypes),
  iqacConfirmPassword: z.string().min(8, "Confirm password is required."),
  iqacEmail: z.string().trim().email().toLowerCase(),
  iqacName: z.string().trim().min(1, "IQAC name is required.").max(200),
  iqacOtpVerificationId: z.uuid("Please verify the IQAC email before saving."),
  iqacPassword: z.string().min(8, "IQAC password must be at least 8 characters."),
  name: z.string().trim().min(1, "Institution name is required.").max(200),
  ownershipType: z.enum(ownershipTypes),
}).refine((data) => data.iqacPassword === data.iqacConfirmPassword, {
  message: "Passwords do not match.",
  path: ["iqacConfirmPassword"],
});

export const sendIqacOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

export const verifyIqacOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit OTP."),
});

export type CreateInstitutionInput = z.infer<typeof createInstitutionSchema>;
export type ListInstitutionsQuery = z.infer<typeof listInstitutionsQuerySchema>;
export type SendIqacOtpInput = z.infer<typeof sendIqacOtpSchema>;
export type VerifyIqacOtpInput = z.infer<typeof verifyIqacOtpSchema>;
