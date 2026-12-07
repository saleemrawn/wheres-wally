import { prisma } from "../lib/prisma";

interface RecordFindParams {
  gameSessionId: string;
  characterId: number;
  illustrationId: number;
}

interface FinishGameSessionParams {
  id: string;
  finishedAt: Date;
  timeMs: number;
}

const createGameSession = async () => {
  return prisma.gameSession.create({ data: {} });
};

const findGameSession = async (id: string) => {
  return prisma.gameSession.findUnique({ where: { id } });
};

const recordFind = async (find: RecordFindParams) => {
  // Finding the same character twice in a game is a no-op
  await prisma.find.createMany({ data: [find], skipDuplicates: true });
};

const countFinds = async (gameSessionId: string) => {
  return prisma.find.count({ where: { gameSessionId } });
};

// Every character must be found in every illustration (see web game.tsx)
const countRequiredFinds = async () => {
  const [characters, illustrations] = await prisma.$transaction([
    prisma.character.count(),
    prisma.illustration.count(),
  ]);
  return characters * illustrations;
};

// Only the first finish is recorded; a concurrent or repeated finish keeps it
const finishGameSession = async ({
  id,
  finishedAt,
  timeMs,
}: FinishGameSessionParams) => {
  await prisma.gameSession.updateMany({
    where: { id, finishedAt: null },
    data: { finishedAt, timeMs },
  });
  return prisma.gameSession.findUniqueOrThrow({ where: { id } });
};

export {
  createGameSession,
  findGameSession,
  recordFind,
  countFinds,
  countRequiredFinds,
  finishGameSession,
};
