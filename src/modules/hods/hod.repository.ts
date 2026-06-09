import { prisma } from "../../prisma/client.js";
import type {
  CreateHodInput,
  ListHodsQuery,
  UpdateHodInput,
} from "./hod.schemas.js";

const hodSelect = {
  address: true,
  createdAt: true,
  department: {
    select: {
      id: true,
      name: true,
    },
  },
  departmentId: true,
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

export class HodRepository {
  findDepartmentInInstitution(departmentId: string, institutionId: string) {
    return prisma.department.findFirst({
      where: {
        deletedAt: null,
        id: departmentId,
        institutionId,
      },
      select: {
        id: true,
      },
    });
  }

  findDepartmentsByInstitution(institutionId: string) {
    return prisma.department.findMany({
      where: {
        deletedAt: null,
        institutionId,
      },
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
      },
    });
  }

  findMany(query: ListHodsQuery, institutionId: string) {
    const where = {
      deletedAt: null,
      designation: "HOD" as const,
      department: {
        institutionId,
      },
      ...(query.departmentId
        ? {
            departmentId: query.departmentId,
          }
        : {}),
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
        where,
        orderBy: {
          createdAt: "desc",
        },
        select: hodSelect,
        skip,
        take: query.pageSize,
      }),
      prisma.faculty.count({ where }),
    ]);
  }

  findHodById(id: string, institutionId: string) {
    return prisma.faculty.findFirst({
      where: {
        deletedAt: null,
        designation: "HOD",
        id,
        department: {
          institutionId,
        },
      },
      select: hodSelect,
    });
  }

  findUserByEmail(email: string, excludeFacultyId?: string) {
    return prisma.user.findUnique({
      where: {
        email,
      },
      select: {
        facultyId: true,
        id: true,
      },
    }).then((user) => {
      if (user?.facultyId && user.facultyId === excludeFacultyId) {
        return null;
      }

      return user;
    });
  }

  findFacultyByEmail(email: string, excludeId?: string) {
    return prisma.faculty.findFirst({
      where: {
        deletedAt: null,
        email,
        ...(excludeId
          ? {
              id: {
                not: excludeId,
              },
            }
          : {}),
      },
      select: {
        id: true,
      },
    });
  }

  findFacultyByEmployeeCode(employeeCode: string, excludeId?: string) {
    return prisma.faculty.findFirst({
      where: {
        deletedAt: null,
        employeeCode,
        ...(excludeId
          ? {
              id: {
                not: excludeId,
              },
            }
          : {}),
      },
      select: {
        id: true,
      },
    });
  }

  createHod(input: {
    createdById: string;
    hod: CreateHodInput;
    institutionId: string;
    passwordHash: string;
  }) {
    return prisma.$transaction(async (tx) => {
      const faculty = await tx.faculty.create({
        data: {
          address: input.hod.address ?? null,
          createdById: input.createdById,
          departmentId: input.hod.departmentId,
          designation: "HOD",
          email: input.hod.email,
          employeeCode: input.hod.employeeCode,
          fullName: input.hod.fullName,
          phone: input.hod.phone,
        },
        select: {
          id: true,
        },
      });

      await tx.user.create({
        data: {
          createdById: input.createdById,
          email: input.hod.email,
          facultyId: faculty.id,
          fullName: input.hod.fullName,
          institutionId: input.institutionId,
          passwordHash: input.passwordHash,
          role: "HOD",
        },
      });

      return tx.faculty.findUniqueOrThrow({
        where: {
          id: faculty.id,
        },
        select: hodSelect,
      });
    });
  }

  updateHod(id: string, input: UpdateHodInput, updatedById: string) {
    return prisma.$transaction(async (tx) => {
      const faculty = await tx.faculty.update({
        data: {
          address: input.address ?? null,
          departmentId: input.departmentId,
          email: input.email,
          employeeCode: input.employeeCode,
          fullName: input.fullName,
          phone: input.phone,
          updatedById,
          user: {
            update: {
              email: input.email,
              fullName: input.fullName,
              updatedById,
            },
          },
        },
        select: hodSelect,
        where: {
          id,
        },
      });

      return faculty;
    });
  }

  updateHodStatus(id: string, isActive: boolean, updatedById: string) {
    return prisma.faculty.update({
      data: {
        updatedById,
        user: {
          update: {
            isActive,
            updatedById,
          },
        },
      },
      select: hodSelect,
      where: {
        id,
      },
    });
  }
}
