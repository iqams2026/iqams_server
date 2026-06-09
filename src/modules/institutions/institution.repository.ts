import { prisma } from "../../prisma/client.js";
import type {
  CreateInstitutionInput,
  ListInstitutionsQuery,
} from "./institution.schemas.js";

const iqacOtpPurpose = "IQAC_ACCOUNT";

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

  async createOtpVerification(email: string, otpHash: string, expiresAt: Date) {
    await prisma.emailOtpVerification.updateMany({
      where: {
        consumedAt: null,
        email,
        purpose: iqacOtpPurpose,
      },
      data: {
        consumedAt: new Date(),
      },
    });

    return prisma.emailOtpVerification.create({
      data: {
        email,
        expiresAt,
        otpHash,
        purpose: iqacOtpPurpose,
      },
      select: {
        id: true,
      },
    });
  }

  findLatestOtpVerification(email: string) {
    return prisma.emailOtpVerification.findFirst({
      where: {
        consumedAt: null,
        email,
        purpose: iqacOtpPurpose,
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        attempts: true,
        expiresAt: true,
        id: true,
        otpHash: true,
        verifiedAt: true,
      },
    });
  }

  markOtpAttempt(id: string) {
    return prisma.emailOtpVerification.update({
      where: {
        id,
      },
      data: {
        attempts: {
          increment: 1,
        },
      },
    });
  }

  markOtpVerified(id: string) {
    return prisma.emailOtpVerification.update({
      where: {
        id,
      },
      data: {
        verifiedAt: new Date(),
      },
      select: {
        id: true,
      },
    });
  }

  findVerifiedOtp(id: string, email: string) {
    return prisma.emailOtpVerification.findFirst({
      where: {
        consumedAt: null,
        email,
        expiresAt: {
          gt: new Date(),
        },
        id,
        purpose: iqacOtpPurpose,
        verifiedAt: {
          not: null,
        },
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
    iqacOtpVerificationId: string;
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

      await tx.emailOtpVerification.update({
        where: {
          id: input.iqacOtpVerificationId,
        },
        data: {
          consumedAt: new Date(),
        },
      });

      return {
        institution,
        iqacUser,
      };
    });
  }
}
