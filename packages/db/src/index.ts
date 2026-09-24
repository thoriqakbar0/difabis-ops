import { env } from "@kastuli/env/server";
import { drizzle } from "drizzle-orm/d1";

import * as schema from "./schema";

/** Create a typed Drizzle client from the current Worker's D1 binding. */
export function createDb() {
  return drizzle(env.DB, { schema });
}
