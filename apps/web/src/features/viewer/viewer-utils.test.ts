import { describe, expect, it } from "vitest";
import { getMarkerPosition, toImageCoordinates } from "./viewer-utils";

const NATURAL = { width: 1000, height: 800 };

describe("toImageCoordinates", () => {
  it("returns the click position when the image is shown at natural size", () => {
    const rect = { left: 0, top: 0, width: 1000, height: 800 };

    expect(toImageCoordinates({ x: 250, y: 100 }, rect, NATURAL)).toEqual({
      x: 250,
      y: 100,
    });
  });

  it("subtracts the image's offset when it is panned", () => {
    const rect = { left: -300, top: -50, width: 1000, height: 800 };

    expect(toImageCoordinates({ x: 100, y: 100 }, rect, NATURAL)).toEqual({
      x: 400,
      y: 150,
    });
  });

  it("divides out the zoom when the image is shown larger", () => {
    const rect = { left: 0, top: 0, width: 2000, height: 1600 };

    expect(toImageCoordinates({ x: 500, y: 400 }, rect, NATURAL)).toEqual({
      x: 250,
      y: 200,
    });
  });

  it("scales up when the image is shown smaller than natural size", () => {
    const rect = { left: 10, top: 20, width: 500, height: 400 };

    expect(toImageCoordinates({ x: 110, y: 70 }, rect, NATURAL)).toEqual({
      x: 200,
      y: 100,
    });
  });

  it("rounds to the nearest pixel", () => {
    const rect = { left: 0, top: 0, width: 300, height: 240 };

    // 100 * 1000 / 300 = 333.33..., 50 * 800 / 240 = 166.66...
    expect(toImageCoordinates({ x: 100, y: 50 }, rect, NATURAL)).toEqual({
      x: 333,
      y: 167,
    });
  });

  it("accepts clicks on the image's edges", () => {
    const rect = { left: 0, top: 0, width: 1000, height: 800 };

    expect(toImageCoordinates({ x: 0, y: 0 }, rect, NATURAL)).toEqual({
      x: 0,
      y: 0,
    });
    expect(toImageCoordinates({ x: 1000, y: 800 }, rect, NATURAL)).toEqual({
      x: 1000,
      y: 800,
    });
  });

  it.each([
    ["left of", { x: -1, y: 100 }],
    ["right of", { x: 1001, y: 100 }],
    ["above", { x: 100, y: -1 }],
    ["below", { x: 100, y: 801 }],
  ])("returns null for a click %s the image", (_, point) => {
    const rect = { left: 0, top: 0, width: 1000, height: 800 };

    expect(toImageCoordinates(point, rect, NATURAL)).toBeNull();
  });

  it("returns null while the image has no size", () => {
    const rect = { left: 0, top: 0, width: 0, height: 0 };

    expect(toImageCoordinates({ x: 0, y: 0 }, rect, NATURAL)).toBeNull();
  });
});

describe("getMarkerPosition", () => {
  it("converts illustration pixels to percentages of the image", () => {
    expect(getMarkerPosition({ x: 250, y: 200 }, NATURAL)).toEqual({
      left: "25%",
      top: "25%",
    });
  });
});
