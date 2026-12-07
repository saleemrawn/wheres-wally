import { describe, expect, it } from "vitest";
import { isCharacterAssetKey } from "./character-utils";

describe("isCharacterAssetKey", () => {
  it("accepts a token that has a bundled image", () => {
    expect(isCharacterAssetKey("wally")).toBe(true);
  });

  it("rejects a token with no bundled image", () => {
    expect(isCharacterAssetKey("waldo")).toBe(false);
  });

  it("rejects inherited object properties", () => {
    expect(isCharacterAssetKey("toString")).toBe(false);
  });
});
