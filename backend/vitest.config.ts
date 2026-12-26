import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["./tests/setup.ts"],
    // First run downloads a MongoDB binary for the in-memory test database
    hookTimeout: 120_000,
    testTimeout: 20_000,
    // Test files share one in-memory database, so run them one at a time
    fileParallelism: false,
  },
});
