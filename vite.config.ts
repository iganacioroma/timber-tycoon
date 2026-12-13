import { defineConfig } from 'vite';

const SDK_TAG = '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>';

// base './' = rutas relativas. Así el build funciona igual en GitHub Pages,
// en CrazyGames (que sirve el juego desde una subcarpeta) o abriendo dist/ local.
export default defineConfig(({ mode }) => ({
  base: './',
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 2000,
  },
  plugins: [
    {
      // Sólo en la versión CrazyGames: el <script> del SDK va en index.html, como piden sus docs.
      // Así baja en paralelo con el juego y el portal lo detecta. La versión web no lo lleva.
      // Va al final del <body> (no en el <head>) para que la pantalla de carga se pinte sin esperarlo;
      // igual corre antes que el juego, porque el juego es un módulo (se ejecuta al final).
      name: 'crazygames-sdk-tag',
      transformIndexHtml(html) {
        return mode === 'crazygames' ? html.replace('</body>', `  ${SDK_TAG}\n  </body>`) : html;
      },
    },
  ],
}));
