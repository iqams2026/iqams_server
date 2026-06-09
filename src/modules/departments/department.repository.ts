import { prisma } from "../../prisma/client.js";
import type {
  CreateDepartmentInput,
  ListDepartmentsQuery,
  UpdateDepartmentInput,
} from "./department.schemas.js";

const departmentSelect = {
  createdAt: true,
  id: true,
  name: true,
  updatedAt: true,
  _count: {
    select: {
      events: {
        where: {
          deletedAt: null,
        },
      },
      faculties: {
        where: {
          deletedAt: null,
        },
      },
      programs: {
        where: {
          deletedAt: null,
        },
      },
    },
  },
} as const;

export class DepartmentRepository {
  findMany(query: ListDepartmentsQuery, institutionId: string) {
    const where = {
      deletedAt: null,
      institutionId,
      ...(query.search
        ? {
            name: {
              contains: query.search,
            },
          }
        : {}),
    };
    const skip = (query.page - 1) * query.pageSize;

    return prisma.$transaction([
      prisma.department.findMany({
        orderBy: {
          createdAt: "desc",
        },
        select: departmentSelect,
        skip,
        take: query.pageSize,
        where,
      }),
      prisma.department.count({ where }),
    ]);
  }

  findOptionsByInstitution(institutionId: string) {
    return prisma.department.findMany({
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
      },
      where: {
        deletedAt: null,
        institutionId,
      },
    });
  }

  findById(id: string, institutionId: string) {
    return prisma.department.findFirst({
      select: departmentSelect,
      where: {
        deletedAt: null,
        id,
        institutionId,
      },
    });
  }

  findByName(name: string, institutionId: string, excludeId?: string) {
    return prisma.department.findFirst({
      select: {
        id: true,
      },
      where: {
        deletedAt: null,
        institutionId,
        name,
        ...(excludeId
          ? {
              id: {
                not: excludeId,
              },
            }
          : {}),
      },
    });
  }

  create(
    input: CreateDepartmentInput,
    institutionId: string,
    createdById: string,
  ) {
    return prisma.department.create({
      data: {
        createdById,
        institutionId,
        name: input.name,
      },
      select: departmentSelect,
    });
  }

  update(id: string, input: UpdateDepartmentInput, updatedById: string) {
    return prisma.department.update({
      data: {
        name: input.name,
        updatedById,
      },
      select: departmentSelect,
      where: {
        id,
      },
    });
  }

  countActiveRelations(id: string) {
    return prisma.department.findUnique({
      select: {
        _count: {
          select: {
            events: {
              where: {
                deletedAt: null,
              },
            },
            faculties: {
              where: {
                deletedAt: null,
              },
            },
            programs: {
              where: {
                deletedAt: null,
              },
            },
          },
        },
      },
      where: {
        id,
      },
    });
  }

  softDelete(id: string, updatedById: string) {
    return prisma.department.update({
      data: {
        deletedAt: new Date(),
        updatedById,
      },
      select: departmentSelect,
      where: {
        id,
      },
    });
  }
}
