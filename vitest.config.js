import path from "path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(process.cwd(), "src")
    }
  },
  test: {
    environment: "jsdom",
    coverage: {
      reporter: ["text"],
      provider: "istanbul",
      include: ["src/components/vue-drag-resize-rotate/utils/**/*.js"]
    }
  }
});
