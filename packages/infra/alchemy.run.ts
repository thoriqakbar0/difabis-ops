import alchemy from "alchemy";
import { D1Database, ReactRouter, Worker } from "alchemy/cloudflare";
import { config } from "dotenv";

config({ path: "./.env" });
config({ path: "../../apps/web/.env" });
config({ path: "../../apps/server/.env" });

function required<T>(name: string, value: T | undefined): T {
  if (value === undefined) {
    throw new Error(`${name} is required`);
  }
  return value;
}

const app = await alchemy("kastuli");

const db = await D1Database("database", {
  name: "kastuli",
  migrationsDir: "../../packages/db/src/migrations",
});

/** Kastuli's Hono API and authentication Worker. */
export const server = await Worker("server", {
  cwd: "../../apps/server",
  entrypoint: "src/index.ts",
  compatibility: "node",
  url: true,
  bindings: {
    DB: db,
    CORS_ORIGIN: required("CORS_ORIGIN", alchemy.env.CORS_ORIGIN),
    BETTER_AUTH_SECRET: required(
      "BETTER_AUTH_SECRET",
      alchemy.secret.env.BETTER_AUTH_SECRET,
    ),
    BETTER_AUTH_URL: required("BETTER_AUTH_URL", alchemy.env.BETTER_AUTH_URL),
    GOOGLE_CLIENT_ID: required(
      "GOOGLE_CLIENT_ID",
      alchemy.env.GOOGLE_CLIENT_ID,
    ),
    GOOGLE_CLIENT_SECRET: required(
      "GOOGLE_CLIENT_SECRET",
      alchemy.secret.env.GOOGLE_CLIENT_SECRET,
    ),
    ALLOWED_GOOGLE_EMAILS: required(
      "ALLOWED_GOOGLE_EMAILS",
      alchemy.secret.env.ALLOWED_GOOGLE_EMAILS,
    ),
  },
  dev: {
    port: 3000,
  },
});

/** Kastuli's React Router web Worker. */
export const web = await ReactRouter("web", {
  cwd: "../../apps/web",
  bindings: {
    VITE_SERVER_URL: required("server.url", server.url),
  },
});

console.log(`Web    -> ${web.url}`);
console.log(`Server -> ${server.url}`);

await app.finalize();
