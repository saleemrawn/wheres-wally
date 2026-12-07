import { describe, expect, test, vi } from "vitest";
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
