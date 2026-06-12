import { prisma } from "../../prisma/client.js";
import type {
  CreateCourseOutcomeInput,
  UpdateCourseOutcomeInput,
  UpsertCourseFileInput,
} from "./course-file.schemas.js";

const courseFileSelect = {
  academicYearId: true,
  assessmentPlan: true,
  coPoMapping: true,
  courseContent: true,
  courseId: true,
  courseInstructorDetails: true,
  courseObjectives: true,
  courseOutcomes: true,
  createdAt: true,
  externalResultAnalysis: true,
  id: true,
  internalResultAnalysis: true,
  labPrograms: true,
  lectureNotes: true,
  lessonPlan: true,
  markSheet: true,
  prerequisites: true,
  sampleAnswerPapers: true,
  schemeAndSolutions: true,
  studentList: true,
  syllabus: true,
  syllabusCopy: true,
  teachingMethods: true,
  testPapers: true,
  timetable: true,
  universityQuestionPapers: true,
  updatedAt: true,
} as const;

const courseOutcomeSelect = {
  bloomTaxonomyLevel: true,
  code: true,
  courseId: true,
  createdAt: true,
  id: true,
  statement: true,
  updatedAt: true,
} as const;

export class CourseFileRepository {
  findFacultyScope(userId: string, institutionId: string) {
    return prisma.user.findFirst({
      where: {
        deletedAt: null,
        id: userId,
        institutionId,
        role: "FACULTY",
      },
      select: {
        facultyId: true,
      },
    });
  }

  findAssignedCourse(courseId: string, facultyId: string) {
    return prisma.course.findFirst({
      select: {
        id: true,
      },
      where: {
        deletedAt: null,
        facultyId,
        id: courseId,
      },
    });
  }

  findAcademicYearById(id: string, institutionId: string) {
    return prisma.academicYear.findFirst({
      select: {
        id: true,
      },
      where: {
        deletedAt: null,
        id,
        institutionId,
      },
    });
  }

  findByCourseId(courseId: string) {
    return prisma.courseFile.findUnique({
      select: courseFileSelect,
      where: {
        courseId,
      },
    });
  }

  findCourseOutcomes(courseId: string) {
    return prisma.courseOutcome.findMany({
      orderBy: {
        code: "asc",
      },
      select: courseOutcomeSelect,
      where: {
        courseId,
        deletedAt: null,
      },
    });
  }

  async createCourseOutcome(input: {
    data: CreateCourseOutcomeInput;
    userId: string;
  }) {
    const count = await prisma.courseOutcome.count({
      where: {
        courseId: input.data.courseId,
        deletedAt: null,
      },
    });

    return prisma.courseOutcome.create({
      data: {
        bloomTaxonomyLevel: input.data.bloomTaxonomyLevel,
        code: `CO${count + 1}`,
        courseId: input.data.courseId,
        createdById: input.userId,
        statement: input.data.statement,
        updatedById: input.userId,
      },
      select: courseOutcomeSelect,
    });
  }

  findCourseOutcomeById(id: string) {
    return prisma.courseOutcome.findFirst({
      select: {
        courseId: true,
        id: true,
      },
      where: {
        deletedAt: null,
        id,
      },
    });
  }

  updateCourseOutcome(input: {
    data: UpdateCourseOutcomeInput;
    id: string;
    userId: string;
  }) {
    return prisma.courseOutcome.update({
      data: {
        bloomTaxonomyLevel: input.data.bloomTaxonomyLevel,
        statement: input.data.statement,
        updatedById: input.userId,
      },
      select: courseOutcomeSelect,
      where: {
        id: input.id,
      },
    });
  }

  deleteCourseOutcome(input: { id: string; userId: string }) {
    return prisma.courseOutcome.update({
      data: {
        deletedAt: new Date(),
        updatedById: input.userId,
      },
      select: courseOutcomeSelect,
      where: {
        id: input.id,
      },
    });
  }

  upsert(input: { data: UpsertCourseFileInput; userId: string }) {
    const courseFileData = normalizeCourseFileData(input.data);

    return prisma.courseFile.upsert({
      create: {
        ...courseFileData,
        courseId: input.data.courseId,
        createdById: input.userId,
        updatedById: input.userId,
      },
      select: courseFileSelect,
      update: {
        ...courseFileData,
        updatedById: input.userId,
      },
      where: {
        courseId: input.data.courseId,
      },
    });
  }
}

function nullableText(value?: string) {
  return value?.trim() ? value.trim() : null;
}

function normalizeCourseFileData(input: UpsertCourseFileInput) {
  return {
    academicYearId: input.academicYearId ?? null,
    assessmentPlan: nullableText(input.assessmentPlan),
    coPoMapping: nullableText(input.coPoMapping),
    courseContent: nullableText(input.courseContent),
    courseInstructorDetails: nullableText(input.courseInstructorDetails),
    courseObjectives: nullableText(input.courseObjectives),
    courseOutcomes: nullableText(input.courseOutcomes),
    externalResultAnalysis: nullableText(input.externalResultAnalysis),
    internalResultAnalysis: nullableText(input.internalResultAnalysis),
    labPrograms: nullableText(input.labPrograms),
    lectureNotes: nullableText(input.lectureNotes),
    lessonPlan: nullableText(input.lessonPlan),
    markSheet: nullableText(input.markSheet),
    prerequisites: nullableText(input.prerequisites),
    sampleAnswerPapers: nullableText(input.sampleAnswerPapers),
    schemeAndSolutions: nullableText(input.schemeAndSolutions),
    studentList: nullableText(input.studentList),
    syllabus: nullableText(input.syllabus),
    syllabusCopy: nullableText(input.syllabusCopy),
    teachingMethods: nullableText(input.teachingMethods),
    testPapers: nullableText(input.testPapers),
    timetable: nullableText(input.timetable),
    universityQuestionPapers: nullableText(input.universityQuestionPapers),
  };
}
