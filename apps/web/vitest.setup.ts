import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Testing Library only cleans up automatically when Vitest globals are on
afterEach(() => {
  cleanup();
});
