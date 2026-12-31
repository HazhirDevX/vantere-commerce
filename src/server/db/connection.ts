import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

export function connectionUrl(value: string | undefined, direct = false) {
  let url: URL;
  try {
    url = new URL(value ?? "");
  } catch {
    throw Error("Database connection configuration is missing or invalid.");
  }
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  const ssl = url.searchParams.get("sslmode");
  if (
    !["postgresql:", "postgres:"].includes(url.protocol) ||
    !url.username ||
    url.pathname.length < 2 ||
    (!loopback && ssl !== "verify-full") ||
    (direct && url.hostname.includes("-pooler"))
  )
    throw Error("Database connection configuration is missing or invalid.");
  return url;
}

export function createDatabase(connection: string | undefined, direct = false) {
  const url = connectionUrl(connection, direct);
  return new PrismaClient({
    adapter: new PrismaPg(
      {
        connectionString: url.toString(),
        max: direct ? 2 : 4,
        connectionTimeoutMillis: 6000,
        idleTimeoutMillis: 5000,
        statement_timeout: 10000,
        application_name: direct
          ? "vantere-catalog-import"
          : "vantere-catalog-reader",
      },
      {
        onPoolError: () =>
          console.warn("Catalog database idle connection failed."),
      },
    ),
  });
}
