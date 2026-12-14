/**
 * HUD en HTML (encima del juego 3D): oro, etapa de la empresa, territorio,
 * barra de venta, sonido, reinicio, mensajes guía y ventanas.
 * Las mejoras NO están acá: se compran pisando cuadros en el piso.
 */
import { BALANCE, COMPANY_STAGES, LookNeed, PERK_IDS, companyStage, perkInfo, plankValue, saleGoal } from '../config/balance';
import type { OrderOffer } from '../three/Game';
import { GameState, fmt } from '../systems/GameState';
import { Sound } from '../systems/Sound';
import { lang, onLangChange, setLang, stageName, territoryName, tr } from '../i18n';

export interface HUDHandlers {
  sell(): void;
  reset(): void;
  /** Anuncio con recompensa (sólo versión CrazyGames). */
  rewarded(): void;
  /** Abrir mejoras permanentes (⭐). */
  perks(): void;
  /** Abrir el tablero de pedidos (📋). */
  orders(): void;
  /** Misiones del día (🎯). */
  missions(): void;
  /** Ropa (👕). */
  looks(): void;
  /** Ajustes (⚙️): idioma y reiniciar. */
  settings(): void;
}

const $ = <T extends HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;

export class HUD {
  private root: HTMLElement;

  constructor(private handlers: HUDHandlers) {
    this.root = document.getElementById('hud')!;
    this.root.innerHTML = `
      <div class="top">
        <div class="left">
          <div class="gold" id="gold">🪙 <span>0</span></div>
          <div class="stage" id="stage"></div>
          <button class="stars" id="starsBtn"></button>
          <button class="ordersBtn" id="ordersBtn"></button>
          <div class="order" id="order"><span></span><i></i></div>
          <button class="adBtn" id="adBtn">📺 Oro gratis</button>
        </div>
        <div class="center">
          <div class="territory" id="territory"></div>
          <div class="bar"><div class="fill" id="barFill"></div><div class="barText" id="barText"></div></div>
          <button class="sell" id="sellBtn">💼 ¡Vender Empresa!</button>
        </div>
        <div class="right">
          <button class="icon" id="missionsBtn" title="Missions"><span>🎯</span><b class="badge" id="missionsBadge"></b></button>
          <button class="icon" id="looksBtn" title="Clothes">👕</button>
          <button class="icon" id="muteBtn" title="Sound">🔊</button>
          <button class="icon" id="settingsBtn" title="Settings / Ajustes">⚙️</button>
        </div>
      </div>
      <div class="hint" id="hint"></div>
      <div class="modal hidden" id="modal"><div class="box" id="modalBox"></div></div>
    `;
    $('#sellBtn', this.root).addEventListener('click', () => this.handlers.sell());
    $('#settingsBtn', this.root).addEventListener('click', () => this.handlers.settings());
    $('#adBtn', this.root).addEventListener('click', () => this.handlers.rewarded());
    $('#starsBtn', this.root).addEventListener('click', () => this.handlers.perks());
    $('#ordersBtn', this.root).addEventListener('click', () => this.handlers.orders());
    $('#missionsBtn', this.root).addEventListener('click', () => this.handlers.missions());
    $('#looksBtn', this.root).addEventListener('click', () => this.handlers.looks());
    onLangChange(() => this.refresh());
    $('#muteBtn', this.root).addEventListener('click', () => {
      Sound.unlock();
      Sound.setMuted(!Sound.muted);
      this.refresh();
    });
    // Que los toques en el HUD no muevan al jugador.
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    GameState.onChange(() => this.refresh());
    this.refresh();
  }

  /** Redibuja el HUD con el estado actual. */
  refresh() {
    const d = GameState.data;
    $('#gold span', this.root).textContent = fmt(d.gold);
    const L = tr();
    const si = companyStage(d.levels, d.zones);
    $('#stage', this.root).textContent = `${COMPANY_STAGES[si].icon} ${stageName(si)}`;
    $('#territory', this.root).innerHTML = `🌲 ${territoryName(d.territory)} <b>· ${L.terr} ${d.territory + 1}</b> <b class="mult">x${d.multiplier}</b>`;
    const p = GameState.saleProgress;
    $('#barFill', this.root).style.width = `${(p * 100).toFixed(1)}%`;
    $('#barText', this.root).textContent = GameState.canSell
      ? L.ready
      : `${L.value}: ${fmt(d.earnedThisTerritory)} / ${fmt(GameState.goal)}`;
    $('#sellBtn', this.root).textContent = L.sellBtn;
    $('#sellBtn', this.root).classList.toggle('show', GameState.canSell);
    $('#muteBtn', this.root).textContent = Sound.muted ? '🔇' : '🔊';
    const sb = $('#starsBtn', this.root);
    sb.textContent = L.starsBtn(d.stars);
    sb.classList.toggle('show', d.starsTotal > 0);
    sb.classList.toggle('glow', PERK_IDS.some((id) => GameState.canBuyPerk(id)));
    const ms = GameState.missions;
    const done = ms.filter((m) => m.done).length;
    $('#missionsBadge', this.root).textContent = `${done}/${ms.length}`;
    $('#missionsBtn', this.root).classList.toggle('alldone', done === ms.length);
    if (this.boardN) $('#ordersBtn', this.root).textContent = L.ordersBtn(this.boardN);
  }

  private boardN = 0;
  /** Botón del tablero de pedidos (n = pedidos para elegir; 0 = oculto). */
  setOrderBoard(n: number) {
    if (n === this.boardN) return;
    this.boardN = n;
    const b = $('#ordersBtn', this.root);
    b.classList.toggle('show', n > 0);
    if (n) b.textContent = tr().ordersBtn(n);
  }

  /** Tablero de pedidos: elegís uno. */
  ordersModal(offers: OrderOffer[], onPick: (i: number) => void, onClose: () => void) {
    const L = tr();
    const icon = { plank: '🪵', furniture: '🪑', paper: '📜' };
    const cards = offers
      .map(
        (o, i) => `<div class="ocard">
          <div class="pi">${icon[o.kind]}</div>
          <div class="pt"><b>${L.orderSize[o.size]}</b> · ${o.need} ${L.orderKinds[o.kind]}<br>
            <small>${L.orderWhere[o.kind]} · ⏱ ${Math.round(o.time)}s · x${o.bonus.toFixed(1)}</small><br>
            <span class="est">~🪙 ${fmt(o.est)}</span></div>
          <button class="pbuy" data-i="${i}">${L.orderTake}</button>
        </div>`,
      )
      .join('');
    this.modal(`<h2>${L.ordersTitle}</h2><p class="small">${L.ordersText}</p><div class="perks orders">${cards}</div>`, [
      { label: L.orderLater, onClick: onClose },
    ]);
    this.root.querySelectorAll<HTMLButtonElement>('.ocard .pbuy').forEach((b) =>
      b.addEventListener('click', () => {
        $('#modal', this.root).classList.add('hidden');
        Sound.upgrade();
        onPick(Number(b.dataset.i));
        onClose();
      }),
    );
  }

  /** Misiones del día. */
  missionsModal(onClose: () => void) {
    const L = tr();
    const rows = GameState.missions
      .map((m) => {
        const name = L.missionNames[m.id](m.target);
        const pct = Math.min(100, (m.prog / m.target) * 100).toFixed(0);
        return `<div class="mission ${m.done ? 'done' : ''}">
          <div class="pt"><b>${m.done ? '✅ ' : ''}${name}</b><div class="mbar"><i style="width:${pct}%"></i></div><small>${m.prog}/${m.target}</small></div>
          <div class="reward">+⭐ ${m.stars}</div>
        </div>`;
      })
      .join('');
    this.modal(`<h2>${L.missionsTitle}</h2><p class="small">${L.missionsText}</p><div class="missions">${rows}</div>`, [
      { label: L.close, cls: 'primary', onClick: onClose },
    ]);
  }

  /** Ropa: sombrero y remera para vos y para la cuadrilla. */
  looksModal(onChange: () => void, onClose: () => void) {
    const L = tr();
    const render = () => {
      const lk = GameState.data.look;
      const chips = (kind: 'hat' | 'shirt', key: 'hat' | 'shirt' | 'crewHat' | 'crewShirt') => {
        const list = (kind === 'hat' ? BALANCE.looks.hats : BALANCE.looks.shirts) as readonly { id: string; need: LookNeed; icon?: string; color?: number }[];
        return list
          .map((it) => {
            const ok = GameState.lookUnlocked(it.need);
            const sel = lk[key] === it.id;
            const face = kind === 'hat' ? it.icon : `<i class="sw" style="background:#${(it.color ?? 0).toString(16).padStart(6, '0')}"></i>`;
            const name = kind === 'hat' ? L.hats[it.id] : L.shirts[it.id];
            const title = ok ? name : `🔒 ${L.needText(it.need ?? {})}`;
            return `<button class="chip ${sel ? 'sel' : ''}" data-key="${key}" data-id="${it.id}" ${ok ? '' : 'disabled'} title="${title}">${face}<small>${ok ? name : '🔒 ' + L.needText(it.need ?? {})}</small></button>`;
          })
          .join('');
      };
      return `<h2>${L.looksTitle}</h2>
        <h3>${L.looksYou}</h3><div class="chips">${chips('hat', 'hat')}</div><div class="chips">${chips('shirt', 'shirt')}</div>
        <h3>${L.looksCrew}</h3><div class="chips">${chips('hat', 'crewHat')}</div><div class="chips">${chips('shirt', 'crewShirt')}</div>`;
    };
    const open = () => {
      this.modal(render(), [{ label: L.close, cls: 'primary', onClick: onClose }]);
      this.root.querySelectorAll<HTMLButtonElement>('.chip').forEach((b) =>
        b.addEventListener('click', () => {
          GameState.setLook(b.dataset.key as 'hat', b.dataset.id!);
          Sound.pickup();
          onChange();
          open();
        }),
      );
    };
    open();
  }

  /** Pedido activo (o null para ocultarlo). */
  setOrder(text: string | null, progress = 0) {
    const o = $('#order', this.root);
    o.classList.toggle('show', !!text);
    if (!text) return;
    const span = $('span', o);
    if (span.textContent !== text) span.textContent = text;
    ($('i', o) as HTMLElement).style.width = `${Math.min(100, progress * 100).toFixed(0)}%`;
  }

  /** Ventana de mejoras permanentes (se puede comprar adentro). */
  perksModal(onBuy: () => void, onClose: () => void) {
    const L = tr();
    const render = () => {
      const d = GameState.data;
      const cards = PERK_IDS.map((id) => {
        const info = perkInfo(id);
        const lv = d.perks[id];
        const [name, desc] = L.perks[id];
        const maxed = GameState.perkMaxed(id);
        const cost = GameState.perkCost(id);
        if (!GameState.perkUnlocked(id))
          return `<div class="perk locked"><div class="pi">🔒</div><div class="pt"><b>${name}</b><br><small>${L.perkLocked(info.unlock)}</small></div></div>`;
        return `<div class="perk ${maxed ? 'maxed' : ''}">
          <div class="pi">${info.icon}</div>
          <div class="pt"><b>${name}</b> <span class="lv">${lv}/${info.max}</span><br><small>${desc(Math.max(1, lv + (maxed ? 0 : 1)))}</small></div>
          <button class="pbuy" data-id="${id}" ${maxed || d.stars < cost ? 'disabled' : ''}>${maxed ? 'MAX' : `⭐ ${cost}`}</button>
        </div>`;
      }).join('');
      return `<h2>${L.perksTitle} <span class="have">⭐ ${d.stars}</span></h2>
        <p class="small">${d.starsTotal > 0 ? L.perksText : L.perksNone}</p>
        <div class="perks">${cards}</div>`;
    };
    const open = () => {
      this.modal(render(), [{ label: L.close, cls: 'primary', onClick: onClose }]);
      this.root.querySelectorAll<HTMLButtonElement>('.pbuy').forEach((b) =>
        b.addEventListener('click', () => {
          if (GameState.buyPerk(b.dataset.id as (typeof PERK_IDS)[number])) {
            Sound.upgrade();
            onBuy();
            open();
          }
        }),
      );
    };
    open();
  }

  /** Muestra u oculta el botón de anuncio con recompensa. */
  setRewarded(show: boolean, label: string) {
    const b = $('#adBtn', this.root);
    b.classList.toggle('show', show);
    if (b.textContent !== label) b.textContent = label;
  }

  setHint(text: string | null) {
    const h = $('#hint', this.root);
    if (h.textContent !== (text ?? '')) h.textContent = text ?? '';
    h.classList.toggle('show', !!text);
  }

  // ---------- Carteles: de a uno, arriba, en fila ----------
  private bannerQueue: string[] = [];
  private bannerNow: string | null = null;
  /** Cartel de festejo/aviso. Se muestran de a uno (los demás esperan en fila) y arriba, sin tapar al leñador. */
  banner(text: string) {
    if (this.bannerNow === text || this.bannerQueue.includes(text)) return;
    this.bannerQueue.push(text);
    // si se juntan muchos, los más viejos que esperan se descartan
    while (this.bannerQueue.length > BALANCE.firstMinute.bannerQueueMax) this.bannerQueue.shift();
    if (!this.bannerNow) this.nextBanner();
  }
  private nextBanner() {
    const text = this.bannerQueue.shift();
    this.bannerNow = text ?? null;
    if (!text) return;
    const ms = BALANCE.firstMinute.bannerSeconds * 1000;
    const b = document.createElement('div');
    b.className = 'banner';
    b.style.animationDuration = `${ms}ms`;
    b.textContent = text;
    this.root.appendChild(b);
    setTimeout(() => {
      b.remove();
      this.nextBanner();
    }, ms);
  }

  /** Arranque limpio: `fresh` esconde la barra de valor; `extras` muestra misiones y ropa. */
  setOnboardingUI(fresh: boolean, extras: boolean) {
    this.root.classList.toggle('fresh', fresh);
    this.root.classList.toggle('noextras', !extras);
  }

  /** Ajustes: idioma y reiniciar (el reinicio ya no está a mano en la barra). */
  settingsModal(onReset: () => void, onClose: () => void) {
    const L = tr();
    this.modal(`<h2>${L.settings}</h2>`, [
      {
        label: `🌐 ${L.langOther}`,
        onClick: () => {
          setLang(lang === 'en' ? 'es' : 'en');
          onClose();
        },
      },
      { label: L.resetBtn, cls: 'danger', onClick: onReset },
      { label: L.close, cls: 'primary', onClick: onClose },
    ]);
  }

  /** Muestra una ventana modal con botones. */
  modal(html: string, buttons: { label: string; cls?: string; onClick: () => void }[]) {
    const m = $('#modal', this.root);
    const box = $('#modalBox', this.root);
    box.innerHTML = html + '<div class="btns"></div>';
    const btns = $('.btns', box);
    for (const b of buttons) {
      const el = document.createElement('button');
      el.className = 'mbtn ' + (b.cls ?? '');
      el.textContent = b.label;
      el.addEventListener('click', () => {
        m.classList.add('hidden');
        b.onClick();
      });
      btns.appendChild(el);
    }
    m.classList.remove('hidden');
  }

  /**
   * Ventana "¡Volviste!": ganancias mientras no estabas y/o regalo diario.
   * offlineGold 0 = no mostrar esa parte. daily false = no mostrar el regalo.
   */
  comebackHTML(offlineGold: number, offlineMinutes: number, daily: boolean): string {
    const L = tr();
    let html = '';
    if (offlineGold > 0) {
      const h = Math.floor(offlineMinutes / 60);
      const m = offlineMinutes % 60;
      const time = h > 0 ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`;
      html += `<h2>${L.welcomeBack}</h2>
        <p>${L.offlineText(time)}</p>
        <p class="big offline">${L.offlineEarned}: <b>🪙 ${fmt(offlineGold)}</b></p>`;
    }
    if (daily) {
      const streak = GameState.dailyNextStreak;
      const base = streak <= 6 ? 1 : streak - 5;
      let cells = '';
      for (let n = base; n < base + 7; n++) {
        const cls = n < streak ? 'done' : n === streak ? 'today' : 'locked';
        const label = n === streak ? L.dailyToday : L.dailyDay(n);
        cells += `<div class="dcell ${cls}"><span>${label}</span><b>${n < streak ? '✔' : '🪙'}</b><i>${fmt(GameState.dailyGold(n))}</i></div>`;
      }
      html += `<h2>${L.dailyTitle}</h2>
        <div class="daily">${cells}</div>
        <p class="small">${L.dailyTomorrow(fmt(GameState.dailyGold(streak + 1)))}</p>`;
    }
    return html;
  }

  /** Texto del resumen de venta. */
  saleSummaryHTML(): string {
    const d = GameState.data;
    const L = tr();
    const newMult = Math.round((d.multiplier + BALANCE.prestige.multiplierPerSale) * 100) / 100;
    const nextValue = plankValue(d.territory + 1, 0) / plankValue(d.territory, 0);
    const st = stageName(companyStage(d.levels, d.zones));
    return `
      <h2>${L.soldTitle}</h2>
      <p class="big">${L.soldFor(st, territoryName(d.territory), fmt(d.earnedThisTerritory))}</p>
      <ul>
        <li>${L.permMult}: <b>x${d.multiplier} → x${newMult}</b></li>
        <li>${L.salesCount}: <b>${d.sales + 1}</b></li>
        <li>${L.nextTerr}: <b>${territoryName(d.territory + 1)}</b> ${L.bigger}</li>
        <li>${L.harderTrees(nextValue.toFixed(1))}</li>
        <li>${L.newGoal}: <b>🪙 ${fmt(saleGoal(d.territory + 1))}</b></li>
        <li>${L.starsEarned(GameState.starsForSale)}</li>
      </ul>
      <p class="small">${L.soldNote}</p>`;
  }
}
