import { beforeEach, describe, expect, test, vi } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import * as repository from "../src/repositories/leaderboard-repository";
import * as gameRepository from "../src/repositories/game-repository";
import { GAME_ID, activeSession, finishedSession } from "./fixtures";

vi.mock("../src/repositories/leaderboard-repository");
vi.mock("../src/repositories/game-repository");
// This file sends more submits than the limit allows; security.test.ts covers it
vi.mock("../src/middleware/rate-limit", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/middleware/rate-limit")>()),
  leaderboardSubmitLimiter: (_req: unknown, _res: unknown, next: () => void) =>
    next(),
}));

const entry = { id: 1, name: "Ann", time: 90_000 };

describe("GET /api/leaderboards", () => {
  test("returns the top times", async () => {
    vi.mocked(repository.getLeaderboard).mockResolvedValue([entry]);

    const res = await request(app).get("/api/leaderboards");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: [entry] });
  });
});

describe("POST /api/leaderboards", () => {
  const submit = (body: object) =>
    request(app).post("/api/leaderboards").send(body);

  beforeEach(() => {
    vi.mocked(gameRepository.findGameSession).mockResolvedValue(
      finishedSession,
    );
    vi.mocked(repository.isTopTenTime).mockResolvedValue(true);
    vi.mocked(repository.addLeaderboardTime).mockResolvedValue(entry);
  });

  test("records the server-measured time, ignoring any client time", async () => {
    const res = await submit({ name: " Ann ", gameId: GAME_ID, time: 1 });

    expect(res.status).toBe(201);
    expect(res.body.data).toEqual(entry);
    expect(repository.addLeaderboardTime).toHaveBeenCalledWith({
      name: "Ann",
      time: 90_000,
      gameSessionId: GAME_ID,
    });
  });

  test("rejects names with non-letter characters", async () => {
    const res = await submit({ name: "<b>x</b>", gameId: GAME_ID });

    expect(res.status).toBe(400);
    expect(repository.addLeaderboardTime).not.toHaveBeenCalled();
  });

  test("rejects a game ID that is not a UUID", async () => {
    const res = await submit({ name: "Ann", gameId: "1" });

    expect(res.status).toBe(400);
  });

  test("returns 404 for an unknown game", async () => {
    vi.mocked(gameRepository.findGameSession).mockResolvedValue(null);

    const res = await submit({ name: "Ann", gameId: GAME_ID });

    expect(res.status).toBe(404);
  });

  test("returns 409 for a game that has not finished", async () => {
    vi.mocked(gameRepository.findGameSession).mockResolvedValue(activeSession);

    const res = await submit({ name: "Ann", gameId: GAME_ID });

    expect(res.status).toBe(409);
    expect(repository.addLeaderboardTime).not.toHaveBeenCalled();
  });

  test("returns 409 when the time is no longer in the top ten", async () => {
    vi.mocked(repository.isTopTenTime).mockResolvedValue(false);

    const res = await submit({ name: "Ann", gameId: GAME_ID });

    expect(res.status).toBe(409);
    expect(repository.addLeaderboardTime).not.toHaveBeenCalled();
  });
});

describe("GET /api/leaderboards/:time", () => {
  test("no longer exists now that the server times games", async () => {
    const res = await request(app).get("/api/leaderboards/5000");

    expect(res.status).toBe(404);
  });
});
