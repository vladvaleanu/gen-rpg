import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["{packages,apps,tools}/*/src/**/*.test.ts"],
    passWithNoTests: true,
    coverage: {
      provider: "v8",
      include: ["{packages,apps,tools}/*/src/**/*.ts"],
      // Entry points are I/O glue; index files only re-export.
      exclude: ["**/*.test.ts", "**/main.ts", "**/index.ts"],
      reporter: ["text-summary", "text"],
      thresholds: {
        // The game rules (docs/DESIGN.md, "Teste"): near-complete coverage, enforced in CI.
        "packages/{runes,engine,props,interpreter}/src/**": {
          statements: 98,
          branches: 92,
          functions: 98,
          lines: 98,
        },
      },
    },
  },
});
