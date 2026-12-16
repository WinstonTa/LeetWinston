import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Playwright owns e2e/.
  test: { include: ['tests/**/*.test.{ts,tsx}'] },
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
});
