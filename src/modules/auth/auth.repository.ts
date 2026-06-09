import { prisma } from "../../prisma/client.js";
import type { LoginInput } from "./auth.schemas.js";

export class AuthRepository {
  findActiveUserByEmail(email: string) {
    return prisma.user.findFirst({
      where: {
        email,
        isActive: true,
        deletedAt: null,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        passwordHash: true,
        institutionId: true,
        role: true,
      },
    });
  }

  findActiveUserByEmailAndRole(email: string, role: LoginInput["role"]) {
    return prisma.user.findFirst({
      where: {
        deletedAt: null,
        email,
        isActive: true,
        role,
      },
      select: {
        email: true,
        id: true,
      },
    });
  }

  async createPasswordResetOtpVerification(
    email: string,
    otpHash: string,
    expiresAt: Date,
    purpose: string,
  ) {
    await prisma.emailOtpVerification.updateMany({
      where: {
        consumedAt: null,
        email,
        purpose,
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
        purpose,
      },
      select: {
        id: true,
      },
    });
  }

  findLatestPasswordResetOtpVerification(email: string, purpose: string) {
    return prisma.emailOtpVerification.findFirst({
      where: {
        consumedAt: null,
        email,
        purpose,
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

  findVerifiedPasswordResetOtp(
    id: string,
    email: string,
    purpose: string,
  ) {
    return prisma.emailOtpVerification.findFirst({
      where: {
        consumedAt: null,
        email,
        expiresAt: {
          gt: new Date(),
        },
        id,
        purpose,
        verifiedAt: {
          not: null,
        },
      },
      select: {
        id: true,
      },
    });
  }

  resetPasswordWithOtp(input: {
    email: string;
    passwordHash: string;
    verificationId: string;
  }) {
    return prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: {
          email: input.email,
        },
        data: {
          passwordHash: input.passwordHash,
        },
      });

      await tx.emailOtpVerification.update({
        where: {
          id: input.verificationId,
        },
        data: {
          consumedAt: new Date(),
        },
      });
    });
  }
}
