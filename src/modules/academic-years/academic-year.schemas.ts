import { z } from "zod";

export const setCurrentAcademicYearSchema = z.object({
  currentAcademicYear: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}$/, "Use academic year format like 2025-26."),
});

export type SetCurrentAcademicYearInput = z.infer<
  typeof setCurrentAcademicYearSchema
>;
