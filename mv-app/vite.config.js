import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    target: 'esnext',
    outDir: 'dist',
  },
  optimizeDeps: {
    exclude: ['three'],
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: false,
  },
});
