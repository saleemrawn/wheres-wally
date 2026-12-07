import type { CHARACTER_ASSETS } from "./character-assets";

type CharacterAssetKey = keyof typeof CHARACTER_ASSETS;

interface Character {
  id: number;
  name: string;
  // Checked against CHARACTER_ASSETS with isCharacterAssetKey before use
  imageToken: string;
}

interface ValidateParams {
  coordinates: { x: number; y: number };
  characterId: number;
  illustrationId: number;
  gameId: string;
}

export type { Character, CharacterAssetKey, ValidateParams };
