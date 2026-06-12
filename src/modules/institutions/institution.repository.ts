import { prisma } from "../../prisma/client.js";
import type {
  CreateInstitutionInput,
  ListInstitutionsQuery,
} from "./institution.schemas.js";

export class InstitutionRepository {
  async findMany(query: ListInstitutionsQuery) {
    const where = {
      deletedAt: null,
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
      prisma.institution.findMany({
        where,
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: query.pageSize,
        select: {
          createdAt: true,
          establishmentYear: true,
          hoi: {
            select: {
              fullName: true,
              id: true,
            },
          },
          id: true,
          institutionType: true,
          name: true,
          nbaCoordinator: {
            select: {
              fullName: true,
              id: true,
            },
          },
          ownershipType: true,
          updatedAt: true,
        },
      }),
      prisma.institution.count({ where }),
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

  createInstitutionWithIqac(input: {
    createdById: string;
    establishmentYear: number;
    institutionType: CreateInstitutionInput["institutionType"];
    iqacEmail: string;
    iqacName: string;
    iqacPasswordHash: string;
    name: string;
    ownershipType: CreateInstitutionInput["ownershipType"];
  }) {
    return prisma.$transaction(async (tx) => {
      const institution = await tx.institution.create({
        data: {
          createdById: input.createdById,
          establishmentYear: input.establishmentYear,
          institutionType: input.institutionType,
          name: input.name,
          ownershipType: input.ownershipType,
        },
        select: {
          createdAt: true,
          establishmentYear: true,
          hoi: {
            select: {
              fullName: true,
              id: true,
            },
          },
          id: true,
          institutionType: true,
          name: true,
          nbaCoordinator: {
            select: {
              fullName: true,
              id: true,
            },
          },
          ownershipType: true,
          updatedAt: true,
        },
      });

      const iqacUser = await tx.user.create({
        data: {
          createdById: input.createdById,
          email: input.iqacEmail,
          fullName: input.iqacName,
          institutionId: institution.id,
          passwordHash: input.iqacPasswordHash,
          role: "IQAC",
        },
        select: {
          email: true,
          fullName: true,
          id: true,
          role: true,
        },
      });

      return {
        institution,
        iqacUser,
      };
    });
  }
}
