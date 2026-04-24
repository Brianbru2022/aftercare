import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function getLocalActor() {
  const existing = await prisma.user.findFirst({
    where: { active: true },
    orderBy: { createdAt: "asc" },
  });

  if (existing) {
    return existing;
  }

  return prisma.user.create({
    data: {
      name: "Local Admin",
      email: "local-admin@example.com",
      passwordHash: "auth-disabled",
      role: UserRole.ADMIN,
      active: true,
    },
  });
}
