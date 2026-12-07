import { describe, expect, it } from "vitest";
import { render, renderHook, screen } from "@testing-library/react";
import { GameStateProvider } from "./game-state";
import { useGameRunning, useGameState } from "./game-state-context";

const RunningStatus = () => {
  const { isRunning } = useGameState();
  return <p>{isRunning ? "running" : "idle"}</p>;
};

const ActiveGame = ({ isActive }: { isActive: boolean }) => {
  useGameRunning(isActive);
  return null;
};

const renderGame = (isActive: boolean, isMounted = true) => (
  <GameStateProvider>
    <RunningStatus />
    {isMounted && <ActiveGame isActive={isActive} />}
  </GameStateProvider>
);

describe("useGameState", () => {
  it("throws outside a GameStateProvider", () => {
    expect(() => renderHook(() => useGameState())).toThrow(
      "useGameState must be used within a GameStateProvider",
    );
  });
});

describe("useGameRunning", () => {
  it("marks the game running while active", () => {
    render(renderGame(true));

    expect(screen.queryByText("running")).not.toBeNull();
  });

  it("leaves the game idle while inactive", () => {
    render(renderGame(false));

    expect(screen.queryByText("idle")).not.toBeNull();
  });

  it("marks the game idle again when the game unmounts", () => {
    const { rerender } = render(renderGame(true));

    rerender(renderGame(true, false));

    expect(screen.queryByText("idle")).not.toBeNull();
  });
});
