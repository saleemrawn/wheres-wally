import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    restoreMocks: true,
    // Automocked repositories still import lib/prisma.ts (which reads env.ts),
    // so give the tests their own values instead of depending on a local .env.
    // No query reaches this URL because every repository is mocked.
    env: {
      PORT: "0",
      DATABASE_URL: "postgresql://test:test@localhost:5432/test",
      CORS_ORIGIN: "http://localhost:5173",
    },
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      // Infrastructure (server bootstrap, Prisma client) and the thin Prisma
      // repositories need a real database and are not unit-tested here.
      exclude: ["src/server.ts", "src/lib/prisma.ts", "src/repositories/**"],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
