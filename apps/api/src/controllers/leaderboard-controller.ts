import type { Request, Response } from "express";
import { body, matchedData, param } from "express-validator";
import * as repository from "../repositories/leaderboard-repository";
import type { ApiResponse } from "../lib/api-types";
import type { Leaderboard } from "../../generated/prisma/client";

// Upper bound of the Postgres INTEGER column the time is stored in.
const MAX_TIME_MS = 2_147_483_647;

interface AddLeaderboardTimeInput {
  name: string;
  time: number;
}

interface IsTopTenTimeBody {
  isTopTen: boolean;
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
  body("time")
    .trim()
    .notEmpty()
    .withMessage("Time is required")
    .isInt({ min: 1, max: MAX_TIME_MS })
    .withMessage("Time must be a positive number")
    .toInt(),
];

const isTopTenTimeValidators = [
  param("time")
    .isInt({ min: 0, max: MAX_TIME_MS })
    .withMessage("Time must be a non-negative number")
    .toInt(),
];

const getLeaderboard = async (
  _req: Request,
  res: Response<ApiResponse<Leaderboard[]>>,
) => {
  const times = await repository.getLeaderboard();
  res.status(200).json({ success: true, data: times });
};

const addLeaderboardTime = async (
  req: Request,
  res: Response<ApiResponse<Leaderboard>>,
) => {
  const { name, time } = matchedData<AddLeaderboardTimeInput>(req);
  const data = await repository.addLeaderboardTime({ name, time });

  res.status(201).json({ success: true, message: "Added successfully", data });
};

const isTopTenTime = async (
  req: Request,
  res: Response<ApiResponse<IsTopTenTimeBody>>,
) => {
  const { time } = matchedData<{ time: number }>(req);
  const row = await repository.getRowTenTime();
  const isTopTen = !row || time < row.time;

  res.status(200).json({ success: true, data: { isTopTen } });
};

export {
  getLeaderboard,
  addLeaderboardTime,
  isTopTenTime,
  isTopTenTimeValidators,
  leaderboardValidators,
};
