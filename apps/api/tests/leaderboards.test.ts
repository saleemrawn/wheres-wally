import { describe, expect, test, vi } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import * as repository from "../src/repositories/leaderboard-repository";

vi.mock("../src/repositories/leaderboard-repository");

const entry = { id: 1, name: "Ann", time: 5000 };

describe("GET /api/leaderboards", () => {
  test("returns the top times", async () => {
    vi.mocked(repository.getLeaderboard).mockResolvedValue([entry]);

    const res = await request(app).get("/api/leaderboards");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: [entry] });
  });
});

describe("POST /api/leaderboards", () => {
  test("adds a valid time and returns 201", async () => {
    vi.mocked(repository.addLeaderboardTime).mockResolvedValue(entry);

    const res = await request(app)
      .post("/api/leaderboards")
      .send({ name: " Ann ", time: "5000" });

    expect(res.status).toBe(201);
    expect(repository.addLeaderboardTime).toHaveBeenCalledWith({
      name: "Ann",
      time: 5000,
    });
  });

  test("rejects names with non-letter characters", async () => {
    const res = await request(app)
      .post("/api/leaderboards")
      .send({ name: "<b>x</b>", time: 5000 });

    expect(res.status).toBe(400);
    expect(repository.addLeaderboardTime).not.toHaveBeenCalled();
  });

  test.each([0, -100])("rejects a non-positive time of %d", async (time) => {
    const res = await request(app)
      .post("/api/leaderboards")
      .send({ name: "Ann", time });

    expect(res.status).toBe(400);
  });
});

describe("GET /api/leaderboards/:time", () => {
  test("is top ten when fewer than ten times exist", async () => {
    vi.mocked(repository.getRowTenTime).mockResolvedValue(null);

    const res = await request(app).get("/api/leaderboards/9000");

    expect(res.body.data).toEqual({ isTopTen: true });
  });

  test("is top ten only when faster than the tenth time", async () => {
    vi.mocked(repository.getRowTenTime).mockResolvedValue(entry);

    const faster = await request(app).get("/api/leaderboards/4999");
    const equal = await request(app).get("/api/leaderboards/5000");

    expect(faster.body.data).toEqual({ isTopTen: true });
    expect(equal.body.data).toEqual({ isTopTen: false });
  });

  test("rejects a non-numeric time", async () => {
    const res = await request(app).get("/api/leaderboards/abc");

    expect(res.status).toBe(400);
    expect(repository.getRowTenTime).not.toHaveBeenCalled();
  });
});
