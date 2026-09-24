import { protectedProcedure, publicProcedure, router } from "../index";

/** Root API router shared by the Hono server and typed web client. */
export const appRouter = router({
  healthCheck: publicProcedure.query(() => ({ status: "ok" })),
  viewer: protectedProcedure.query(({ ctx }) => ({
    id: ctx.session.user.id,
    email: ctx.session.user.email,
    name: ctx.session.user.name,
  })),
});

/** Kastuli's complete tRPC API contract. */
export type AppRouter = typeof appRouter;
