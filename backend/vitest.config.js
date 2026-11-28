// Import defineConfig from Vitest and loadEnv from Vite (installed automatically with Vitest)
import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";

export default defineConfig(({ mode }) => ({
  test: {
    // Load all variables from .env (including DATABASE_URL) into process.env during tests
    // The empty string "" tells Vite to load variables even without a VITE_ prefix
    env: loadEnv(mode, process.cwd(), ""),
  },
}));