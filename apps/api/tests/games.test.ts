import { afterEach, describe, expect, test, vi } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import * as gameRepository from "../src/repositories/game-repository";
import * as leaderboardRepository from "../src/repositories/leaderboard-repository";
import { GAME_ID, activeSession, finishedSession } from "./fixtures";

vi.mock("../src/repositories/game-repository");
vi.mock("../src/repositories/leaderboard-repository");

afterEach(() => {
  vi.useRealTimers();
});

describe("POST /api/games", () => {
  test("creates a game session and returns its ID", async () => {
    vi.mocked(gameRepository.createGameSession).mockResolvedValue(
      activeSession,
    );

    const res = await request(app).post("/api/games");

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ success: true, data: { id: GAME_ID } });
  });
});

describe("POST /api/games/:id/finish", () => {
  const finish = (id = GAME_ID) => request(app).post(`/api/games/${id}/finish`);

  test("rejects an ID that is not a UUID", async () => {
    const res = await finish("123");

    expect(res.status).toBe(400);
    expect(gameRepository.findGameSession).not.toHaveBeenCalled();
  });

  test("returns 404 for an unknown game", async () => {
    vi.mocked(gameRepository.findGameSession).mockResolvedValue(null);

    const res = await finish();

    expect(res.status).toBe(404);
  });

  test("returns 409 while characters are still unfound", async () => {
    vi.mocked(gameRepository.findGameSession).mockResolvedValue(activeSession);
    vi.mocked(gameRepository.countFinds).mockResolvedValue(14);
    vi.mocked(gameRepository.countRequiredFinds).mockResolvedValue(15);

    const res = await finish();

    expect(res.status).toBe(409);
    expect(gameRepository.finishGameSession).not.toHaveBeenCalled();
  });

  test("records the server-measured time once every character is found", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-01-01T00:01:30.000Z"));
    vi.mocked(gameRepository.findGameSession).mockResolvedValue(activeSession);
    vi.mocked(gameRepository.countFinds).mockResolvedValue(15);
    vi.mocked(gameRepository.countRequiredFinds).mockResolvedValue(15);
    vi.mocked(gameRepository.finishGameSession).mockResolvedValue(
      finishedSession,
    );
    vi.mocked(leaderboardRepository.isTopTenTime).mockResolvedValue(true);

    const res = await finish();

    expect(gameRepository.finishGameSession).toHaveBeenCalledWith({
      id: GAME_ID,
      finishedAt: new Date("2026-01-01T00:01:30.000Z"),
      timeMs: 90_000,
    });
    expect(leaderboardRepository.isTopTenTime).toHaveBeenCalledWith(90_000);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: { timeMs: 90_000, isTopTen: true },
    });
  });

  test("returns the stored time when the game is already finished", async () => {
    vi.mocked(gameRepository.findGameSession).mockResolvedValue(
      finishedSession,
    );
    vi.mocked(leaderboardRepository.isTopTenTime).mockResolvedValue(false);

    const res = await finish();

    expect(gameRepository.finishGameSession).not.toHaveBeenCalled();
    expect(res.body.data).toEqual({ timeMs: 90_000, isTopTen: false });
  });
});
