import { prisma } from "../../prisma/client.js";
import type {
  AssignCourseFacultyInput,
  CreateCourseInput,
  ListCoursesQuery,
} from "./course.schemas.js";

const courseSelect = {
  assignedFaculty: {
    select: {
      email: true,
      fullName: true,
      id: true,
    },
  },
  courseCode: true,
  courseTitle: true,
  credits: true,
  department: {
    select: {
      id: true,
      name: true,
    },
  },
  departmentId: true,
  facultyId: true,
  id: true,
  programId: true,
  updatedAt: true,
} as const;

export class CourseRepository {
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

  findHodDepartment(userId: string, institutionId: string) {
    return prisma.user.findFirst({
      where: {
        deletedAt: null,
        id: userId,
        institutionId,
        role: "HOD",
      },
      select: {
        faculty: {
          select: {
            departmentId: true,
          },
        },
      },
    });
  }

  findMany(query: ListCoursesQuery, departmentId: string) {
    const where = {
      departmentId,
      deletedAt: null,
      ...(query.search
        ? {
            OR: [
              {
                courseCode: {
                  contains: query.search,
                },
              },
              {
                courseTitle: {
                  contains: query.search,
                },
              },
            ],
          }
        : {}),
    };
    const skip = (query.page - 1) * query.pageSize;

    return prisma.$transaction([
      prisma.course.findMany({
        orderBy: {
          courseCode: "asc",
        },
        select: courseSelect,
        skip,
        take: query.pageSize,
        where,
      }),
      prisma.course.count({ where }),
    ]);
  }

  findManyAssignedToFaculty(query: ListCoursesQuery, facultyId: string) {
    const where = {
      deletedAt: null,
      facultyId,
      ...(query.search
        ? {
            OR: [
              {
                courseCode: {
                  contains: query.search,
                },
              },
              {
                courseTitle: {
                  contains: query.search,
                },
              },
              {
                department: {
                  name: {
                    contains: query.search,
                  },
                },
              },
            ],
          }
        : {}),
    };
    const skip = (query.page - 1) * query.pageSize;

    return prisma.$transaction([
      prisma.course.findMany({
        orderBy: {
          courseCode: "asc",
        },
        select: courseSelect,
        skip,
        take: query.pageSize,
        where,
      }),
      prisma.course.count({ where }),
    ]);
  }


  findFacultyOptions(departmentId: string) {
    return prisma.faculty.findMany({
      orderBy: {
        fullName: "asc",
      },
      select: {
        designation: true,
        email: true,
        fullName: true,
        id: true,
      },
      where: {
        deletedAt: null,
        departmentId,
        designation: {
          not: "HOD",
        },
        user: {
          isActive: true,
          role: "FACULTY",
        },
      },
    });
  }

  findCourseByDepartmentAndCode(departmentId: string, courseCode: string) {
    return prisma.course.findFirst({
      select: {
        id: true,
      },
      where: {
        courseCode,
        departmentId,
        deletedAt: null,
      },
    });
  }

  findCourseInDepartment(courseId: string, departmentId: string) {
    return prisma.course.findFirst({
      select: {
        id: true,
      },
      where: {
        deletedAt: null,
        departmentId,
        id: courseId,
      },
    });
  }

  findFacultyInDepartment(facultyId: string, departmentId: string) {
    return prisma.faculty.findFirst({
      select: {
        id: true,
      },
      where: {
        deletedAt: null,
        departmentId,
        designation: {
          not: "HOD",
        },
        id: facultyId,
        user: {
          isActive: true,
          role: "FACULTY",
        },
      },
    });
  }

  assignFaculty(input: {
    courseId: string;
    data: AssignCourseFacultyInput;
    departmentId: string;
    updatedById: string;
  }) {
    return prisma.course.update({
      data: {
        facultyId: input.data.facultyId,
        updatedById: input.updatedById,
      },
      select: courseSelect,
      where: {
        id: input.courseId,
      },
    });
  }

  createCourse(input: {
    course: CreateCourseInput;
    createdById: string;
    departmentId: string;
  }) {
    return prisma.course.create({
      data: {
        courseCode: input.course.courseCode,
        courseTitle: input.course.courseTitle,
        createdById: input.createdById,
        credits: input.course.credits,
        departmentId: input.departmentId,
        facultyId: input.course.facultyId ?? null,
      },
      select: courseSelect,
    });
  }
}
