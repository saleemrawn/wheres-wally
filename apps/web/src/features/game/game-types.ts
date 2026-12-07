interface GameSession {
  id: string;
}

interface GameResult {
  timeMs: number;
  isTopTen: boolean;
}

export type { GameSession, GameResult };
