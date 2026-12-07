import { body, matchedData } from "express-validator";
import { getMatchingCoordinates } from "../repositories/coordinate-repository";
import * as repository from "../repositories/character-repository";
import type { Request, Response } from "express";
import type { ApiResponse } from "../lib/api-types";
import type { Character, Coordinate } from "../../generated/prisma/client";

interface ValidateCharacterInput {
  coordinates: { x: number; y: number };
  characterId: number;
  illustrationId: number;
}

const validateCharacterValidators = [
  body("coordinates")
    .notEmpty()
    .withMessage("Coordinates required")
    .isObject()
    .withMessage("Expected object for coordinates"),
  body("coordinates.x")
    .isInt({ min: 0 })
    .withMessage("Expected non-negative integer for x")
    .toInt(),
  body("coordinates.y")
    .isInt({ min: 0 })
    .withMessage("Expected non-negative integer for y")
    .toInt(),
  body("characterId")
    .notEmpty()
    .withMessage("Character ID required")
    .isInt({ min: 1 })
    .withMessage("Expected integer for character ID")
    .toInt(),
  body("illustrationId")
    .notEmpty()
    .withMessage("Illustration ID required")
    .isInt({ min: 1 })
    .withMessage("Expected integer for illustration ID")
    .toInt(),
];

const getCharacters = async (
  _req: Request,
  res: Response<ApiResponse<Character[]>>,
) => {
  const characters = await repository.getCharacters();
  res.status(200).json({ success: true, data: characters });
};

const validateCharacter = async (
  req: Request,
  res: Response<ApiResponse<Pick<Coordinate, "characterId">>>,
) => {
  const { coordinates, characterId, illustrationId } =
    matchedData<ValidateCharacterInput>(req);

  const [match] = await getMatchingCoordinates({
    x: coordinates.x,
    y: coordinates.y,
    characterId,
    illustrationId,
  });

  if (!match) {
    res.status(200).json({ success: false, message: "Wrong, try again!" });
    return;
  }

  res.status(200).json({
    success: true,
    message: "Correct!",
    data: { characterId: match.characterId },
  });
};

export { getCharacters, validateCharacter, validateCharacterValidators };
