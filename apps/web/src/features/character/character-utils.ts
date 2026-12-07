import { CHARACTER_ASSETS } from "./character-assets";
import type { CharacterAssetKey } from "./character-types";

// The token comes from the database, so check it has a bundled image.
const isCharacterAssetKey = (token: string): token is CharacterAssetKey => {
  return Object.hasOwn(CHARACTER_ASSETS, token);
};

export { isCharacterAssetKey };
