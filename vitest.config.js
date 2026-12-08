import path from "path";
import vue from "@vitejs/plugin-vue2";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@": path.resolve(process.cwd(), "src")
    }
  },
  test: {
    environment: "jsdom",
    setupFiles: ["tests/setup.js"],
    coverage: {
      reporter: ["text"],
      provider: "istanbul",
      include: ["src/components/vue-drag-resize-rotate/**/*.{js,vue}"],
      thresholds: {
        statements: 90,
        branches: 80,
        functions: 90,
        lines: 90
      }
    }
  }
});
