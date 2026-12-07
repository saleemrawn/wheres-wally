import { describe, expect, it } from "vitest";
import { formatTime, getOrdinalSuffix, padZero } from "./number";

describe("getOrdinalSuffix", () => {
  it.each([
    [1, "1st"],
    [2, "2nd"],
    [3, "3rd"],
    [4, "4th"],
    [10, "10th"],
    [21, "21st"],
    [22, "22nd"],
    [23, "23rd"],
    [101, "101st"],
  ])("formats %i as %s", (input, expected) => {
    expect(getOrdinalSuffix(input)).toBe(expected);
  });

  it.each([
    [11, "11th"],
    [12, "12th"],
    [13, "13th"],
    [111, "111th"],
    [112, "112th"],
    [113, "113th"],
  ])("uses th for the teens: %i as %s", (input, expected) => {
    expect(getOrdinalSuffix(input)).toBe(expected);
  });
});

describe("padZero", () => {
  it("pads single digits to two characters", () => {
    expect(padZero(0)).toBe("00");
    expect(padZero(7)).toBe("07");
  });

  it("leaves numbers with two or more digits unchanged", () => {
    expect(padZero(12)).toBe("12");
    expect(padZero(100)).toBe("100");
  });
});

describe("formatTime", () => {
  it("formats zero as 00:00:00", () => {
    expect(formatTime(0)).toBe("00:00:00");
  });

  it("formats hours, minutes and seconds", () => {
    expect(formatTime((1 * 3600 + 2 * 60 + 3) * 1000)).toBe("01:02:03");
  });

  it("drops the milliseconds instead of rounding up", () => {
    expect(formatTime(59_999)).toBe("00:00:59");
  });
});
