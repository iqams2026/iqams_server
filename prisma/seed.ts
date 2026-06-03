import "dotenv/config";

import { prisma } from "../src/prisma/client.js";
import { hashPassword } from "../src/utils/password.js";

async function main() {
  await prisma.user.upsert({
    where: {
      email: "admin@iqams.demo",
    },
    update: {
      fullName: "Demo Administrator",
      passwordHash: hashPassword("Admin@12345"),
      role: "ADMINISTRATOR",
      isActive: true,
      deletedAt: null,
    },
    create: {
      email: "admin@iqams.demo",
      fullName: "Demo Administrator",
      passwordHash: hashPassword("Admin@12345"),
      role: "ADMINISTRATOR",
      isActive: true,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
