import { z } from "zod";

const optionalText = z.string().trim().max(5000).optional();

export const courseFileQuerySchema = z.object({
  courseId: z.uuid("Course id is invalid."),
});

export const courseOutcomeIdParamsSchema = z.object({
  id: z.uuid("Course outcome id is invalid."),
});

export const courseOutcomeQuerySchema = z.object({
  courseId: z.uuid("Course id is invalid."),
});

export const createCourseOutcomeSchema = z.object({
  bloomTaxonomyLevel: z.enum([
    "Remember",
    "Understand",
    "Apply",
    "Analyze",
    "Evaluate",
    "Create",
  ]),
  courseId: z.uuid("Course id is invalid."),
  statement: z.string().trim().min(1, "Course outcome is required.").max(2000),
});

export const updateCourseOutcomeSchema = z.object({
  bloomTaxonomyLevel: z.enum([
    "Remember",
    "Understand",
    "Apply",
    "Analyze",
    "Evaluate",
    "Create",
  ]),
  statement: z.string().trim().min(1, "Course outcome is required.").max(2000),
});

export const upsertCourseFileSchema = z.object({
  academicYearId: z.uuid("Academic year is invalid.").optional(),
  assessmentPlan: optionalText,
  coPoMapping: optionalText,
  courseContent: optionalText,
  courseId: z.uuid("Course id is invalid."),
  courseInstructorDetails: optionalText,
  courseObjectives: optionalText,
  courseOutcomes: optionalText,
  externalResultAnalysis: optionalText,
  internalResultAnalysis: optionalText,
  labPrograms: optionalText,
  lectureNotes: optionalText,
  lessonPlan: optionalText,
  markSheet: optionalText,
  prerequisites: optionalText,
  sampleAnswerPapers: optionalText,
  schemeAndSolutions: optionalText,
  studentList: optionalText,
  syllabus: optionalText,
  syllabusCopy: optionalText,
  teachingMethods: optionalText,
  testPapers: optionalText,
  timetable: optionalText,
  universityQuestionPapers: optionalText,
});

export type CourseFileQuery = z.infer<typeof courseFileQuerySchema>;
export type CourseOutcomeIdParams = z.infer<typeof courseOutcomeIdParamsSchema>;
export type CourseOutcomeQuery = z.infer<typeof courseOutcomeQuerySchema>;
export type CreateCourseOutcomeInput = z.infer<typeof createCourseOutcomeSchema>;
export type UpdateCourseOutcomeInput = z.infer<typeof updateCourseOutcomeSchema>;
export type UpsertCourseFileInput = z.infer<typeof upsertCourseFileSchema>;
