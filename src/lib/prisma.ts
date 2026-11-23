import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

const adapter = new PrismaPg(
  {
    connectionString: `${process.env.DATABASE_URL}`,
    max: Number(process.env.DB_POOL_MAX) || 5,
    idleTimeoutMillis: 30000, // close idle connections after 30s
    connectionTimeoutMillis: 5000, // fail fast instead of hanging
  },
  { schema: "public" },
);

const prisma = new PrismaClient({ adapter });

export { prisma };
