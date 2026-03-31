/**
 * Promote (or create) a SUPER_ADMIN user.
 *
 * Usage:
 *   npm run admin:make-super -- you@example.com "StrongPasswordHere"
 *
 * If the user exists, password is unchanged unless provided.
 */
import { config } from "dotenv";
config({ path: ".env" });

import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  const password = process.argv[3];

  if (!email) {
    console.error("Usage: npm run admin:make-super -- <email> [password]");
    process.exit(1);
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    await prisma.user.update({
      where: { email },
      data: { role: "SUPER_ADMIN" },
    });
    console.log(`Updated role to SUPER_ADMIN for ${email}`);
    return;
  }

  if (!password || password.length < 12) {
    console.error("Password required (12+ chars) to create a new super admin.");
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: "SUPER_ADMIN",
    },
  });
  console.log(`Created SUPER_ADMIN: ${email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

