import { describe, expect, it } from "vitest";
import {
  normalizeEmail,
  parseAllowedGoogleEmails,
  parseAuthConfig,
} from "./config";

describe("Authentication configuration", () => {
  it("normalizes whitespace and casing", () => {
    expect(normalizeEmail("  OWNER@Example.COM ")).toBe("owner@example.com");
  });

  it("parses more than one allowed account", () => {
    expect([
      ...parseAllowedGoogleEmails("owner@example.com, cashier@example.com"),
    ]).toEqual(["owner@example.com", "cashier@example.com"]);
  });

  it("rejects an empty allowlist", () => {
    expect(() => parseAllowedGoogleEmails(" , ")).toThrow(/at least one/);
  });

  it("parses canonical web and API origins", () => {
    const config = parseAuthConfig({
      ALLOWED_GOOGLE_EMAILS: "owner@example.com",
      BETTER_AUTH_SECRET: "a-secure-secret-with-at-least-32-characters",
      BETTER_AUTH_URL: "http://localhost:3000",
      CORS_ORIGIN: "http://localhost:5173",
      GOOGLE_CLIENT_ID: "client-id",
      GOOGLE_CLIENT_SECRET: "client-secret",
    });

    expect(config.baseUrl).toBe("http://localhost:3000");
    expect(config.corsOrigin).toBe("http://localhost:5173");
  });

  it("rejects a short authentication secret", () => {
    expect(() =>
      parseAuthConfig({
        ALLOWED_GOOGLE_EMAILS: "owner@example.com",
        BETTER_AUTH_SECRET: "too-short",
        BETTER_AUTH_URL: "http://localhost:3000",
        CORS_ORIGIN: "http://localhost:5173",
        GOOGLE_CLIENT_ID: "client-id",
        GOOGLE_CLIENT_SECRET: "client-secret",
      }),
    ).toThrow(/32 characters/);
  });
});
