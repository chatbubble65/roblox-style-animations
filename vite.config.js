import { defineConfig } from 'vite';

// base './' makes the build work from any folder, including an artifact link.
export default defineConfig({
  base: './',
  build: { outDir: 'dist', chunkSizeWarningLimit: 1000 },
  server: { host: true, port: 5173 },
});
