import { describe, expect, test, vi } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import * as repository from "../src/repositories/illustration-repository";

vi.mock("../src/repositories/illustration-repository");

describe("GET /api/illustrations", () => {
  test("returns illustrations in the envelope", async () => {
    const illustrations = [{ id: 1, name: "Toys", imageToken: "toysToysToys" }];
    vi.mocked(repository.getIllustrations).mockResolvedValue(illustrations);

    const res = await request(app).get("/api/illustrations");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: illustrations });
  });
});
