import type { Request, Response } from "express";
import { matchedData, param } from "express-validator";
import * as repository from "../repositories/game-repository";
import { isTopTenTime } from "../repositories/leaderboard-repository";
import type { ApiResponse } from "../lib/api-types";

interface GameResult {
  timeMs: number;
  isTopTen: boolean;
}

const finishGameValidators = [
  param("id").isUUID().withMessage("Expected a game ID"),
];

const startGame = async (
  _req: Request,
  res: Response<ApiResponse<{ id: string }>>,
) => {
  const session = await repository.createGameSession();
  res.status(201).json({ success: true, data: { id: session.id } });
};

// Times the game on the server so the leaderboard can't be fed a fake time
const getFinishedTimeMs = async (id: string, startedAt: Date) => {
  const [finds, required] = await Promise.all([
    repository.countFinds(id),
    repository.countRequiredFinds(),
  ]);
  if (finds < required) return null;

  const finishedAt = new Date();
  const session = await repository.finishGameSession({
    id,
    finishedAt,
    timeMs: finishedAt.getTime() - startedAt.getTime(),
  });
  return session.timeMs;
};

const finishGame = async (
  req: Request,
  res: Response<ApiResponse<GameResult>>,
) => {
  const { id } = matchedData<{ id: string }>(req);
  const session = await repository.findGameSession(id);
  if (!session) {
    res.status(404).json({ success: false, message: "Game not found" });
    return;
  }

  const timeMs =
    session.timeMs ?? (await getFinishedTimeMs(id, session.startedAt));
  if (timeMs === null) {
    res.status(409).json({ success: false, message: "Game is not complete" });
    return;
  }

  const isTopTen = await isTopTenTime(timeMs);
  res.status(200).json({ success: true, data: { timeMs, isTopTen } });
};

export { startGame, finishGame, finishGameValidators };
