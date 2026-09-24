import { describe, expect, it } from "vitest";

import type { Context } from "../context";
import { appRouter } from "./index";

const now = new Date("2026-08-08T00:00:00.000Z");
const authenticatedContext: Context = {
  session: {
    session: {
      id: "session-1",
      token: "session-token",
      userId: "user-1",
      expiresAt: new Date("2026-08-09T00:00:00.000Z"),
      createdAt: now,
      updatedAt: now,
      ipAddress: null,
      userAgent: null,
    },
    user: {
      id: "user-1",
      name: "Owner",
      email: "owner@example.com",
      emailVerified: true,
      image: null,
      createdAt: now,
      updatedAt: now,
    },
  },
};

describe("tRPC authorization", () => {
  it("rejects private procedures without a server session", async () => {
    const caller = appRouter.createCaller({ session: null });

    await expect(caller.viewer()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
      message: "Authentication required",
    });
  });

  it("projects the server-derived viewer identity", async () => {
    const caller = appRouter.createCaller(authenticatedContext);

    await expect(caller.viewer()).resolves.toEqual({
      id: "user-1",
      email: "owner@example.com",
      name: "Owner",
    });
  });
});
