import { initTRPC, TRPCError } from "@trpc/server";

import type { Context } from "./context";

const t = initTRPC.context<Context>().create();

/** Create a Kastuli tRPC router. */
export const router = t.router;

/** Public procedure base for endpoints that do not expose store data. */
export const publicProcedure = t.procedure;

/** Procedure base that requires a server-validated Better Auth session. */
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Authentication required",
    });
  }

  return next({
    ctx: {
      ...ctx,
      session: ctx.session,
    },
  });
});
