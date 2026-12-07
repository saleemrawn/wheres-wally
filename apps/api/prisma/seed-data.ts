// Game data inserted by `prisma db seed` (see seed.ts).
//
// Image tokens must match a key in CHARACTER_ASSETS
// (apps/web/src/features/character/character-assets.ts) or VIEWER_ASSETS
// (apps/web/src/features/viewer/viewer-assets.ts): the images are bundled
// with the web app, not served by the API.
//
// Each illustration is one round, played in array order, and a round ends when
// every character has been found. So every illustration needs a box for every
// character. Boxes are inclusive and in the illustration's unzoomed pixel space.

interface SeedCharacter {
  readonly name: string;
  readonly imageToken: string;
}

const CHARACTERS = [
  { name: "Wally", imageToken: "wally" },
  { name: "Wenda", imageToken: "wenda" },
  { name: "Woof", imageToken: "woof" },
  { name: "Wizard", imageToken: "wizard" },
  { name: "Odlaw", imageToken: "odlaw" },
] as const satisfies readonly SeedCharacter[];

type CharacterName = (typeof CHARACTERS)[number]["name"];

interface BoundingBox {
  readonly minX: number;
  readonly minY: number;
  readonly maxX: number;
  readonly maxY: number;
}

interface SeedIllustration {
  readonly name: string;
  readonly imageToken: string;
  readonly coordinates: Readonly<Record<CharacterName, BoundingBox>>;
}

const ILLUSTRATIONS: readonly SeedIllustration[] = [
  {
    name: "Toys Toys Toys",
    imageToken: "toysToysToys",
    coordinates: {
      Wally: { minX: 420, minY: 1114, maxX: 450, maxY: 1160 },
      Wenda: { minX: 810, minY: 1295, maxX: 835, maxY: 1360 },
      Woof: { minX: 2055, minY: 1430, maxX: 2095, maxY: 1465 },
      Wizard: { minX: 2015, minY: 150, maxX: 2045, maxY: 190 },
      Odlaw: { minX: 2435, minY: 560, maxX: 2465, maxY: 645 },
    },
  },
  {
    name: "Unfriendly Giants",
    imageToken: "unfriendlyGiants",
    coordinates: {
      Wally: { minX: 440, minY: 1025, maxX: 475, maxY: 1095 },
      Wenda: { minX: 1750, minY: 1245, maxX: 1780, maxY: 1305 },
      Woof: { minX: 35, minY: 1165, maxX: 80, maxY: 1190 },
      Wizard: { minX: 2440, minY: 1205, maxX: 2470, maxY: 1250 },
      Odlaw: { minX: 1480, minY: 1420, maxX: 1515, maxY: 1475 },
    },
  },
  {
    name: "Gobbling Gluttons",
    imageToken: "gobblingGluttons",
    coordinates: {
      Wally: { minX: 1445, minY: 535, maxX: 1480, maxY: 625 },
      Wenda: { minX: 980, minY: 498, maxX: 1015, maxY: 575 },
      Woof: { minX: 1720, minY: 975, maxX: 1770, maxY: 1005 },
      Wizard: { minX: 2140, minY: 1320, maxX: 2230, maxY: 1460 },
      Odlaw: { minX: 1010, minY: 940, maxX: 1050, maxY: 1010 },
    },
  },
];

export { CHARACTERS, ILLUSTRATIONS };
export type { CharacterName, BoundingBox, SeedIllustration };
