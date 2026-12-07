import { prisma } from "../lib/prisma";

const LEADERBOARD_SIZE = 10;

// gameSessionId is internal and is never sent to clients
const PUBLIC_FIELDS = { id: true, name: true, time: true } as const;

interface AddLeaderboardTimeParams {
  name: string;
  time: number;
  gameSessionId: string;
}

const getLeaderboard = async () => {
  return prisma.leaderboard.findMany({
    select: PUBLIC_FIELDS,
    take: LEADERBOARD_SIZE,
    orderBy: { time: "asc" },
  });
};

// A time makes the board when fewer than LEADERBOARD_SIZE times are as fast
const isTopTenTime = async (time: number) => {
  const asFastOrFaster = await prisma.leaderboard.count({
    where: { time: { lte: time } },
  });
  return asFastOrFaster < LEADERBOARD_SIZE;
};

const addLeaderboardTime = async (entry: AddLeaderboardTimeParams) => {
  return prisma.leaderboard.create({ data: entry, select: PUBLIC_FIELDS });
};

export { getLeaderboard, isTopTenTime, addLeaderboardTime };
