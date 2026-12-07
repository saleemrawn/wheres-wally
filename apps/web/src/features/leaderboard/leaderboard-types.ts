interface LeaderboardEntry {
  id: number;
  name: string;
  time: number;
}

interface AddLeaderboardTimeParams {
  name: string;
  gameId: string;
}

export type { LeaderboardEntry, AddLeaderboardTimeParams };
