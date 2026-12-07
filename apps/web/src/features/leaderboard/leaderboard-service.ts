import { api } from "../../lib/api";
import type {
  AddLeaderboardTimeParams,
  LeaderboardEntry,
} from "./leaderboard-types.ts";
import type { ApiResponse } from "../../lib/api-types";

const basePath = "/leaderboards";

const getLeaderboard = async (): Promise<LeaderboardEntry[]> => {
  const res = await api.get<ApiResponse<LeaderboardEntry[]>>(basePath);
  return res.data.data;
};

// The server reads the time from the finished game, so only its ID is sent
const addLeaderboardTime = async ({
  name,
  gameId,
}: AddLeaderboardTimeParams): Promise<LeaderboardEntry> => {
  const res = await api.post<ApiResponse<LeaderboardEntry>>(basePath, {
    name,
    gameId,
  });
  return res.data.data;
};

export { getLeaderboard, addLeaderboardTime };
