// Bot de pruebas: juega Pizza Empire acelerado y mide cuándo compra cada cosa.
// Uso: (con `npx vite preview pizza-empire --port 4180` corriendo) node pizza-empire/tools/playtest.cjs [minutos] [captura.png]
const { chromium } = require('playwright');
const minutes = Number(process.argv[2] || 15);
const shot = process.argv[3];
// LAZY=1: cuando ya hay un chef, el jugador sólo compra cuadros (mide si el jugador importa)
const lazy = process.env.LAZY === '1';
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 420, height: 860 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://localhost:4180/');
  await page.waitForFunction(() => window.__pe);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForFunction(() => window.__pe);
  const res = await page.evaluate(async ([minutes, lazy]) => {
    const { game: g, Save } = window.__pe;
    g.paused = true;
    const dt = 0.05;
    const log = [];
    let nextLog = 0; const logStep = 60;
    const steps = (minutes * 60) / dt;
    for (let i = 0; i < steps; i++) {
      // modal de ciudad nueva: apretar el botón
      const okBtn = document.querySelector('.panel.show .ok');
      if (okBtn) okBtn.click();
      const p = g.player;
      let target = null;
      for (const pad of g.pads.values()) {
        const cost = g.cost(pad.def);
        const paid = (g.padPaid && g.padPaid[pad.def.id]) || 0;
        if (Save.data.money + paid >= cost) { target = { x: pad.at[0], z: pad.at[1] }; break; }
      }
      if (!target && lazy && g.helpers.length) target = { x: p.pos.x, z: p.pos.z };
      if (!target) {
        const cap = g.carryCap();
        const ov = [...g.ovens].sort((a, b) => b.pile - a.pile)[0];
        const passPile = g.bigShop ? g.pass.pile : 0;
        const src = passPile >= (ov ? ov.pile : 0) && passPile > 0 ? { x: g.pass.pos.x, z: g.pass.pos.z + 1.0, pile: passPile } : ov ? { x: ov.pilePos.x, z: ov.pilePos.z + 0.7, pile: ov.pile } : null;
        if (p.carry < cap && src && src.pile > 0 && !(p.carry > 0 && g.counter.pile === 0 && src.pile < 2)) target = src;
        else if (p.carry > 0) {
          // primero los clientes sentados (pagan más), si no al mostrador
          const d = g.diners.filter((d) => d.state === 'wait' && !d.claimed).sort((a, b) => Math.hypot(a.pos.x - p.pos.x, a.pos.z - p.pos.z) - Math.hypot(b.pos.x - p.pos.x, b.pos.z - p.pos.z))[0];
          target = d && g.counter.pile > 2 ? { x: d.pos.x, z: d.pos.z + 0.9 } : { x: g.counter.pos.x, z: g.counter.pos.z - 1.1 };
          // ventanillas sin empleado con alguien esperando (pagan más)
          const w = g.windows.find((w) => !w.staff && g.windowHead(w));
          if (w && g.counter.pile > 1) target = { x: w.cfg.spot[0], z: w.cfg.spot[1] };
        } else target = src || { x: 0, z: 0 };
      }
      // con cocina aparte: pasar por la puerta de la cocina
      if (g.bigShop) {
        const kw = -3, door = 3.4;
        if ((p.pos.z < kw) !== (target.z < kw)) {
          const near = { x: door, z: kw + (p.pos.z < kw ? -1.0 : 1.0) };
          const far = { x: door, z: kw + (p.pos.z < kw ? 1.0 : -1.0) };
          target = Math.abs(p.pos.x - door) < 0.5 ? far : near;
        }
      }
      const dx = target.x - p.pos.x, dz = target.z - p.pos.z, d = Math.hypot(dx, dz);
      const v = p.pos.clone();
      if (d > 0.15) v.set(dx / d, 0, dz / d); else v.set(0, 0, 0);
      g.steer = v;
      g.update(dt);
      const t = i * dt;
      if (t >= nextLog) { log.push(`${Math.round(t)}s p=(${p.pos.x.toFixed(1)},${p.pos.z.toFixed(1)}) carry=${p.carry} pass=${g.bigShop ? g.pass.pile : "-"} $${Math.round(Save.data.money)} sold=${Save.data.sold} stage=${g.stage} city=${Save.data.city} q=${g.customers.length} counter=${g.counter.pile}`); nextLog += logStep; }
    }
    g.steer = null;
    g.paused = false;
    return { buys: g.buyLog, log, city: Save.data.city, stats: g.stats, sold: Save.data.sold };
  }, [minutes, lazy]);
  console.log(res.buys.map((b) => `${b.id}@${b.t}s`).join('  '));
  console.log(res.log.join('\n'));
  console.log(`vendidas ${res.sold}, con propina ${res.stats.tips}, se fueron enojados ${res.stats.angry}`);
  if (process.env.SHOTAT) { const [x, z] = process.env.SHOTAT.split(',').map(Number); await page.evaluate(([x, z]) => { window.__pe.game.player.pos.set(x, 0, z); }, [x, z]); await page.waitForTimeout(1500); }
  if (shot) { await page.waitForTimeout(800); await page.screenshot({ path: shot }); }
  if (errors.length) console.log('ERRORES:', errors);
  await browser.close();
})();
