import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    // Date tests use local time; pin a zone with daylight saving so CI (UTC) checks the same edge cases.
    env: { TZ: "Europe/Warsaw" },
  },
});
