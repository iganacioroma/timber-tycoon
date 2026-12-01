// Junta el build (dist/) en UN solo archivo HTML: dist-single/index.html
// Útil para compartir el juego como un único archivo o subirlo a lugares
// que no aceptan carpetas.  Uso: npm run build:single
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

let html = readFileSync('dist/index.html', 'utf8');
html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/g, (_, f) =>
  `<style>${readFileSync(join('dist', f), 'utf8')}</style>`);
html = html.replace(/<script type="module"[^>]*src="\.\/(assets\/[^"]+\.js)"[^>]*><\/script>/g, (_, f) =>
  `<script type="module">${readFileSync(join('dist', f), 'utf8').replace(/<\/script/g, '<\\/script')}</script>`);
mkdirSync('dist-single', { recursive: true });
writeFileSync('dist-single/index.html', html);
console.log('dist-single/index.html', (html.length / 1024).toFixed(0), 'KB');
