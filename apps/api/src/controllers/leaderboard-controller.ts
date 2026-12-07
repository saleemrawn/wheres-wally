import type { Request, Response } from "express";
import { body, matchedData } from "express-validator";
import * as repository from "../repositories/leaderboard-repository";
import { findGameSession } from "../repositories/game-repository";
import type { ApiResponse } from "../lib/api-types";
import type { Leaderboard } from "../../generated/prisma/client";

type LeaderboardEntry = Pick<Leaderboard, "id" | "name" | "time">;

interface AddLeaderboardTimeInput {
  name: string;
  gameId: string;
}

const leaderboardValidators = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 15 })
    .withMessage("Name must between 2 and 15 letters")
    .isAlpha(undefined, { ignore: " " })
    .withMessage("Name can only contain letters"),
  body("gameId").isUUID().withMessage("Expected a game ID"),
];

const getLeaderboard = async (
  _req: Request,
  res: Response<ApiResponse<LeaderboardEntry[]>>,
) => {
  const times = await repository.getLeaderboard();
  res.status(200).json({ success: true, data: times });
};

// The time comes from the finished game session, never from the client
const addLeaderboardTime = async (
  req: Request,
  res: Response<ApiResponse<LeaderboardEntry>>,
) => {
  const { name, gameId } = matchedData<AddLeaderboardTimeInput>(req);

  const session = await findGameSession(gameId);
  if (!session) {
    res.status(404).json({ success: false, message: "Game not found" });
    return;
  }
  if (session.timeMs === null) {
    res.status(409).json({ success: false, message: "Game is not finished" });
    return;
  }
  if (!(await repository.isTopTenTime(session.timeMs))) {
    res
      .status(409)
      .json({ success: false, message: "Time is not in the top ten" });
    return;
  }

  // A second submit for the same game hits the unique gameSessionId (409)
  const data = await repository.addLeaderboardTime({
    name,
    time: session.timeMs,
    gameSessionId: gameId,
  });
  res.status(201).json({ success: true, message: "Added successfully", data });
};

export { getLeaderboard, addLeaderboardTime, leaderboardValidators };
