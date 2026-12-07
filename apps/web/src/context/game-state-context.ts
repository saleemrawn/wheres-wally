import { createContext, useContext, useEffect } from "react";

interface GameState {
  isRunning: boolean;
}

interface GameStateUpdate {
  setGameRunning: (isRunning: boolean) => void;
}

const GameStateContext = createContext<GameState | undefined>(undefined);
const GameStateUpdateContext = createContext<GameStateUpdate | undefined>(
  undefined,
);

const useGameState = (): GameState => {
  const context = useContext(GameStateContext);

  if (context === undefined) {
    throw new Error("useGameState must be used within a GameStateProvider");
  }

  return context;
};

const useGameStateUpdate = (): GameStateUpdate => {
  const context = useContext(GameStateUpdateContext);

  if (context === undefined) {
    throw new Error(
      "useGameStateUpdate must be used within a GameStateProvider",
    );
  }

  return context;
};

// Marks the game running while the caller is active and mounted. Clearing it
// on unmount covers every way out of the game (links, back button, ...).
const useGameRunning = (isActive: boolean): void => {
  const { setGameRunning } = useGameStateUpdate();

  useEffect(() => {
    if (!isActive) return;
    setGameRunning(true);
    return () => setGameRunning(false);
  }, [isActive, setGameRunning]);
};

export type { GameState, GameStateUpdate };
export {
  GameStateContext,
  GameStateUpdateContext,
  useGameState,
  useGameStateUpdate,
  useGameRunning,
};
