import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 1500, target: 'es2022' },
  server: { host: true, port: 5173 },
  test: { include: ['src/**/*.test.ts'] }
} as any);
