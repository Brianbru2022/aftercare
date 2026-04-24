import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const ALLANWATER_EMAIL = "allanwater-homes@aftercare.local";

export async function getAssignableOwners() {
  await prisma.user.upsert({
    where: { email: ALLANWATER_EMAIL },
    update: { name: "Allanwater Homes", active: true, role: UserRole.COORDINATOR },
    create: {
      name: "Allanwater Homes",
      email: ALLANWATER_EMAIL,
      passwordHash: "auth-disabled",
      role: UserRole.COORDINATOR,
      active: true,
    },
  });

  const contractors = await prisma.contractor.findMany({
    where: { activeFlag: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  const users = [];

  const allanwater = await prisma.user.findUnique({
    where: { email: ALLANWATER_EMAIL },
    select: { id: true, name: true },
  });

  if (allanwater) {
    users.push(allanwater);
  }

  for (const contractor of contractors) {
    const email = `contractor+${contractor.id}@aftercare.local`;
    const user = await prisma.user.upsert({
      where: { email },
      update: { name: contractor.name, active: true, role: UserRole.COORDINATOR },
      create: {
        name: contractor.name,
        email,
        passwordHash: "auth-disabled",
        role: UserRole.COORDINATOR,
        active: true,
      },
      select: { id: true, name: true },
    });
    users.push(user);
  }

  return users;
}
