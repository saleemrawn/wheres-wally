-- Hand-written: Prisma would generate DROP + ADD for "startY", losing data.
-- Rename keeps the values; "startX" was never read by the hit check.
ALTER TABLE "coordinates" RENAME COLUMN "startY" TO "minY";
ALTER TABLE "coordinates" DROP COLUMN "startX";
