import { catalog } from "@arena/runes";
import { describe, expect, it } from "vitest";
import { handleRequest, healthReport, portFrom } from "./http";

describe("handleRequest", () => {
  it("answers the health check with the catalog versions and the deployed commit", () => {
    const env = { RAILWAY_GIT_COMMIT_SHA: "abcdef1234567", RAILWAY_ENVIRONMENT_NAME: "production" };
    expect(handleRequest("GET", "/health", env)).toEqual({
      status: 200,
      body: {
        status: "ok",
        service: "arena-server",
        lexiconVersion: catalog.lexiconVersion,
        balanceVersion: catalog.balanceVersion,
        commit: "abcdef1",
        environment: "production",
      },
    });
  });

  it("ignores the query string and accepts HEAD", () => {
    expect(handleRequest("HEAD", "/health?probe=1", {}).status).toBe(200);
  });

  it("refuses other methods and paths", () => {
    expect(handleRequest("POST", "/health", {}).status).toBe(405);
    expect(handleRequest("GET", "/", {}).status).toBe(404);
  });
});

describe("healthReport", () => {
  it("reports unknown commit and environment as null outside Railway", () => {
    expect(healthReport({})).toMatchObject({ commit: null, environment: null });
  });
});

describe("portFrom", () => {
  it("uses PORT when valid, else 2567", () => {
    expect(portFrom({ PORT: "8080" })).toBe(8080);
    expect(portFrom({})).toBe(2567);
    expect(portFrom({ PORT: "abc" })).toBe(2567);
    expect(portFrom({ PORT: "70000" })).toBe(2567);
  });
});
