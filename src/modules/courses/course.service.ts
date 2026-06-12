import { ApiError } from "../../common/errors/api-error.js";
import { CourseRepository } from "./course.repository.js";
import type {
  AssignCourseFacultyInput,
  CreateCourseInput,
  ListCoursesQuery,
} from "./course.schemas.js";

const missingScopeError = new ApiError(
  403,
  "HOD_INSTITUTION_SCOPE_REQUIRED",
  "Your HOD account is not linked to an institution.",
);

const missingDepartmentError = new ApiError(
  403,
  "HOD_DEPARTMENT_SCOPE_REQUIRED",
  "Your HOD account is not linked to a department.",
);

const missingFacultyProfileError = new ApiError(
  403,
  "FACULTY_PROFILE_SCOPE_REQUIRED",
  "Your faculty account is not linked to a faculty profile.",
);

export class CourseService {
  constructor(private readonly courseRepository = new CourseRepository()) {}

  async list(
    query: ListCoursesQuery,
    userId: string,
    institutionId?: string | null,
  ) {
    const departmentId = await this.getHodDepartmentId(userId, institutionId);
    const [courses, total] = await this.courseRepository.findMany(
      query,
      departmentId,
    );

    return {
      data: courses,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.ceil(total / query.pageSize),
      },
    };
  }

  async listAssignedToFaculty(
    query: ListCoursesQuery,
    userId: string,
    institutionId?: string | null,
  ) {
    const facultyId = await this.getFacultyId(userId, institutionId);
    const [courses, total] =
      await this.courseRepository.findManyAssignedToFaculty(query, facultyId);

    return {
      data: courses,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.ceil(total / query.pageSize),
      },
    };
  }


  async listFacultyOptions(userId: string, institutionId?: string | null) {
    const departmentId = await this.getHodDepartmentId(userId, institutionId);

    return this.courseRepository.findFacultyOptions(departmentId);
  }

  async create(
    input: CreateCourseInput,
    createdById: string,
    institutionId?: string | null,
  ) {
    const departmentId = await this.getHodDepartmentId(
      createdById,
      institutionId,
    );

    if (input.facultyId) {
      await this.ensureFacultyBelongsToDepartment(input.facultyId, departmentId);
    }

    const existingCourse = await this.courseRepository.findCourseByDepartmentAndCode(
      departmentId,
      input.courseCode,
    );

    if (existingCourse) {
      throw new ApiError(
        409,
        "COURSE_CODE_EXISTS",
        "A course with this code already exists in your department.",
      );
    }

    return this.courseRepository.createCourse({
      course: input,
      createdById,
      departmentId,
    });
  }

  async assignFaculty(
    courseId: string,
    input: AssignCourseFacultyInput,
    updatedById: string,
    institutionId?: string | null,
  ) {
    const departmentId = await this.getHodDepartmentId(
      updatedById,
      institutionId,
    );
    const course = await this.courseRepository.findCourseInDepartment(
      courseId,
      departmentId,
    );

    if (!course) {
      throw new ApiError(
        404,
        "COURSE_NOT_FOUND",
        "Course was not found in your department.",
      );
    }

    if (input.facultyId) {
      await this.ensureFacultyBelongsToDepartment(input.facultyId, departmentId);
    }

    return this.courseRepository.assignFaculty({
      courseId,
      data: input,
      departmentId,
      updatedById,
    });
  }

  private requireInstitutionScope(institutionId?: string | null) {
    if (!institutionId) {
      throw missingScopeError;
    }

    return institutionId;
  }

  private async getHodDepartmentId(
    userId: string,
    institutionId?: string | null,
  ) {
    const scopedInstitutionId = this.requireInstitutionScope(institutionId);
    const hod = await this.courseRepository.findHodDepartment(
      userId,
      scopedInstitutionId,
    );

    if (!hod?.faculty?.departmentId) {
      throw missingDepartmentError;
    }

    return hod.faculty.departmentId;
  }

  private async getFacultyId(userId: string, institutionId?: string | null) {
    const scopedInstitutionId = this.requireInstitutionScope(institutionId);
    const faculty = await this.courseRepository.findFacultyScope(
      userId,
      scopedInstitutionId,
    );

    if (!faculty?.facultyId) {
      throw missingFacultyProfileError;
    }

    return faculty.facultyId;
  }

  private async ensureFacultyBelongsToDepartment(
    facultyId: string,
    departmentId: string,
  ) {
    const faculty = await this.courseRepository.findFacultyInDepartment(
      facultyId,
      departmentId,
    );

    if (!faculty) {
      throw new ApiError(
        422,
        "FACULTY_NOT_IN_DEPARTMENT",
        "Select an active faculty member from your department.",
      );
    }
  }
}
