import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { $Enums, Prisma, PrismaClient } from "@/generated/prisma/client";
import { snapshotDb } from "./snapshot-db";

/** Without a database the site shows the saved content, and the admin panel is off. */
export const hasDatabase = !!process.env.DATABASE_URL;

function createClient() {
  if (!hasDatabase) return snapshotDb();
  const url = new URL(process.env.DATABASE_URL!);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  return new PrismaClient({
    adapter: new PrismaMariaDb({
      host: url.hostname,
      port: Number(url.port || 3306),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: url.pathname.slice(1),
      connectionLimit: Number(url.searchParams.get("connection_limit") ?? 10),
      // MySQL 8 password exchange. Unencrypted key retrieval is only acceptable on loopback.
      allowPublicKeyRetrieval: local,
      ssl: url.searchParams.get("ssl") === "true" ? true : undefined,
    }),
  });
}

// In development one client is kept across reloads. It is replaced when the schema
// changes, so a migration does not need a restart of the dev server.
const store = globalThis as unknown as { prisma?: PrismaClient; prismaSchema?: string };
const schema = process.env.NODE_ENV === "production" ? "" : JSON.stringify([$Enums, Object.entries(Prisma).filter(([k]) => k.endsWith("ScalarFieldEnum"))]);
if (store.prisma && store.prismaSchema !== schema) {
  void store.prisma.$disconnect().catch(() => {});
  store.prisma = undefined;
}
export const db = store.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") Object.assign(store, { prisma: db, prismaSchema: schema });
