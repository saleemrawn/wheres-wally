import { describe, expect, test } from "vitest";
import { CHARACTERS, ILLUSTRATIONS } from "../prisma/seed-data";

const isUnique = (values: string[]) => new Set(values).size === values.length;

describe("seed data", () => {
  test("has at least one character and one illustration", () => {
    expect(CHARACTERS.length).toBeGreaterThan(0);
    expect(ILLUSTRATIONS.length).toBeGreaterThan(0);
  });

  test("character names and image tokens are unique", () => {
    expect(isUnique(CHARACTERS.map((c) => c.name))).toBe(true);
    expect(isUnique(CHARACTERS.map((c) => c.imageToken))).toBe(true);
  });

  test("illustration image tokens are unique", () => {
    expect(isUnique(ILLUSTRATIONS.map((i) => i.imageToken))).toBe(true);
  });

  test("every illustration has a box for every character", () => {
    const names = CHARACTERS.map((c) => c.name).sort();

    for (const illustration of ILLUSTRATIONS) {
      expect(Object.keys(illustration.coordinates).sort()).toEqual(names);
    }
  });

  test("every box is a valid non-negative integer rectangle", () => {
    for (const illustration of ILLUSTRATIONS) {
      for (const box of Object.values(illustration.coordinates)) {
        const values = [box.minX, box.minY, box.maxX, box.maxY];

        expect(values.every((v) => Number.isInteger(v) && v >= 0)).toBe(true);
        expect(box.minX).toBeLessThanOrEqual(box.maxX);
        expect(box.minY).toBeLessThanOrEqual(box.maxY);
      }
    }
  });
});
