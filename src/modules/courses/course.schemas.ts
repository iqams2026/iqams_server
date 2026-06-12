import { z } from "zod";

export const listCoursesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
});

export const courseIdParamsSchema = z.object({
  id: z.uuid("Course id is invalid."),
});

export const assignCourseFacultySchema = z.object({
  facultyId: z.uuid("Faculty id is invalid.").nullable(),
});

export const createCourseSchema = z.object({
  courseCode: z.string().trim().min(1, "Course code is required.").max(50),
  courseTitle: z.string().trim().min(1, "Course title is required.").max(200),
  credits: z.coerce.number().positive("Credits must be greater than 0.").max(50),
  facultyId: z.uuid("Faculty id is invalid.").nullable().optional(),
});

export type AssignCourseFacultyInput = z.infer<
  typeof assignCourseFacultySchema
>;
export type CourseIdParams = z.infer<typeof courseIdParamsSchema>;
export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type ListCoursesQuery = z.infer<typeof listCoursesQuerySchema>;
