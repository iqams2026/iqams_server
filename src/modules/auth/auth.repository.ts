import { prisma } from "../../prisma/client.js";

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
        role: true,
      },
    });
  }
}
