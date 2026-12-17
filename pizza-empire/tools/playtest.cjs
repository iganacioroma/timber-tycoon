// Bot de pruebas: juega Pizza Empire acelerado y mide cuándo compra cada cosa.
// Uso: (con `npx vite preview pizza-empire --port 4180` corriendo) node pizza-empire/tools/playtest.cjs [minutos] [captura.png]
const { chromium } = require('playwright');
const minutes = Number(process.argv[2] || 15);
const shot = process.argv[3];
// LAZY=1: cuando ya hay un chef, el jugador sólo compra cuadros (mide si el jugador importa)
const lazy = process.env.LAZY === '1';
if (process.env.NOTABLES) console.log('sin servir mesas');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: process.env.WIDE ? { width: 1280, height: 720 } : { width: 420, height: 860 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://localhost:4180/');
  await page.waitForFunction(() => window.__pe);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForFunction(() => window.__pe);
  if (process.env.NOCITY) await page.evaluate(() => (window.__nocity = true));
  const res = await page.evaluate(async ([minutes, lazy, notables, city, savein]) => {
    const { game: g, Save } = window.__pe; window.DBGT = true; window.NOCITY = window.__nocity;
    g.paused = true;
    if (savein) { Object.assign(Save.data, JSON.parse(JSON.parse(savein)['pizza-empire-save-v1'])); g.clearOvens(); g.build(true); }
    if (city) { Save.data.city = city; g.clearOvens(); g.build(true); }
    const dt = 0.05;
    const log = [];
    let firstSale = null; let nextLog = 0; const logStep = 60;
    const steps = (minutes * 60) / dt;
    for (let i = 0; i < steps; i++) {
      // modal de ciudad nueva: apretar el botón
      const okBtn = document.querySelector('.panel.show .ok');
      if (okBtn) okBtn.click();
      for (const m of g.marketItems()) if (!Save.has(m.id) && Save.data.money >= g.cost(m)) { g.buyMarket(m.id); break; }
      for (const id of ['quality', 'staff', 'ads']) g.buyPerk(id);
      const p = g.player;
      let target = null;
      for (const pad of g.pads.values()) {
        if (window.NOCITY && pad.def.id === 'newCity') continue;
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
        const serve = () => {
          const d = g.diners.filter((d) => d.state === 'wait' && !d.claimed).sort((a, b) => Math.hypot(a.pos.x - p.pos.x, a.pos.z - p.pos.z) - Math.hypot(b.pos.x - p.pos.x, b.pos.z - p.pos.z))[0];
          let t = d && !notables && g.counter.pile > 2 ? { x: d.pos.x, z: d.pos.z + 0.9 } : { x: g.counter.pos.x, z: g.counter.pos.z - 1.1 };
          const w = g.windows.find((w) => !w.staff && g.windowHead(w));
          if (w && g.counter.pile > 1) t = { x: w.cfg.spot[0], z: w.cfg.spot[1] };
          return t;
        };
        const freeOv = g.ovens.filter((o) => o.baking.length < g.ovenSpec.slots).sort((a, b) => a.baking.length - b.baking.length)[0];
        const prep = g.preps[0];
        const atPrep = prep && Math.hypot(p.pos.x - prep.front.x, p.pos.z - prep.front.z) < 1.2;
        const r0 = g.regs[0];
        const charge = r0 && !r0.staff && r0.cust && Math.hypot(r0.cust.pos.x - r0.x, r0.cust.pos.z - 3.95) < 0.6;
        const lowK = g.counter.extras.length ? g.counter.extras.indexOf(Math.min(...g.counter.extras)) : -1;
        const sta = lowK >= 0 ? g.stations[lowK] : null;
        const cex = lowK >= 0 ? g.counter.extras[lowK] : 9;
        const wash = g.dishesOn && !g.washer && g.cleanPlates < 3 && g.dirtyPile >= (g.washing ? 1 : 3) && p.raw === 0;
        g.washing = wash;
        if (wash) target = { x: 6.6, z: -3.85 };
        else if (charge && p.raw === 0) target = { x: r0.x, z: 2.15 };
        else if (sta && !g.cashier && p.raw === 0 && p.extras.length < 2 && sta.pile > 0 && cex < 3) target = { x: sta.pos.x, z: sta.pos.z };
        else if (p.extras.some((k) => g.counter.extras[k] < 8) && p.raw === 0) target = { x: g.counter.pos.x, z: g.counter.pos.z - 1.1 };
        else if (p.raw > 0 && freeOv && !(atPrep && p.carry + p.raw < cap && g.freeOvenSlots() > 0)) target = { x: freeOv.pilePos.x, z: freeOv.pilePos.z + 0.7 };
        else if (p.raw > 0 && atPrep && p.carry + p.raw < cap && g.freeOvenSlots() > 0) target = { x: prep.front.x, z: prep.front.z };
        else if (p.carry < cap && src && src.pile > 0 && !(p.carry > 0 && g.counter.pile === 0 && src.pile < 2)) target = src;
        else if (p.carry > 0) target = serve();
        else if (prep && g.freeOvenSlots() > 0) target = { x: prep.front.x, z: prep.front.z };
        else target = src || { x: 0, z: 0 };
      }
      const orig = { x: target.x, z: target.z };
      // local chico: rodear el mostrador por la izquierda
      if (!g.bigShop && (p.pos.z < 3) !== (target.z < 3) && Math.abs(p.pos.z - 3) < 1.6) target = Math.abs(p.pos.x + 2.4) < 0.3 ? { x: -2.4, z: target.z < 3 ? 1.3 : 4.7 } : { x: -2.4, z: p.pos.z };
      // mostrador cerrado: salir/entrar por la puertita
      const inBox = (v) => v.z < 3 && (v.x < 4.5 || v.z < -3);
      if (g.bigShop && inBox(p.pos) !== inBox(target)) {
        const gx = 3.8;
        const inSide = inBox(p.pos);
        const near = { x: gx, z: inSide ? 2.0 : 4.0 }, far = { x: gx, z: inSide ? 4.0 : 2.0 };
        target = Math.abs(p.pos.x - gx) < 0.35 ? far : near;
      }
      // cuadros al fondo del salón: salir por la puertita y bajar por el pasillo entre columnas de mesas (x 6.2)
      const AX = ({ bar: 7.45, belt: 7.75, tiki: 6.45 })[g.look.dining] ?? 6.2;
      const AZ = ({ bar: 9.3, belt: 9.3, tiki: 9.3 })[g.look.dining] ?? 3.9;
      if (g.bigShop && target.x > 4.6 && target.z < 3 && target.z > -3) {
        if (inBox(p.pos)) target = Math.abs(p.pos.x - 3.8) < 0.35 ? { x: 3.8, z: 4.0 } : { x: 3.8, z: 2.0 };
        else if (p.pos.z > 2.9 && Math.abs(p.pos.x - AX) > 0.3) {
          if (AZ < 5) target = { x: AX, z: AZ };
          else if (p.pos.x < 4.3) target = { x: 4.6, z: 4.3 };
          else if (Math.abs(p.pos.z - AZ) > 0.3 && p.pos.x < 5) target = { x: 4.6, z: AZ };
          else target = { x: AX, z: AZ };
        } else if (p.pos.z > 0.9 && AZ > 5) target = { x: AX, z: 0.6 };
      }
      const backT = target.x > 4.6 && target.z < 3 && target.z > -3;
      if (g.bigShop && p.pos.z > -3 && !backT) {
        if (AZ < 5) {
          if (p.pos.x > 4.6 && p.pos.z < 3.4) target = Math.abs(p.pos.x - AX) < 0.3 ? { x: AX, z: AZ } : { x: AX, z: p.pos.z };
        } else if (p.pos.x > 5.0 && p.pos.z < AZ - 0.3) target = Math.abs(p.pos.x - AX) < 0.3 ? { x: AX, z: AZ } : { x: AX, z: p.pos.z };
        else if (p.pos.x > 5.0 && target.x < 5) target = { x: 4.6, z: AZ };
        else if (p.pos.x > 4.3 && p.pos.x < 5.0 && p.pos.z > 4.4 && target.x < 4.3) target = { x: 4.6, z: 4.3 };
      }
      // pileta y lavaplatos: rodear la mesada de la derecha por arriba
      if (g.bigShop && target.x > 7.4 && target.z < -3.3 && p.pos.z < -3 && p.pos.x < 7.5 && p.pos.z < -4.2) target = { x: p.pos.x, z: -3.85 };
      // con cocina aparte: pasar por la puerta de la cocina
      if (g.bigShop) {
        const kw = -3, door = 2.6;
        if ((p.pos.z < kw) !== (target.z < kw)) {
          const near = { x: door, z: kw + (p.pos.z < kw ? -1.0 : 1.0) };
          const far = { x: door, z: kw + (p.pos.z < kw ? 1.0 : -1.0) };
          target = Math.abs(p.pos.x - door) < 0.5 ? far : near;
        }
      }
      // salón y patio: usar la grilla de caminos del juego (esquiva mesas, barras y paredes)
      if (g.bigShop) {
        const P = p.pos.clone();
        const T = p.pos.clone().set(orig.x, 0, orig.z);
        if (P.x > 3.5 && P.x <= 4.9 && P.z > 3 && P.z < 4.8 && orig.x > 4.9 && orig.z > -3) target = { x: 5.1, z: 4.4 };
        else if (g.inDining(P) && g.inDining(T) && P.x > 4.9 && P.z > -3) {
          const n = g.nav(g.player, P, T);
          target = { x: n.x, z: n.z };
        }
      }
      // trabado contra algo: unos pasos de costado
      window.__bk = window.__bk || { x: 0, z: 0, n: 0, j: 0, a: 0 };
      const bk = window.__bk;
      if (Math.hypot(p.pos.x - bk.x, p.pos.z - bk.z) < 0.02 && Math.hypot(orig.x - p.pos.x, orig.z - p.pos.z) > 0.5) bk.n++; else bk.n = 0;
      bk.x = p.pos.x; bk.z = p.pos.z;
      if (bk.n > 30) { bk.j = 25; bk.a = Math.random() * Math.PI * 2; bk.n = 0; }
      if (bk.j > 0) { bk.j--; target = { x: p.pos.x + Math.cos(bk.a), z: p.pos.z + Math.sin(bk.a) }; }
      const dx = target.x - p.pos.x, dz = target.z - p.pos.z, d = Math.hypot(dx, dz);
      if (window.DBGT && i % 400 === 0) log.push('T ' + JSON.stringify([p.extras, g.counter.extras, g.stations.map(s=>[s.pile,s.pos.x,s.pos.z])]) + target.x.toFixed(1) + ',' + target.z.toFixed(1) + ' p ' + p.pos.x.toFixed(2) + ',' + p.pos.z.toFixed(2) + ' cz ' + g.counter.pos.z);
      const v = p.pos.clone();
      if (d > 0.15) v.set(dx / d, 0, dz / d); else v.set(0, 0, 0);
      g.steer = v;
      g.update(dt);
      if (i % 80 === 0) { window.__st = window.__st || { n: 0, last: new Map() }; for (const d of g.diners) { if (!['toSeat', 'leave', 'follow'].includes(d.state)) { window.__st.last.delete(d); continue; } const o = window.__st.last.get(d); if (o && Math.hypot(o[0] - d.pos.x, o[1] - d.pos.z) < 0.05 && o[2] === d.state) { window.__st.n++; if (window.__st.n < 6) log.push('STUCK ' + d.state + ' ' + d.pos.x.toFixed(2) + ',' + d.pos.z.toFixed(2) + ' seat ' + d.seat.pos.x.toFixed(2) + ',' + d.seat.pos.z.toFixed(2)); } window.__st.last.set(d, [d.pos.x, d.pos.z, d.state]); } }
      const t = i * dt;
      if (firstSale === null && Save.data.sold > 0) firstSale = t;
      if (t >= nextLog) { log.push(`${Math.round(t)}s p=(${p.pos.x.toFixed(1)},${p.pos.z.toFixed(1)}) carry=${p.carry} raw=${p.raw} pass=${g.bigShop ? g.pass.pile : "-"} $${Math.round(Save.data.money)} sold=${Save.data.sold} stage=${g.stage} city=${Save.data.city} q=${g.customers.length} counter=${g.counter.pile} H=${g.helpers.map(h=>`${h.pos.x.toFixed(1)},${h.pos.z.toFixed(1)}c${h.carry}r${h.raw}`).join("|")} ov=${g.ovens.map(o=>o.pile+"/"+o.baking.length).join(",")} prod=${g.production.toFixed(2)} prep=${g.prepRate.toFixed(2)} rate=${g.spawnRate().toFixed(2)} ang=${g.stats.angry} D=${JSON.stringify(g.diners.reduce((m,d)=>(m[d.state]=(m[d.state]||0)+1,m),{}))} host=${g.host.mode} DP=${g.diners.filter(d=>d.state==="toSeat").slice(0,3).map(d=>d.pos.x.toFixed(1)+","+d.pos.z.toFixed(1)+">"+d.seat.pos.x.toFixed(1)+","+d.seat.pos.z.toFixed(1)).join(" ")} st=${g.rating.toFixed(1)}`); nextLog += logStep; }
    }
    g.steer = null;
    g.paused = false;
    return { stuck: window.__st ? window.__st.n : 0, firstSale, buys: g.buyLog, log, city: Save.data.city, stats: g.stats, sold: Save.data.sold };
  }, [minutes, lazy, !!process.env.NOTABLES, Number(process.env.CITY || 0), process.env.SAVEIN ? require('fs').readFileSync(process.env.SAVEIN, 'utf8') : '']);
  console.log('primera venta: ' + res.firstSale + 's');
  console.log(res.buys.map((b) => `${b.id}@${b.t}s`).join('  '));
  console.log(res.log.join('\n'));
  console.log(`vendidas ${res.sold}, con propina ${res.stats.tips}, se fueron enojados ${res.stats.angry} (mesas ${res.stats.dinerAngry}), mozos sirvieron ${res.stats.waiterServed}, horas pico ${res.stats.rushWon}/${res.stats.rushes}, trabados ${res.stuck}`);
  console.log('platos', await page.evaluate(() => { const g = window.__pe.game; return g.dishesOn ? `limpios ${g.cleanPlates} pila ${g.dirtyPile} mesas ${g.seats.filter((s) => s.dirty).length} washer ${!!g.washer} dish ${!!g.dish} lavaplatos ${window.__pe.Save.has('dishwasher')}` : 'no'; }));
  if (process.env.SHOTAT) { const [x, z] = process.env.SHOTAT.split(',').map(Number); await page.evaluate(([x, z]) => { window.__pe.game.player.pos.set(x, 0, z); }, [x, z]); await page.waitForTimeout(1500); }
  if (shot) { if (process.env.HIDEPAPER) await page.evaluate(() => document.querySelectorAll('.paperWrap,.lookPick').forEach((e) => e.remove())); await page.waitForTimeout(800); await page.screenshot({ path: shot }); }
  if (process.env.SHOTS && shot) { let k = 0; for (const xz of process.env.SHOTS.split(';')) { const [x, z] = xz.split(',').map(Number); await page.evaluate(([x, z]) => { window.__pe.game.player.pos.set(x, 0, z); }, [x, z]); await page.waitForTimeout(1200); await page.screenshot({ path: shot.replace('.png', `-${++k}.png`) }); } }
  if (process.env.SAVEOUT) require('fs').writeFileSync(process.env.SAVEOUT, await page.evaluate(() => JSON.stringify(localStorage)));
  if (process.env.WDBG) console.log('WDBG', JSON.stringify(await page.evaluate(() => { const g = window.__pe.game; return { pass: g.pass.pile, counter: g.counter.pile, w: g.waiters.map((w) => [w.pos.x.toFixed(1), w.pos.z.toFixed(1), w.carry, w.targets.length]), ov: g.ovens.map((o) => [o.baking.length, o.pile]), preps: g.preps.map((t) => t.raw), h: g.helpers.map((h) => [h.pos.x.toFixed(1), h.pos.z.toFixed(1), h.carry, h.raw, !!h.prep, !!h.oven]), belt: g.beltItems.length, slots: g.ovenSpec.slots, waiting: g.diners.filter((d) => d.state === 'wait').length }; })));
  if (process.env.PERF) console.log('PERF', JSON.stringify(await page.evaluate(() => { const g = window.__pe.game; let n = 0; g.scene.traverse((o) => o.isMesh && n++); const per = {}; for (const c of g.scene.children) { let k = 0; c.traverse((o) => o.isMesh && k++); per[c.type + (c === g.world ? ':world' : '') + (c === g.dyn ? ':dyn' : '')] = (per[c.type + (c === g.world ? ':world' : '') + (c === g.dyn ? ':dyn' : '')] || 0) + k; } const wm = {}; g.world.traverse((o) => { if (o.isMesh) { const key = o.material.type + (o.material.userData.shared ? 'S' : '') ; wm[key] = (wm[key] || 0) + 1; } }); return { calls: g.renderer.info.render.calls, tris: g.renderer.info.render.triangles, meshes: n, per, wm, shadow: g.renderer.shadowMap.enabled }; })));
  if (errors.length) console.log('ERRORES:', errors);
  await browser.close();
})();
