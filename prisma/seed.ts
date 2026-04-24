import bcrypt from "bcryptjs";
import { PrismaClient, SiteStatus, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const name = process.env.SEED_ADMIN_NAME ?? "Admin User";
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@example.com";
  const password = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe123!";
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.upsert({
    where: { email },
    update: { name, passwordHash, role: UserRole.ADMIN, active: true },
    create: { name, email, passwordHash, role: UserRole.ADMIN, active: true },
  });

  const site = await prisma.site.upsert({
    where: { code: "DEMO" },
    update: {},
    create: {
      name: "Demo Development",
      code: "DEMO",
      region: "Scotland",
      status: SiteStatus.ACTIVE,
    },
  });

  await prisma.plot.upsert({
    where: {
      siteId_plotNumber: {
        siteId: site.id,
        plotNumber: "1",
      },
    },
    update: {},
    create: {
      siteId: site.id,
      plotNumber: "1",
      addressLine1: "1 Demo Crescent",
      town: "Edinburgh",
      postcode: "EH1 1AA",
    },
  });

  for (const tradeName of ["Brickwork", "Electrical", "Joinery", "Painting", "Plumbing"]) {
    await prisma.trade.upsert({
      where: { name: tradeName },
      update: { activeFlag: true },
      create: { name: tradeName, activeFlag: true },
    });
  }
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
