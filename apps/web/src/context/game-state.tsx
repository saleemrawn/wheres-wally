import { useState, type ReactNode } from "react";
import { GameStateContext, GameStateUpdateContext } from "./game-state-context";

interface GameStateProviderProps {
  children: ReactNode;
}

const GameStateProvider = ({ children }: GameStateProviderProps) => {
  const [isRunning, setIsRunning] = useState(false);

  return (
    <GameStateContext value={{ isRunning }}>
      <GameStateUpdateContext value={{ setGameRunning: setIsRunning }}>
        {children}
      </GameStateUpdateContext>
    </GameStateContext>
  );
};

export { GameStateProvider };
