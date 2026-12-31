import "server-only";
import { createDatabase } from "./connection";

const shared = globalThis as typeof globalThis & {
  vantereCatalogDatabase?: ReturnType<typeof createDatabase>;
};
export function database() {
  return (shared.vantereCatalogDatabase ??= createDatabase(
    process.env.DATABASE_URL,
  ));
}
