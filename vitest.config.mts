import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const src = (p: string) => fileURLToPath(new URL(`./src/${p}`, import.meta.url));

export default defineConfig({
  // Same aliases as tsconfig.json: @/contracts and @/sims point into src/, everything else under @/ is the repo root.
  resolve: {
    alias: [
      { find: /^@\/contracts(.*)$/, replacement: src('contracts') + '$1' },
      { find: /^@\/sims(.*)$/, replacement: src('sims') + '$1' },
      { find: /^@\/(.*)$/, replacement: fileURLToPath(new URL('./', import.meta.url)) + '$1' },
    ],
  },
  test: { environment: 'jsdom', include: ['src/**/*.test.{ts,tsx}', 'app/**/*.test.ts'] },
});
