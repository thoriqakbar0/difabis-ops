import { drizzle } from "drizzle-orm/d1";
import * as schema from "./db/schema";

/** Create a typed database adapter from the request-scoped D1 binding. */
export function createDatabase(database: D1Database) {
  return drizzle(database, { schema });
}

export type Database = ReturnType<typeof createDatabase>;
