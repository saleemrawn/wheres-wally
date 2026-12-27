import { afterEach, describe, expect, test, vi } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import { LEADERBOARD_SUBMIT_LIMIT_PER_MINUTE } from "../src/middleware/rate-limit";

vi.mock("../src/repositories/leaderboard-repository");
vi.mock("../src/repositories/illustration-repository");

describe("rate limiting", () => {
  test("returns a 429 envelope once the leaderboard submit limit is hit", async () => {
    const submit = () =>
      request(app).post("/api/leaderboards").send({ name: "", time: 1 });

    for (let i = 0; i < LEADERBOARD_SUBMIT_LIMIT_PER_MINUTE; i++) {
      expect((await submit()).status).toBe(400);
    }
    const res = await submit();

    expect(res.status).toBe(429);
    expect(res.body).toEqual({
      success: false,
      message: "Too many requests, please try again later",
    });
  });
});

describe("rate limiting behind a proxy", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  // The app reads TRUST_PROXY at import, so each case loads a fresh copy
  const loadApp = async (trustProxy: string) => {
    vi.stubEnv("TRUST_PROXY", trustProxy);
    vi.resetModules();
    return (await import("../src/app")).app;
  };

  const useUpLimit = async (
    target: typeof app,
    forwardedFor: (attempt: number) => string,
  ) => {
    for (let i = 0; i < LEADERBOARD_SUBMIT_LIMIT_PER_MINUTE; i++) {
      await request(target)
        .post("/api/leaderboards")
        .set("X-Forwarded-For", forwardedFor(i))
        .send({ name: "" });
    }
  };

  test("limits each client separately when the proxy is trusted", async () => {
    const proxiedApp = await loadApp("1");
    await useUpLimit(proxiedApp, () => "203.0.113.1");

    const sameClient = await request(proxiedApp)
      .post("/api/leaderboards")
      .set("X-Forwarded-For", "203.0.113.1")
      .send({ name: "" });
    const otherClient = await request(proxiedApp)
      .post("/api/leaderboards")
      .set("X-Forwarded-For", "203.0.113.2")
      .send({ name: "" });

    expect(sameClient.status).toBe(429);
    expect(otherClient.status).toBe(400);
  });

  test("ignores addresses a client adds in front of the trusted hop", async () => {
    const proxiedApp = await loadApp("1");
    await useUpLimit(proxiedApp, (i) => `198.51.100.${i}, 203.0.113.1`);

    const res = await request(proxiedApp)
      .post("/api/leaderboards")
      .set("X-Forwarded-For", "198.51.100.99, 203.0.113.1")
      .send({ name: "" });

    expect(res.status).toBe(429);
  });

  test.each(["true", "-1", "1.5"])(
    "refuses to start with TRUST_PROXY=%s",
    async (value) => {
      await expect(loadApp(value)).rejects.toThrow("TRUST_PROXY");
    },
  );
});

describe("CORS", () => {
  test("allows the configured web origin", async () => {
    const res = await request(app)
      .get("/api/illustrations")
      .set("Origin", "http://localhost:5173");

    expect(res.headers["access-control-allow-origin"]).toBe(
      "http://localhost:5173",
    );
  });

  test("does not allow other origins", async () => {
    const res = await request(app)
      .get("/api/illustrations")
      .set("Origin", "https://evil.example");

    expect(res.headers["access-control-allow-origin"]).not.toBe(
      "https://evil.example",
    );
  });
});
