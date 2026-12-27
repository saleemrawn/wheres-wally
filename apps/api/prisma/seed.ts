// Inserts or updates the game data in seed-data.ts. Safe to re-run: existing
// characters and illustrations keep their ids, each illustration's boxes are
// replaced, and leaderboards and game sessions are left alone.
// Run with `npm run db:seed` (or `npm run db:setup` to migrate first).
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { CHARACTERS, ILLUSTRATIONS } from "./seed-data";
import type { CharacterName, SeedIllustration } from "./seed-data";

// Not lib/prisma.ts: its env.ts also requires PORT and CORS_ORIGIN
const databaseUrl = process.env["DATABASE_URL"];
if (!databaseUrl) {
  throw new Error("Missing required environment variable: DATABASE_URL");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

// Prisma's default of 5 seconds is tight for a remote database, because the
// rows are written one at a time
const SEED_TIMEOUT_MS = 60_000;

type Transaction = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

// Rows are written one at a time so a fresh database gets ids in array order:
// that is the order characters are listed and illustrations are played.
const seedCharacters = async (
  tx: Transaction,
): Promise<Map<CharacterName, number>> => {
  const characterIds = new Map<CharacterName, number>();
  for (const { name, imageToken } of CHARACTERS) {
    const character = await tx.character.upsert({
      where: { name },
      update: { imageToken },
      create: { name, imageToken },
    });
    characterIds.set(name, character.id);
  }
  return characterIds;
};

const seedIllustration = async (
  tx: Transaction,
  { name, imageToken, coordinates }: SeedIllustration,
  characterIds: ReadonlyMap<CharacterName, number>,
): Promise<void> => {
  const existing = await tx.illustration.findFirst({ where: { imageToken } });
  const illustration = existing
    ? await tx.illustration.update({
        where: { id: existing.id },
        data: { name },
      })
    : await tx.illustration.create({ data: { name, imageToken } });

  const boxes = Object.entries(coordinates).map(([characterName, box]) => {
    const characterId = characterIds.get(characterName as CharacterName);
    if (characterId === undefined) {
      throw new Error(`Unknown character in ${name}: ${characterName}`);
    }
    return { ...box, characterId, illustrationId: illustration.id };
  });

  await tx.coordinate.deleteMany({ where: { illustrationId: illustration.id } });
  await tx.coordinate.createMany({ data: boxes });
};

const seed = async (): Promise<void> => {
  await prisma.$transaction(
    async (tx) => {
      const characterIds = await seedCharacters(tx);
      for (const illustration of ILLUSTRATIONS) {
        await seedIllustration(tx, illustration, characterIds);
      }
    },
    { timeout: SEED_TIMEOUT_MS },
  );
};

try {
  await seed();
  console.log(
    `Seeded ${CHARACTERS.length} characters and ${ILLUSTRATIONS.length} illustrations.`,
  );
} catch (error: unknown) {
  console.error("Seeding failed:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
