// Creates (or updates) the CMS admin account — there is no sign-up endpoint.
//
//   SEED_ADMIN_EMAIL=... SEED_ADMIN_PASSWORD=... npm run seed
//
// (or set them in .env). Running it again for an existing email resets that
// account's password and name, and signs it out everywhere.
import "dotenv/config";
import { hash } from "argon2";
import { prisma } from "../src/lib/prisma.js";

const main = async () => {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const fullName = process.env.SEED_ADMIN_FULL_NAME?.trim() || "Admin";

  if (!email || !password) {
    throw new Error("SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set");
  }
  // Same bounds as LoginDTO, so the account can actually log in.
  if (password.length < 8 || password.length > 72) {
    throw new Error("SEED_ADMIN_PASSWORD must be 8-72 characters");
  }

  const passwordHash = await hash(password);

  const user = await prisma.$transaction(async (tx) => {
    const user = await tx.user.upsert({
      where: { email },
      update: { password: passwordHash, fullName, deletedAt: null },
      create: { email, password: passwordHash, fullName },
      select: { id: true, email: true },
    });

    // A changed password should end existing sessions.
    await tx.refreshToken.deleteMany({ where: { userId: user.id } });

    return user;
  });

  console.log(`Admin account ready: ${user.email}`);
};

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
