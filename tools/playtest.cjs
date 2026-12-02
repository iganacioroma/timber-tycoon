/**
 * Bot "jugador crítico": juega solo (simulación acelerada) y escribe un informe
 * con problemas de ritmo, cuellos de botella, errores y sugerencias.
 *
 * Uso:
 *   npm run build && npx vite preview --port 4173 &
 *   node tools/playtest.cjs [minutos=40] [salida=playtest-report.md]
 *
 * Necesita Playwright (ya viene en el entorno de desarrollo).
 */
const { chromium } = require('playwright');
const fs = require('fs');
const MIN = +(process.argv[2] || 40);
const OUT = process.argv[3] || 'playtest-report.md';
const URL = process.env.URL || 'http://localhost:4173/';

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForTimeout(1500);

  const res = await page.evaluate((MIN) => {
    const tt = window.__tt; const g = tt.game; const GS = tt.GameState; const J = tt.Bridge.joystick;
    g.paused = true;
    const DT = 0.05;
    const R = [Math.SQRT1_2, -Math.SQRT1_2], D = [Math.SQRT1_2, Math.SQRT1_2];
    const ev = []; // eventos con tiempo
    const log = (t, msg) => ev.push({ t: g.time, msg });
    const m = { // métricas
      purchases: [], stuckWarn: 0, sawOver: 0, storageFull: 0, idleTrucks: 0, samples: 0,
      orders: { offered: 0, done: 0, failed: 0 }, golden: { seen: 0, cut: 0 }, sales: [], noAfford: [],
      maxedAt: {}, incomeByMin: [], helpersByZone: {}, stuckSteps: 0, chainStarved: 0,
    };
    let lastPos = g.player.pos.clone(), stillT = 0;
    // ---- instrumentos: de dónde sale la plata y quién produce ----
    const income = { camiones: 0, barco: 0, pedidos: 0 };
    const deposits = { jugador: 0, ayudantes: 0, taladoras: 0 };
    const depositsV = { jugador: 0, ayudantes: 0, taladoras: 0 };
    const cutsByZone = {}; const cutsBy = { jugador: 0, ayudantes: 0, taladoras: 0 };
    const counts = { muebles: 0, papel: 0, viajesBarco: 0, viajesCamion: 0, bannerCount: 0 };
    let actor = 'jugador';
    const wrapGold = (name, key) => { const f = g[name].bind(g); g[name] = (dt) => { const b = GS.data.lifetimeGold; f(dt); income[key] += GS.data.lifetimeGold - b; }; };
    wrapGold('updateTrucks', 'camiones'); wrapGold('updateOrder', 'pedidos');
    const extra = { viajesPlata: 0, gigantes: 0, tormentas: 0, misiones: 0, estrellasMisiones: 0, rachaMax: 0, troncosTormentaJuntados: 0, pedidosPorTipo: {} };
    GS.onMission((mm) => { extra.misiones++; extra.estrellasMisiones += mm.stars; });
    { const f = g.onBossDown.bind(g); g.onBossDown = (t) => { extra.gigantes++; log(0, 'gigante talado'); return f(t); }; }
    { const f = g.acceptOrder.bind(g); g.acceptOrder = (i) => { const o = g.orderOffers[i]; if (o) extra.pedidosPorTipo[o.size] = (extra.pedidosPorTipo[o.size] || 0) + 1; return f(i); }; }
    { const f = g.addCash.bind(g); g.addCash = (id, v, src) => { if (src === 'barco') counts.viajesBarco++; return f(id, v, src); }; }
    const wrapActor = (name, who) => { const f = g[name].bind(g); g[name] = (...a) => { const prev = actor; actor = who; try { return f(...a); } finally { actor = prev; } }; };
    wrapActor('updatePlayer', 'jugador'); wrapActor('updateHelper', 'ayudantes'); wrapActor('updateMachine', 'taladoras');
    { const f = g.depositAt.bind(g); g.depositAt = (ring, v) => { deposits[actor]++; depositsV[actor] += v; return f(ring, v); }; }
    { const f = g.fellTree.bind(g); g.fellTree = (t, ...a) => { const who = g.stormT > 0 && actor === 'jugador' && !a[2] && !a[1] ? 'tormenta' : actor; cutsBy[who] = (cutsBy[who] || 0) + 1; cutsByZone[t.zone] = (cutsByZone[t.zone] || 0) + 1; return f(t, ...a); }; }
    { const f = g.spawnProduct.bind(g); g.spawnProduct = (mesh, x, v, k) => { if (k === 'furniture') counts.muebles++; else counts.papel++; return f(mesh, x, v, k); }; }
    { const f = g.dispatch.bind(g); g.dispatch = (t) => { if (t.state === 'load' && t.load > 0) counts.viajesCamion++; return f(t); }; }
    const act = { caminando: 0, quieto: 0 };
    const territoryTimes = [];
    function steer(x, z) {
      const p = g.player.pos;
      const south = (zz) => zz > 7.5;
      if (south(z) !== south(p.z)) {
        if (Math.abs(p.x - 3) > 0.5) { z = south(p.z) ? 13 : 7.0; x = 3; if (south(p.z) && p.z < 12.5) { x = p.x; z = 13; } }
        else { z = south(z) ? 13.5 : 6.6; x = 3; }
      } else if (south(z) && p.z < 12.5 && Math.abs(x - p.x) > 1.5) { x = p.x; z = 13; }
      if (((p.z < -1.6 && z > -1.6) || (p.z > 1.6 && z < 1.6)) && Math.max(p.x, x) > -5) { if (p.x > -6.4) { x = -6.9; z = p.z; } }
      let dx = x - p.x, dz = z - p.z; const d = Math.hypot(dx, dz);
      if (d < 0.3) { J.x = 0; J.y = 0; return true; }
      dx /= d; dz /= d; J.x = dx * R[0] + dz * R[1]; J.y = dx * D[0] + dz * D[1]; return false;
    }
    const L = () => GS.data.levels;
    let target = null, targetLv = 0;
    function levelOf(id) { return id === 'zone' ? GS.data.zones : L()[id]; }
    function pickPurchase() {
      const gold = GS.data.gold;
      const vis = (id) => { const pd = g.pads.find((q) => q.id === id); return pd && pd.pad.mesh.visible; };
      const zc = GS.nextZoneCost;
      // 1) cuello de botella primero
      const want = [];
      if (g.warnSaw) want.push('saw');
      if (g.order && g.order.kind === 'plank' && g.storage < g.order.need) want.push('storage');
      if (g.warnStorage) want.push('truck', 'storage');
      if (g.warnDock) want.push('port');
      for (const id of want) if (vis(id) && GS.canBuy(id)) return id;
      if (zc !== null && gold >= zc) return 'zone';
      // ahorrar para la zona si falta poco
      const saving = zc !== null && gold > zc * 0.6;
      const ids = ['furniture', 'port', 'paper', 'helpers', 'harvester', 'axe', 'saw', 'cart', 'truck', 'storage'];
      let best = null, bc = Infinity;
      for (const id of ids) {
        if (!vis(id) || !GS.canBuy(id)) continue;
        const c = GS.costOf(id);
        if (saving && c > zc * 0.15) continue;
        if (c < bc) { bc = c; best = id; }
      }
      return best;
    }
    function botStep() {
      const p = g.player;
      if (J.x || J.y) act.caminando++; else act.quieto++;
      // estancado?
      if (p.pos.distanceTo(lastPos) < 0.001 && (J.x || J.y)) stillT += DT; else stillT = 0;
      lastPos.copy(p.pos);
      if (stillT > 4) { m.stuckSteps++; log(0, `atascado en (${p.pos.x.toFixed(1)}, ${p.pos.z.toFixed(1)})`); stillT = 0; target = null; }
      if (!target) {
        const id = pickPurchase();
        if (id) { target = g.pads.find((q) => q.id === id); targetLv = levelOf(id); }
      }
      if (target) {
        steer(target.x, target.z);
        if (levelOf(target.id) > targetLv) {
          m.purchases.push({ t: g.time, id: target.id, lv: levelOf(target.id) });
          target = null;
        } else if (GS.data.gold < 1) target = null;
        return;
      }
      // elegir pedido del tablero: el que más paga y se pueda cumplir
      if (g.orderOffers.length && !g.order) {
        const cap0 = g.storage + 0; const sc = (o) => o.kind === 'plank' && o.need > 0 && o.time < 20 ? 0 : o.est;
        let bi = 0, bv = -1; g.orderOffers.forEach((o, i) => { const v = sc(o); if (v > bv) { bv = v; bi = i; } });
        g.acceptOrder(bi);
      }
      // juntar la plata de las pilas cuando hay bastante (o cuando falta para comprar)
      const pile = g.piles.filter((q) => q.amount > 0).sort((a, b) => b.amount - a.amount)[0];
      if (pile && (pile.amount > Math.max(15, GS.data.gold * 0.5) || (pickPurchase() === null && pile.amount > 5))) { steer(pile.x, pile.z); extra.viajesPlata++; return; }
      const cap = g.playerCap();
      const ring = g.nearestRing(p.pos).ring.mesh.position;
      if (p.carry >= cap) { steer(ring.x, ring.z); return; }
      const gold = g.trees.find((t) => (t.golden > 0 || t.boss) && t.alive && t.growT >= 1);
      if (gold) { if (Math.hypot(gold.pos.x - p.pos.x, gold.pos.z - p.pos.z) > (gold.boss ? 1.8 : 1.4)) steer(gold.pos.x, gold.pos.z); else { J.x = 0; J.y = 0; } return; }
      let best = null, bd = 1e9;
      for (const l of g.logs) { if (l.flyTo) continue; const d = Math.hypot(l.to.x - p.pos.x, l.to.z - p.pos.z); if (d < bd) { bd = d; best = l; } }
      if (best && bd < (g.stormT > 0 ? 12 : 6)) { steer(best.to.x, best.to.z); return; }
      let t = null, td = 1e9;
      for (const tr of g.trees) { if (!tr.alive || tr.growT < 1 || !g.treeOpen(tr)) continue; const d = Math.hypot(tr.pos.x - p.pos.x, tr.pos.z - p.pos.z) - tr.zone * 6; if (d < td) { td = d; t = tr; } }
      if (t) { if (Math.hypot(t.pos.x - p.pos.x, t.pos.z - p.pos.z) > 1.6) steer(t.pos.x, t.pos.z); else { J.x = 0; J.y = 0; } }
      else if (p.carry > 0) steer(ring.x, ring.z);
    }
    // ---- loop ----
    let prevStorm = false;
    let sellableAt = null, prevOrder = null, prevGolden = new Set(), earnedPrev = 0, nextMin = 60;
    let lastAffordT = 0;
    const tStart = performance.now();
    while (g.time < MIN * 60) {
      botStep();
      g.update(DT);
      // métricas
      m.samples++;
      if (g.warnSaw) m.sawOver++;
      if (g.warnStorage) m.storageFull++;
      if (g.trucks.length && g.trucks.every((t) => t.state === 'load' && t.load === 0)) m.idleTrucks++;
      if (L().furniture > 0 && g.furnBuf.length === 0 && !g.furnBusy) m.chainStarved++;
      const anyAfford = g.pads.some((pd) => pd.pad.mesh.visible && ((pd.id === 'zone' && GS.nextZoneCost !== null && GS.data.gold >= GS.nextZoneCost) || (pd.id !== 'zone' && pd.id !== 'send' && GS.canBuy(pd.id))));
      if (anyAfford) lastAffordT = g.time;
      else if (g.time - lastAffordT > 75 && (!m.noAfford.length || m.noAfford[m.noAfford.length - 1].end < lastAffordT)) m.noAfford.push({ start: lastAffordT, end: g.time });
      else if (m.noAfford.length && m.noAfford[m.noAfford.length - 1].start === lastAffordT) m.noAfford[m.noAfford.length - 1].end = g.time;
      if (g.order && !prevOrder) m.orders.offered++;
      if (!g.order && prevOrder) { if (prevOrder.left <= 0.05) m.orders.failed++; else m.orders.done++; }
      if (g.stormT > 0 && !prevStorm) extra.tormentas++;
      prevStorm = g.stormT > 0;
      extra.rachaMax = Math.max(extra.rachaMax, g.streakN);
      prevOrder = g.order ? { ...g.order } : null;
      const goldNow = new Set(g.trees.filter((t) => t.golden > 0).map((t) => t));
      for (const t of goldNow) if (!prevGolden.has(t)) m.golden.seen++;
      for (const t of prevGolden) if (!goldNow.has(t) && !t.alive) m.golden.cut++;
      prevGolden = goldNow;
      for (const id of Object.keys(L())) if (GS.isMaxed(id) && m.maxedAt[id] === undefined) m.maxedAt[id] = g.time;
      if (g.time >= nextMin) {
        nextMin += 60;
        const e = GS.data.lifetimeGold;
        m.incomeByMin.push(Math.round(e - earnedPrev));
        earnedPrev = e;
      }
      if (GS.canSell && sellableAt === null) sellableAt = g.time;
      if (sellableAt !== null && (g.time - sellableAt > 150 || GS.data.zones >= 4)) {
        m.sales.push({ t: g.time, territory: GS.data.territory, earned: Math.round(GS.data.earnedThisTerritory), sellableAt, stars: GS.starsForSale });
        GS.sellCompany();
        g.rebuild();
        g.paused = true;
        // gastar estrellas: lo más barato primero
        for (let k = 0; k < 40; k++) {
          const ids = ['contracts', 'capital', 'sharp', 'boots', 'handMade', 'crew', 'vip', 'orderTime', 'machine', 'luck', 'startZone', 'shipFast', 'goldenValue'].filter((id) => GS.canBuyPerk(id));
          if (!ids.length) break;
          ids.sort((a, b) => GS.perkCost(a) - GS.perkCost(b));
          GS.buyPerk(ids[0]);
        }
        g.refreshUpgrades();
        sellableAt = null; target = null; lastAffordT = g.time;
      }
    }
    // reparto de ayudantes por zona (foto final)
    for (const h of g.helpers) { const z = h.tree ? h.tree.zone : -1; m.helpersByZone[z] = (m.helpersByZone[z] || 0) + 1; }
    m.income = income; m.deposits = deposits; m.depositsV = depositsV; m.cutsBy = cutsBy; m.cutsByZone = cutsByZone; m.counts = counts; m.act = act;
    m.extra = extra; m.cashLeft = g.cashWaiting;
    for (const k of Object.keys(income)) income[k] = g.incomeBy[k] || 0; m.missionsList = GS.missions; m.starsTotal = GS.data.starsTotal;
    m.perks = GS.data.perks; m.finalLevels = GS.data.levels; m.zonesFinal = GS.data.zones;
    return { m, ev: ev.slice(0, 30), final: { time: g.time, data: GS.data }, realMs: performance.now() - tStart };
  }, MIN);
  await browser.close();

  // ---------- Informe del crítico ----------
  const { m, final } = res;
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const pct = (n) => `${Math.round((n / m.samples) * 100)}%`;
  const out = [];
  const issues = [];
  out.push(`# Informe del bot crítico (${MIN} min simulados)`);
  out.push('');
  const first = m.purchases[0];
  out.push('## Ritmo');
  out.push(`- Primera compra: ${first ? mmss(first.t) + ' (' + first.id + ')' : 'nunca'}`);
  out.push(`- Compras totales: ${m.purchases.length}`);
  const gaps = [];
  for (let i = 1; i < m.purchases.length; i++) gaps.push({ d: m.purchases[i].t - m.purchases[i - 1].t, at: m.purchases[i - 1].t });
  gaps.sort((a, b) => b.d - a.d);
  if (gaps[0]) out.push(`- Espera más larga entre compras: ${mmss(gaps[0].d)} (desde ${mmss(gaps[0].at)})`);
  for (const n of m.noAfford) if (n.end - n.start > 90) issues.push(`😴 ${mmss(n.end - n.start)} sin poder comprar nada (de ${mmss(n.start)} a ${mmss(n.end)}). Se siente lento: abaratar algo o dar una meta intermedia.`);
  const zoneBuys = m.purchases.filter((p) => p.id === 'zone');
  out.push(`- Zonas abiertas: ${zoneBuys.map((p) => mmss(p.t)).join(', ') || 'ninguna'}`);
  for (const id of ['furniture', 'port', 'paper']) {
    const p = m.purchases.find((q) => q.id === id && q.lv === 1);
    out.push(`- ${id}: ${p ? mmss(p.t) : 'no se construyó'}`);
  }
  out.push(`- Ventas: ${m.sales.map((s) => `terr ${s.territory + 1} a los ${mmss(s.t)} (vendible desde ${mmss(s.sellableAt)}, +${s.stars}⭐)`).join('; ') || 'ninguna'}`);
  out.push(`- Oro por minuto: ${m.incomeByMin.join(', ')}`);
  out.push('');
  out.push('## Cuellos de botella (porcentaje del tiempo)');
  out.push(`- Sierra saturada: ${pct(m.sawOver)}`);
  out.push(`- Acopio lleno: ${pct(m.storageFull)}`);
  out.push(`- Camiones todos parados y vacíos: ${pct(m.idleTrucks)}`);
  out.push(`- Mueblería sin tablones: ${pct(m.chainStarved)}`);
  if (m.sawOver / m.samples > 0.4) issues.push('🪚 La sierra está saturada casi todo el tiempo: el jugador ve el cartel rojo demasiado. Abaratar la Sierra o hacerla más rápida.');
  if (m.storageFull / m.samples < 0.02 && !m.orders.offered) issues.push('🏗️ El Acopio casi nunca se llena: no se siente como decisión.');
  if (m.idleTrucks / m.samples > 0.5) issues.push('🚚 Los camiones pasan mucho tiempo vacíos esperando: sobran camiones o falta producción.');
  out.push('');
  out.push('## Pedidos y árbol dorado');
  out.push(`- Pedidos: ${m.orders.offered} ofrecidos, ${m.orders.done} cumplidos, ${m.orders.failed} vencidos`);
  if (m.orders.offered && m.orders.failed / m.orders.offered > 0.4) issues.push('📋 Se vencen muchos pedidos: dar más tiempo o pedir menos.');
  if (m.orders.offered && m.orders.done === m.orders.offered && m.orders.offered > 4) issues.push('📋 Todos los pedidos salen fácil: se podría pedir más o dar menos tiempo.');
  out.push(`- Árboles dorados: ${m.golden.seen} aparecieron, ${m.golden.cut} talados`);
  out.push('');
  out.push('## Contenido que se termina');
  const maxed = Object.entries(m.maxedAt).sort((a, b) => a[1] - b[1]);
  out.push(maxed.length ? maxed.map(([id, t]) => `- ${id} al máximo a los ${mmss(t)}`).join('\n') : '- Nada llegó al máximo');
  for (const [id, t] of maxed) if (id !== 'cart' && t < MIN * 60 * 0.4) issues.push(`📈 "${id}" llega al máximo muy rápido (${mmss(t)}): pierde gracia.`);
  out.push('');
  out.push('## De dónde sale la plata');
  const tot = Object.values(m.income).reduce((a, b) => a + b, 0) || 1;
  for (const [k, v] of Object.entries(m.income)) out.push(`- ${k}: ${Math.round((v / tot) * 100)}%`);
  out.push('');
  out.push('## Quién produce (troncos entregados / valor)');
  const dt = Object.values(m.depositsV).reduce((a, b) => a + b, 0) || 1;
  for (const [k, v] of Object.entries(m.deposits)) out.push(`- ${k}: ${v} troncos, ${Math.round((m.depositsV[k] / dt) * 100)}% del valor`);
  out.push(`- Árboles talados por: ${JSON.stringify(m.cutsBy)}`);
  out.push(`- Árboles talados por zona (0 = inicial): ${JSON.stringify(m.cutsByZone)}`);
  out.push('');
  out.push('## Uso de funcionalidades');
  out.push(`- Muebles: ${m.counts.muebles}, rollos de papel: ${m.counts.papel}, viajes de barco: ${m.counts.viajesBarco}, viajes de camión: ${m.counts.viajesCamion}`);
  out.push(`- Jugador caminando ${Math.round((m.act.caminando / (m.act.caminando + m.act.quieto)) * 100)}% del tiempo`);
  out.push(`- Mejoras permanentes al final: ${JSON.stringify(m.perks)}`);
  out.push('');
  out.push('## Contenido nuevo');
  const x = m.extra;
  out.push(`- Pedidos elegidos por tipo: ${JSON.stringify(x.pedidosPorTipo)}`);
  out.push(`- Plata juntada a mano: el bot pasó ${Math.round(x.viajesPlata * 0.05)} s yendo a las pilas · quedó sin juntar al final: ${Math.round(m.cashLeft)}`);
  out.push(`- Árboles gigantes talados: ${x.gigantes} · tormentas: ${x.tormentas}`);
  out.push(`- Racha más larga del jugador: ${x.rachaMax} árboles seguidos`);
  out.push(`- Misiones del día cumplidas: ${x.misiones} (+${x.estrellasMisiones}⭐) · ${m.missionsList.map((q) => `${q.id} ${q.prog}/${q.target}`).join(', ')}`);
  out.push(`- Estrellas ganadas en total: ${m.starsTotal}`);
  const locked = Object.entries(m.perks).filter(([, v]) => v === 0).map(([k]) => k);
  out.push(`- Mejoras permanentes sin tocar: ${locked.join(', ') || 'ninguna'}`);
  if (!x.gigantes) issues.push('👑 El bot no taló ningún árbol gigante.');
  if (x.rachaMax < 5) issues.push('🔥 La racha casi no crece: conviene alargar el tiempo para seguir talando.');
  out.push('');
  out.push('## Errores');
  out.push(errors.length ? errors.slice(0, 10).map((e) => '- ' + e).join('\n') : '- Ninguno en consola');
  if (errors.length) issues.unshift(`💥 ${errors.length} errores en consola.`);
  if (m.stuckSteps) out.push(`- El bot se trabó ${m.stuckSteps} veces caminando (puede ser el bot, no el juego).`);
  out.push('');
  out.push('## Opinión del crítico');
  out.push(issues.length ? issues.map((i) => '- ' + i).join('\n') : '- No encontré problemas graves de ritmo.');
  out.push('');
  out.push(`_Simulación: ${(res.realMs / 1000).toFixed(0)} s reales._`);
  fs.writeFileSync(OUT, out.join('\n'));
  console.log(out.join('\n'));
})();
