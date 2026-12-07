import { describe, expect, it } from "vitest";
import { getApiBaseUrl } from "./api";

describe("getApiBaseUrl", () => {
  it("returns VITE_API_URL", () => {
    expect(getApiBaseUrl({ VITE_API_URL: "http://localhost:8080/api" })).toBe(
      "http://localhost:8080/api",
    );
  });

  it.each([
    ["missing", {}],
    ["empty", { VITE_API_URL: "" }],
  ])("throws when VITE_API_URL is %s", (_, env) => {
    expect(() => getApiBaseUrl(env)).toThrow("VITE_API_URL is not set");
  });
});
