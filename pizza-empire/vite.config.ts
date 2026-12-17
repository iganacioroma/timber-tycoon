import { defineConfig } from 'vite';

// Pizza Empire se construye aparte del juego de la madera (npm run build:pizza).
export default defineConfig({
  base: './',
  build: { outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 1200, assetsInlineLimit: 1000000, target: 'es2022' },
});
