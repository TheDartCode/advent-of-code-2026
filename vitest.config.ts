import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    // Some AoC solutions are slow; don't fail a correct-but-slow answer.
    testTimeout: 60_000,
  },
});
