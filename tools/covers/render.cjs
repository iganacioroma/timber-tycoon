// Renderiza las portadas: node tools/covers/render.cjs <outDir> [variantes] (necesita `npx vite` en :5173)
const { chromium } = require('playwright');
const path = require('path');
const out = process.argv[2];
const vs = (process.argv[3] || 'a,b,c').split(',');
const sizes = [[1920, 1080], [800, 1200], [800, 800]];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const v of vs) for (const [w, h] of sizes) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.log('ERR', v, e.message));
    await p.goto(`http://localhost:5173/tools/covers/cover.html?v=${v}&w=${w}&h=${h}`);
    await p.waitForFunction(() => window.__ready, null, { timeout: 120000 });
    await p.screenshot({ path: path.join(out, `raw-${v}-${w}x${h}.png`), clip: { x: 0, y: 0, width: w, height: h } });
    await p.close();
    console.log('ok', v, w, h);
  }
  await b.close();
})();
