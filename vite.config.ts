import { defineConfig } from 'vite';

// base './' = rutas relativas. Así el build funciona igual en GitHub Pages,
// en CrazyGames (que sirve el juego desde una subcarpeta) o abriendo dist/ local.
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 2000,
  },
});
