import { ApiError } from "../../common/errors/api-error.js";
import { CourseFileRepository } from "./course-file.repository.js";
import type {
  CreateCourseOutcomeInput,
  CourseFileQuery,
  CourseOutcomeQuery,
  UpdateCourseOutcomeInput,
  UpsertCourseFileInput,
} from "./course-file.schemas.js";

const missingScopeError = new ApiError(
  403,
  "FACULTY_INSTITUTION_SCOPE_REQUIRED",
  "Your faculty account is not linked to an institution.",
);

const missingFacultyProfileError = new ApiError(
  403,
  "FACULTY_PROFILE_SCOPE_REQUIRED",
  "Your faculty account is not linked to a faculty profile.",
);

export class CourseFileService {
  constructor(
    private readonly courseFileRepository = new CourseFileRepository(),
  ) {}

  async get(
    query: CourseFileQuery,
    userId: string,
    institutionId?: string | null,
  ) {
    const facultyId = await this.getFacultyId(userId, institutionId);
    await this.ensureAssignedCourse(query.courseId, facultyId);

    return this.courseFileRepository.findByCourseId(query.courseId);
  }

  async upsert(
    input: UpsertCourseFileInput,
    userId: string,
    institutionId?: string | null,
  ) {
    const facultyId = await this.getFacultyId(userId, institutionId);
    await this.ensureAssignedCourse(input.courseId, facultyId);
    await this.ensureAcademicYearBelongsToInstitution(
      input.academicYearId,
      this.requireInstitutionScope(institutionId),
    );

    return this.courseFileRepository.upsert({
      data: input,
      userId,
    });
  }

  async listCourseOutcomes(
    query: CourseOutcomeQuery,
    userId: string,
    institutionId?: string | null,
  ) {
    const facultyId = await this.getFacultyId(userId, institutionId);
    await this.ensureAssignedCourse(query.courseId, facultyId);

    return this.courseFileRepository.findCourseOutcomes(query.courseId);
  }

  async createCourseOutcome(
    input: CreateCourseOutcomeInput,
    userId: string,
    institutionId?: string | null,
  ) {
    const facultyId = await this.getFacultyId(userId, institutionId);
    await this.ensureAssignedCourse(input.courseId, facultyId);

    return this.courseFileRepository.createCourseOutcome({
      data: input,
      userId,
    });
  }

  async updateCourseOutcome(
    id: string,
    input: UpdateCourseOutcomeInput,
    userId: string,
    institutionId?: string | null,
  ) {
    const courseOutcome = await this.courseFileRepository.findCourseOutcomeById(
      id,
    );

    if (!courseOutcome) {
      throw new ApiError(
        404,
        "COURSE_OUTCOME_NOT_FOUND",
        "Course outcome was not found.",
      );
    }

    const facultyId = await this.getFacultyId(userId, institutionId);
    await this.ensureAssignedCourse(courseOutcome.courseId, facultyId);

    return this.courseFileRepository.updateCourseOutcome({
      data: input,
      id,
      userId,
    });
  }

  async deleteCourseOutcome(
    id: string,
    userId: string,
    institutionId?: string | null,
  ) {
    const courseOutcome = await this.courseFileRepository.findCourseOutcomeById(
      id,
    );

    if (!courseOutcome) {
      throw new ApiError(
        404,
        "COURSE_OUTCOME_NOT_FOUND",
        "Course outcome was not found.",
      );
    }

    const facultyId = await this.getFacultyId(userId, institutionId);
    await this.ensureAssignedCourse(courseOutcome.courseId, facultyId);

    return this.courseFileRepository.deleteCourseOutcome({
      id,
      userId,
    });
  }

  private requireInstitutionScope(institutionId?: string | null) {
    if (!institutionId) {
      throw missingScopeError;
    }

    return institutionId;
  }

  private async getFacultyId(userId: string, institutionId?: string | null) {
    const scopedInstitutionId = this.requireInstitutionScope(institutionId);
    const faculty = await this.courseFileRepository.findFacultyScope(
      userId,
      scopedInstitutionId,
    );

    if (!faculty?.facultyId) {
      throw missingFacultyProfileError;
    }

    return faculty.facultyId;
  }

  private async ensureAssignedCourse(courseId: string, facultyId: string) {
    const course = await this.courseFileRepository.findAssignedCourse(
      courseId,
      facultyId,
    );

    if (!course) {
      throw new ApiError(
        404,
        "ASSIGNED_COURSE_NOT_FOUND",
        "Select a course assigned to your faculty profile.",
      );
    }
  }

  private async ensureAcademicYearBelongsToInstitution(
    academicYearId: string | undefined,
    institutionId: string,
  ) {
    if (!academicYearId) {
      return;
    }

    const academicYear = await this.courseFileRepository.findAcademicYearById(
      academicYearId,
      institutionId,
    );

    if (!academicYear) {
      throw new ApiError(
        404,
        "ACADEMIC_YEAR_NOT_FOUND",
        "Select a valid academic year for your institution.",
      );
    }
  }
}
