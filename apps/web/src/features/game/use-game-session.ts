import { useState } from "react";
import toast from "react-hot-toast";
import * as service from "./game-service.ts";
import type { GameResult } from "./game-types.ts";
import { type TError, ApiError, getError } from "../../utils/error.ts";

// The server times each game: it starts a session here and measures the time
// on finish, so the leaderboard never trusts a time sent by the browser.
const useGameSession = () => {
  const [gameId, setGameId] = useState<string | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [error, setError] = useState<TError | null>(null);

  const handleError = (e: unknown, fallbackMessage: string) => {
    const err = getError(e);
    toast.error(err instanceof ApiError ? err.message : fallbackMessage);
    setError(err);
  };

  const startGame = async () => {
    setGameId(null);
    setResult(null);
    setError(null);
    try {
      const session = await service.startGame();
      setGameId(session.id);
    } catch (e) {
      handleError(e, "Error: cannot start a new game.");
    }
  };

  const finishGame = async () => {
    if (gameId === null) return;
    try {
      setResult(await service.finishGame(gameId));
    } catch (e) {
      handleError(e, "Error: cannot record your finish time.");
    }
  };

  return { gameId, result, error, startGame, finishGame };
};

export { useGameSession };
