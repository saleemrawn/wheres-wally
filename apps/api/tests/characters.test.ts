import { describe, expect, test, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import * as characterRepository from "../src/repositories/character-repository";
import * as coordinateRepository from "../src/repositories/coordinate-repository";

vi.mock("../src/repositories/character-repository");
vi.mock("../src/repositories/coordinate-repository");

const matchingCoordinate = {
  id: 1,
  startX: 0,
  startY: 10,
  minX: 10,
  maxX: 50,
  maxY: 60,
  characterId: 2,
  illustrationId: 3,
};

const validGuess = {
  coordinates: { x: 20, y: 30 },
  characterId: 2,
  illustrationId: 3,
};

beforeEach(() => {
  vi.mocked(coordinateRepository.getMatchingCoordinates).mockResolvedValue([]);
});

describe("GET /api/characters", () => {
  test("returns every character in the envelope", async () => {
    const characters = [{ id: 1, name: "Wally", imageToken: "wally" }];
    vi.mocked(characterRepository.getCharacters).mockResolvedValue(characters);

    const res = await request(app).get("/api/characters");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: characters });
  });
});

describe("POST /api/characters/validate", () => {
  test("rejects coordinates without x or y instead of matching everything", async () => {
    const res = await request(app)
      .post("/api/characters/validate")
      .send({ ...validGuess, coordinates: {} });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(coordinateRepository.getMatchingCoordinates).not.toHaveBeenCalled();
  });

  test("rejects non-integer coordinates", async () => {
    const res = await request(app)
      .post("/api/characters/validate")
      .send({ ...validGuess, coordinates: { x: "abc", y: 1.5 } });

    expect(res.status).toBe(400);
    const fields = res.body.errors.map((e: { path: string }) => e.path);
    expect(fields).toEqual(
      expect.arrayContaining(["coordinates.x", "coordinates.y"]),
    );
  });

  test("rejects a missing character ID", async () => {
    const { characterId: _omit, ...guess } = validGuess;

    const res = await request(app).post("/api/characters/validate").send(guess);

    expect(res.status).toBe(400);
  });

  test("passes numeric strings to the repository as integers", async () => {
    await request(app).post("/api/characters/validate").send({
      coordinates: { x: "20", y: "30" },
      characterId: "2",
      illustrationId: "3",
    });

    expect(coordinateRepository.getMatchingCoordinates).toHaveBeenCalledWith({
      x: 20,
      y: 30,
      characterId: 2,
      illustrationId: 3,
    });
  });

  test("returns 200 with success false for a wrong guess", async () => {
    const res = await request(app)
      .post("/api/characters/validate")
      .send(validGuess);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: false, message: "Wrong, try again!" });
  });

  test("returns only the character ID for a correct guess", async () => {
    vi.mocked(coordinateRepository.getMatchingCoordinates).mockResolvedValue([
      matchingCoordinate,
    ]);

    const res = await request(app)
      .post("/api/characters/validate")
      .send(validGuess);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      message: "Correct!",
      data: { characterId: 2 },
    });
  });
});
