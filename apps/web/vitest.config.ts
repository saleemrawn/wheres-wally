import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    restoreMocks: true,
    // Vitest blanks out CSS by default; viewer.test.tsx reads the real rules
    css: { include: [/viewer\.css\?raw/] },
    // lib/api.ts requires it at import; no request reaches this URL in tests
    env: { VITE_API_URL: "http://localhost:8080/api" },
  },
});
