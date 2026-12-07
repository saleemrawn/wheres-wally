import { describe, expect, it } from "vitest";
import { getRoundOutcome } from "./game-utils";

const round = {
  totalCharacters: 3,
  currentRound: 1,
  totalRounds: 2,
};

describe("getRoundOutcome", () => {
  it("is in progress while characters remain to be found", () => {
    const outcome = getRoundOutcome({
      ...round,
      completedIds: new Set([1]),
      foundId: 2,
    });

    expect(outcome).toBe("in-progress");
  });

  it("completes the round when the last character is found", () => {
    const outcome = getRoundOutcome({
      ...round,
      completedIds: new Set([1, 2]),
      foundId: 3,
    });

    expect(outcome).toBe("round-complete");
  });

  it("completes the game when the last character is found in the last round", () => {
    const outcome = getRoundOutcome({
      ...round,
      currentRound: 2,
      completedIds: new Set([1, 2]),
      foundId: 3,
    });

    expect(outcome).toBe("game-complete");
  });

  it("does not count a character found twice", () => {
    const outcome = getRoundOutcome({
      ...round,
      completedIds: new Set([1, 2]),
      foundId: 2,
    });

    expect(outcome).toBe("in-progress");
  });
});
