import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Starting the test database and the deliberately slow password checks need more than the usual 5 seconds.
  test: { include: ['tests/**/*.test.ts'], testTimeout: 30_000 },
});
