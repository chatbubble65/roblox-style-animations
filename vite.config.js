import { defineConfig } from 'vite';

// base './' makes the build work from any folder, including an artifact link.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1000,
    rollupOptions: { input: { main: 'index.html', short: 'short.html', story: 'story.html', 'mj-life': 'mj-life.html' } },
  },
  server: { host: true, port: 5173 },
});
