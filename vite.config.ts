import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/Mini-Game/",
  plugins: [react()],
  test: {
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: [
        "src/appRouting.ts",
        "src/arcadeSystemState.ts",
        "src/games/tetris/tetrisLogic.ts",
        "src/games/clickMonster/clickMonsterLogic.ts",
      ],
      thresholds: {
        lines: 90,
        functions: 90,
        branches: 80,
        statements: 90,
      },
    },
  },
});
