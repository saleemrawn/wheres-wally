import { describe, expect, test, vi } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import { Prisma } from "../generated/prisma/client";
import * as repository from "../src/repositories/illustration-repository";

vi.mock("../src/repositories/illustration-repository");

describe("error handling", () => {
  test("returns a 404 envelope for unknown routes", async () => {
    const res = await request(app).get("/api/nope");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ success: false, message: "Not found" });
  });

  test("returns a 400 envelope for malformed JSON", async () => {
    const res = await request(app)
      .post("/api/leaderboards")
      .set("Content-Type", "application/json")
      .send("{bad json");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      success: false,
      message: "Malformed JSON body",
    });
  });

  test("returns a 409 envelope for unique constraint violations", async () => {
    vi.mocked(repository.getIllustrations).mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError("duplicate", {
        code: "P2002",
        clientVersion: "test",
      }),
    );

    const res = await request(app).get("/api/illustrations");

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test("returns a 500 envelope without leaking the error", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(repository.getIllustrations).mockRejectedValue(
      new Error("connection refused at db:5432"),
    );

    const res = await request(app).get("/api/illustrations");

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      success: false,
      message: "Internal server error",
    });
  });
});
