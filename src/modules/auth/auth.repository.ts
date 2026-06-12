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

  resetPassword(input: {
    email: string;
    passwordHash: string;
  }) {
    return prisma.user.update({
      where: {
        email: input.email,
      },
      data: {
        passwordHash: input.passwordHash,
      },
    });
  }
}
