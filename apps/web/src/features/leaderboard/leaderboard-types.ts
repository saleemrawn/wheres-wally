interface LeaderboardEntry {
  id: number;
  name: string;
  time: number;
}

interface AddLeaderboardTimeParams {
  name: string;
  gameId: string;
}

interface ValidationError {
  type: string;
  value: string;
  msg: string;
  path: string;
  location: string;
}

interface ApiErrorResponse {
  success: boolean;
  message: string;
  errors: ValidationError[];
}

export type {
  LeaderboardEntry,
  AddLeaderboardTimeParams,
  ApiErrorResponse,
  ValidationError,
};
