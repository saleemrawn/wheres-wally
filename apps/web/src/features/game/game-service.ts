import { api } from "../../lib/api";
import type { ApiResponse } from "../../lib/api-types";
import type { GameResult, GameSession } from "./game-types.ts";

const basePath = "/games";

const startGame = async (): Promise<GameSession> => {
  const res = await api.post<ApiResponse<GameSession>>(basePath);
  return res.data.data;
};

const finishGame = async (gameId: string): Promise<GameResult> => {
  const res = await api.post<ApiResponse<GameResult>>(
    `${basePath}/${gameId}/finish`,
  );
  return res.data.data;
};

export { startGame, finishGame };
