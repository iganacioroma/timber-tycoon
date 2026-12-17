// Prueba de interfaz en tiempo real (celular): diario, joystick, botones, mercado, recarga.
const { chromium } = require('playwright');
const out = (m) => console.log(m);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:4180/'); await p.waitForFunction(() => window.__pe);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__pe);
  const st = () => p.evaluate(() => { const g = window.__pe.game; return { x: +g.player.pos.x.toFixed(2), z: +g.player.pos.z.toFixed(2), paused: g.paused, money: Math.round(window.__pe.Save.data.money), carry: g.player.carry }; });
  await p.waitForTimeout(800);
  out('al abrir: ' + JSON.stringify(await st()));
  await p.screenshot({ path: '/tmp/ui/1-diario.png' });
  // tocar para cerrar el diario
  await p.mouse.click(195, 500); await p.waitForTimeout(600);
  out('tras tocar diario: ' + JSON.stringify(await st()));
  // arrastrar (joystick) hacia abajo-derecha 1,2 s
  const drag = async (dx, dy, ms) => { await p.mouse.move(195, 600); await p.mouse.down(); await p.mouse.move(195 + dx, 600 + dy, { steps: 5 }); await p.waitForTimeout(ms); await p.mouse.up(); };
  const a = await st(); await drag(0, -60, 1200); const c = await st();
  out(`joystick arriba: (${a.x},${a.z}) -> (${c.x},${c.z})`);
  await drag(60, 0, 800); out('joystick derecha: ' + JSON.stringify(await st()));
  await p.screenshot({ path: '/tmp/ui/2-mov.png' });
  // botones
  const muteTxt = () => p.$eval('#mute', (e) => e.textContent);
  const m0 = await muteTxt(); await p.click('#mute'); const m1 = await muteTxt(); await p.click('#mute');
  out(`sonido: ${m0} -> ${m1} -> ${await muteTxt()}`);
  await p.click('#gear'); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/ui/3-ajustes.png' });
  out('ajustes abiertos, pausado=' + (await st()).paused);
  await p.click('#close'); await p.waitForTimeout(300); out('ajustes cerrados, pausado=' + (await st()).paused);
  out('botón mercado visible al inicio: ' + (await p.$eval('#shopBtn', (e) => getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).opacity !== '0')));
  // juego de 25 s real tocando lo justo: ir a la mesada/horno
  const t0 = await st();
  await p.waitForTimeout(25000);
  out('25 s quieto: ' + JSON.stringify(await st()) + ' (antes ' + t0.money + ')');
  await p.screenshot({ path: '/tmp/ui/4-quieto.png' });
  // recarga: ¿se guarda?
  await p.evaluate(() => window.__pe.Save.data.money = 777); await p.evaluate(() => window.__pe.Save.save());
  await p.reload(); await p.waitForFunction(() => window.__pe); await p.waitForTimeout(1000);
  out('tras recargar: ' + JSON.stringify(await st()));
  await p.screenshot({ path: '/tmp/ui/5-recarga.png' });
  // reiniciar
  await p.click('#gear'); await p.waitForTimeout(200); await p.click('#reset'); out('reset 1er toque: ' + (await p.$eval('#reset', (e) => e.textContent)));
  await p.click('#reset'); await p.waitForTimeout(1500); out('tras reiniciar: ' + JSON.stringify(await st()));
  await p.screenshot({ path: '/tmp/ui/6-reset.png' });
  // apaisado
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(800); await p.screenshot({ path: '/tmp/ui/7-apaisado.png' });
  out('ERRORES: ' + JSON.stringify(errs.filter((e) => !/colormap|ERR_NAME/.test(e))));
  await b.close();
})();
