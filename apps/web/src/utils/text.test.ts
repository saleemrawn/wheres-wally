import { describe, expect, it } from "vitest";
import { formatList } from "./text";

describe("formatList", () => {
  it("returns a single item unchanged", () => {
    expect(formatList(["Wally"])).toBe("Wally");
  });

  it("joins two items with and", () => {
    expect(formatList(["Wally", "Wenda"])).toBe("Wally and Wenda");
  });

  it("separates longer lists with commas before the final and", () => {
    expect(formatList(["Wally", "Wenda", "Odlaw"])).toBe(
      "Wally, Wenda, and Odlaw",
    );
  });

  it("returns an empty string for no items", () => {
    expect(formatList([])).toBe("");
  });
});
