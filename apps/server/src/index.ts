import { trpcServer } from "@hono/trpc-server";
import { createContext } from "@kastuli/api/context";
import { appRouter } from "@kastuli/api/routers/index";
import { createAuth } from "@kastuli/auth";
import { parseAuthConfig } from "@kastuli/auth/config";
import { env } from "@kastuli/env/server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

const authConfig = parseAuthConfig(env);
const app = new Hono();

app.use(logger());
app.use(
  "/*",
  cors({
    origin: authConfig.corsOrigin,
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

app.on(["GET", "POST"], "/api/auth/*", (context) =>
  createAuth(authConfig).handler(context.req.raw),
);

app.use(
  "/trpc/*",
  trpcServer({
    router: appRouter,
    createContext: (_options, context) =>
      createContext({ authConfig, context }),
  }),
);

app.get("/", (context) =>
  context.json({ service: "kastuli-api", status: "ok" }),
);

export default app;
