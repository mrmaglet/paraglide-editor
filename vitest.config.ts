import { defineConfig } from "vitest/config";

// Separate from vite.config.ts, whose root is the web UI in src/web.
export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    // The integration tests load inlang projects, which takes several seconds each.
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
