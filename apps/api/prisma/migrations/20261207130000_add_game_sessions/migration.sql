-- AlterTable
ALTER TABLE "leaderboard" ADD COLUMN     "gameSessionId" TEXT;

-- CreateTable
CREATE TABLE "game_sessions" (
    "id" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "timeMs" INTEGER,

    CONSTRAINT "game_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "finds" (
    "gameSessionId" TEXT NOT NULL,
    "characterId" INTEGER NOT NULL,
    "illustrationId" INTEGER NOT NULL,

    CONSTRAINT "finds_pkey" PRIMARY KEY ("gameSessionId","characterId","illustrationId")
);

-- CreateIndex
CREATE UNIQUE INDEX "leaderboard_gameSessionId_key" ON "leaderboard"("gameSessionId");

-- AddForeignKey
ALTER TABLE "leaderboard" ADD CONSTRAINT "leaderboard_gameSessionId_fkey" FOREIGN KEY ("gameSessionId") REFERENCES "game_sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "finds" ADD CONSTRAINT "finds_gameSessionId_fkey" FOREIGN KEY ("gameSessionId") REFERENCES "game_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

