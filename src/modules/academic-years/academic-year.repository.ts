import { prisma } from "../../prisma/client.js";

type AcademicYearRowInput = {
  currentAcademicYear: string;
  currentYear: string;
};

const academicYearSelect = {
  createdAt: true,
  currentAcademicYear: true,
  currentYear: true,
  id: true,
  updatedAt: true,
} as const;

export class AcademicYearRepository {
  findManyByInstitution(institutionId: string) {
    return prisma.academicYear.findMany({
      orderBy: {
        currentYear: "asc",
      },
      select: academicYearSelect,
      where: {
        deletedAt: null,
        institutionId,
      },
    });
  }

  async replaceInstitutionYears(
    institutionId: string,
    rows: AcademicYearRowInput[],
    userId: string,
  ) {
    return prisma.$transaction(async (tx) => {
      const existingRows = await tx.academicYear.findMany({
        select: {
          id: true,
        },
        where: {
          institutionId,
        },
      });

      const reassignmentStamp = Date.now();

      for (const existingRow of existingRows) {
        await tx.academicYear.update({
          data: {
            currentAcademicYear: `__reassigning_${existingRow.id}_${reassignmentStamp}`,
            updatedById: userId,
          },
          where: {
            id: existingRow.id,
          },
        });
      }

      await tx.academicYear.updateMany({
        data: {
          deletedAt: new Date(),
          updatedById: userId,
        },
        where: {
          deletedAt: null,
          institutionId,
          currentYear: {
            notIn: rows.map((row) => row.currentYear),
          },
        },
      });

      for (const row of rows) {
        await tx.academicYear.upsert({
          create: {
            createdById: userId,
            currentAcademicYear: row.currentAcademicYear,
            currentYear: row.currentYear,
            institutionId,
          },
          update: {
            currentAcademicYear: row.currentAcademicYear,
            deletedAt: null,
            updatedById: userId,
          },
          where: {
            institutionId_currentYear: {
              currentYear: row.currentYear,
              institutionId,
            },
          },
        });
      }

      return tx.academicYear.findMany({
        orderBy: {
          currentYear: "asc",
        },
        select: academicYearSelect,
        where: {
          deletedAt: null,
          institutionId,
        },
      });
    });
  }
}
