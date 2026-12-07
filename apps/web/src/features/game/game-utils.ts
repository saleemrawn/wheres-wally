type RoundOutcome = "in-progress" | "round-complete" | "game-complete";

interface RoundProgress {
  completedIds: ReadonlySet<number>;
  foundId: number;
  totalCharacters: number;
  currentRound: number;
  totalRounds: number;
}

// What a correct guess means for the game: a round ends once every
// character has been found in its illustration.
const getRoundOutcome = ({
  completedIds,
  foundId,
  totalCharacters,
  currentRound,
  totalRounds,
}: RoundProgress): RoundOutcome => {
  const foundCount = new Set([...completedIds, foundId]).size;
  if (foundCount < totalCharacters) return "in-progress";
  return currentRound >= totalRounds ? "game-complete" : "round-complete";
};

export type { RoundOutcome };
export { getRoundOutcome };
