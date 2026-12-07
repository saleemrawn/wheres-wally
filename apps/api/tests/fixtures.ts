import type { GameSession } from "../generated/prisma/client";

const GAME_ID = "3f1c2a8e-6b7d-4e2f-9a1b-0c5d8e7f6a21";

const activeSession: GameSession = {
  id: GAME_ID,
  startedAt: new Date("2026-01-01T00:00:00.000Z"),
  finishedAt: null,
  timeMs: null,
};

const finishedSession: GameSession = {
  ...activeSession,
  finishedAt: new Date("2026-01-01T00:01:30.000Z"),
  timeMs: 90_000,
};

export { GAME_ID, activeSession, finishedSession };
