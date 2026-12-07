import { rateLimit } from "express-rate-limit";
import type { ApiResponse } from "../lib/api-types";

const ONE_MINUTE_MS = 60_000;
const GUESS_LIMIT_PER_MINUTE = 60;
const GAME_START_LIMIT_PER_MINUTE = 10;
const LEADERBOARD_SUBMIT_LIMIT_PER_MINUTE = 5;

const TOO_MANY_REQUESTS: ApiResponse<never> = {
  success: false,
  message: "Too many requests, please try again later",
};

const createRateLimiter = (limit: number) =>
  rateLimit({
    windowMs: ONE_MINUTE_MS,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: TOO_MANY_REQUESTS,
  });

const guessLimiter = createRateLimiter(GUESS_LIMIT_PER_MINUTE);
const gameStartLimiter = createRateLimiter(GAME_START_LIMIT_PER_MINUTE);
const leaderboardSubmitLimiter = createRateLimiter(
  LEADERBOARD_SUBMIT_LIMIT_PER_MINUTE,
);

export {
  guessLimiter,
  gameStartLimiter,
  leaderboardSubmitLimiter,
  LEADERBOARD_SUBMIT_LIMIT_PER_MINUTE,
};
