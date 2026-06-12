import { prisma } from "../../prisma/client.js";
import type {
  CreateFacultyInput,
  ListFacultyQuery,
} from "./faculty.schemas.js";

const facultySelect = {
  address: true,
  createdAt: true,
  department: {
    select: {
      id: true,
      name: true,
    },
  },
  departmentId: true,
  designation: true,
  email: true,
  employeeCode: true,
  fullName: true,
  id: true,
  phone: true,
  updatedAt: true,
  user: {
    select: {
      id: true,
      isActive: true,
      role: true,
    },
  },
} as const;

export class FacultyRepository {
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

  findMany(query: ListFacultyQuery, departmentId: string) {
    const where = {
      deletedAt: null,
      departmentId,
      designation: {
        not: "HOD" as const,
      },
      ...(query.search
        ? {
            OR: [
              {
                fullName: {
                  contains: query.search,
                },
              },
              {
                email: {
                  contains: query.search,
                },
              },
              {
                employeeCode: {
                  contains: query.search,
                },
              },
            ],
          }
        : {}),
    };
    const skip = (query.page - 1) * query.pageSize;

    return prisma.$transaction([
      prisma.faculty.findMany({
        orderBy: {
          createdAt: "desc",
        },
        select: facultySelect,
        skip,
        take: query.pageSize,
        where,
      }),
      prisma.faculty.count({ where }),
    ]);
  }

  findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: {
        email,
      },
      select: {
        id: true,
      },
    });
  }

  findFacultyByEmail(email: string) {
    return prisma.faculty.findFirst({
      where: {
        deletedAt: null,
        email,
      },
      select: {
        id: true,
      },
    });
  }

  findFacultyByEmployeeCode(employeeCode: string) {
    return prisma.faculty.findFirst({
      where: {
        deletedAt: null,
        employeeCode,
      },
      select: {
        id: true,
      },
    });
  }

  createFaculty(input: {
    createdById: string;
    departmentId: string;
    faculty: CreateFacultyInput;
    institutionId: string;
    passwordHash: string;
  }) {
    return prisma.$transaction(async (tx) => {
      const faculty = await tx.faculty.create({
        data: {
          address: input.faculty.address ?? null,
          createdById: input.createdById,
          departmentId: input.departmentId,
          designation: input.faculty.designation,
          email: input.faculty.email,
          employeeCode: input.faculty.employeeCode,
          fullName: input.faculty.fullName,
          phone: input.faculty.phone,
        },
        select: {
          id: true,
        },
      });

      await tx.user.create({
        data: {
          createdById: input.createdById,
          email: input.faculty.email,
          facultyId: faculty.id,
          fullName: input.faculty.fullName,
          institutionId: input.institutionId,
          passwordHash: input.passwordHash,
          role: "FACULTY",
        },
      });

      return tx.faculty.findUniqueOrThrow({
        select: facultySelect,
        where: {
          id: faculty.id,
        },
      });
    });
  }
}
