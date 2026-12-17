/** Capa de interfaz HTML encima del juego (plata, meta, botones, carteles, números flotantes). */
import { Sound } from './sound';

export interface HudCallbacks {
  onReset: () => void;
  onPause: (p: boolean) => void;
}

export class HUD {
  private root = document.getElementById('hud')!;
  private moneyEl: HTMLElement;
  private placeEl: HTMLElement;
  private goalFill: HTMLElement;
  private goalText: HTMLElement;
  private hintEl: HTMLElement;
  private statsEl!: HTMLElement;
  private statsKey = '';
  private bannerEl: HTMLElement;
  private muteBtn: HTMLButtonElement;
  private panel: HTMLElement;
  private floatRoot: HTMLElement;
  private bannerTimer = 0;
  private lastMoney = -1;

  constructor(private cb: HudCallbacks) {
    this.root.innerHTML = `
      <div class="top">
        <div class="money"><span class="coin">$</span><b id="money">0</b></div>
        <div class="center">
          <div class="place" id="place"></div>
          <div class="stats" id="stats"></div>
          <div class="goal"><div class="fill" id="goalFill"></div><div class="goalText" id="goalText"></div></div>
        </div>
        <div class="btns"><button class="icon" id="mute"></button><button class="icon" id="gear">⚙️</button></div>
      </div>
      <button class="shopBtn" id="shopBtn">🛒<span class="badge" id="shopBadge"></span></button>
      <div class="market" id="market"><div class="marketBox"><h3>🛒 MARKET</h3><div id="marketList"></div><button class="close" id="marketClose">Back to game</button></div>
      </div>
      <div class="hint" id="hint"></div>
      <div class="banner" id="banner"></div>
      <div class="floats" id="floats"></div>
      <div class="panel" id="panel">
        <div class="panelBox">
          <h3>Settings</h3>
          <button id="lookBtn" class="ok">Change chef</button>
          <button id="reset" class="danger">Restart game</button>
          <button id="close" class="ok">Back to game</button>
        </div>
      </div>`;
    this.moneyEl = this.root.querySelector('#money')!;
    this.placeEl = this.root.querySelector('#place')!;
    this.goalFill = this.root.querySelector('#goalFill')!;
    this.goalText = this.root.querySelector('#goalText')!;
    this.hintEl = this.root.querySelector('#hint')!;
    this.statsEl = this.root.querySelector('#stats')!;
    this.bannerEl = this.root.querySelector('#banner')!;
    this.floatRoot = this.root.querySelector('#floats')!;
    this.panel = this.root.querySelector('#panel')!;
    this.muteBtn = this.root.querySelector('#mute')!;
    this.muteBtn.onclick = () => {
      Sound.setMuted(!Sound.muted);
      this.refreshMute();
    };
    this.refreshMute();
    this.root.querySelector<HTMLButtonElement>('#lookBtn')!.onclick = () => {
      this.root.querySelector('#panel')!.classList.remove('show');
      this.onLook();
    };
    const resetBtn = this.root.querySelector<HTMLButtonElement>('#reset')!;
    let armed = false;
    resetBtn.onclick = () => {
      if (!armed) {
        armed = true;
        resetBtn.textContent = 'Tap again to confirm';
        return;
      }
      armed = false;
      resetBtn.textContent = 'Restart game';
      this.panel.classList.remove('show');
      cb.onPause(false);
      cb.onReset();
    };
    const shopBtn = this.root.querySelector<HTMLButtonElement>('#shopBtn')!;
    shopBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    shopBtn.onclick = () => this.onShopOpen();
    this.root.querySelector<HTMLButtonElement>('#gear')!.onclick = () => {
      armed = false;
      resetBtn.textContent = 'Restart game';
      this.panel.classList.add('show');
      cb.onPause(true);
    };
    this.root.querySelector<HTMLButtonElement>('#close')!.onclick = () => {
      this.panel.classList.remove('show');
      cb.onPause(false);
    };
    // que tocar botones no mueva al jugador
    for (const b of this.root.querySelectorAll('button')) b.addEventListener('pointerdown', (e) => e.stopPropagation());
  }

  private refreshMute() {
    this.muteBtn.textContent = Sound.muted ? '🔇' : '🔊';
  }

  setMoney(v: number) {
    const r = Math.floor(v);
    if (r === this.lastMoney) return;
    if (r > this.lastMoney && this.lastMoney >= 0) {
      this.moneyEl.parentElement!.classList.remove('bump');
      void this.moneyEl.offsetWidth;
      this.moneyEl.parentElement!.classList.add('bump');
    }
    this.lastMoney = r;
    this.moneyEl.textContent = fmt(r);
  }

  setPlace(text: string) {
    if (this.placeEl.textContent !== text) this.placeEl.textContent = text;
  }

  /** Estrellas del servicio, atendidos y premios. */
  setStats(rating: number, served: number, awards: number, fame = 0) {
    const key = `${rating.toFixed(1)}|${served}|${awards}|${fame}`;
    if (key === this.statsKey) return;
    this.statsKey = key;
    this.statsEl.innerHTML = `<span>⭐ ${rating.toFixed(1)}</span><span>😊 ${fmt(served)}</span><span>🏆 ${awards}</span><span>🌟 ${fame}</span>`;
  }

  /** Cartelito de hora pico con los segundos que quedan (null = no hay). */
  setRush(secs: number | null) {
    let el = this.root.querySelector<HTMLElement>('#rush');
    if (!el) {
      el = document.createElement('div');
      el.id = 'rush';
      el.className = 'rush';
      this.root.appendChild(el);
    }
    el.classList.toggle('show', secs !== null);
    if (secs !== null) el.textContent = `🔥 RUSH HOUR · ${secs}s · prices x1.5`;
  }

  /** Platos limpios/sucios (desde NY). null = no se muestra. */
  setPlates(clean: number | null, dirty: number) {
    let el = this.root.querySelector<HTMLElement>('#plates');
    if (!el) {
      el = document.createElement('div');
      el.id = 'plates';
      el.className = 'plates';
      this.root.appendChild(el);
    }
    el.classList.toggle('show', clean !== null);
    if (clean === null) return;
    el.classList.toggle('low', clean <= 1);
    const t = `🍽 ${clean} clean · ${dirty} dirty`;
    if (el.textContent !== t) el.textContent = t;
  }

  setGoal(label: string, frac: number) {
    this.goalFill.style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`;
    if (this.goalText.textContent !== label) this.goalText.textContent = label;
  }

  hint(text: string | null) {
    if (!text) {
      this.hintEl.classList.remove('show');
      return;
    }
    this.hintEl.textContent = text;
    this.hintEl.classList.add('show');
  }

  banner(text: string, big = false) {
    this.bannerEl.textContent = text;
    this.bannerEl.className = 'banner show' + (big ? ' big' : '');
    clearTimeout(this.bannerTimer);
    this.bannerTimer = window.setTimeout(() => (this.bannerEl.className = 'banner'), 1700);
  }

  /** Número flotante en la pantalla (x, y en píxeles). */
  float(text: string, x: number, y: number, cls = '') {
    const el = document.createElement('div');
    el.className = 'float ' + cls;
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    this.floatRoot.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  /** Cartel grande con botón (ej.: mudarse de ciudad). */
  /** Botón del mercado: visible o no, y con aviso si hay algo para comprar. */
  setShop(visible: boolean, canBuy: boolean) {
    const b = this.root.querySelector<HTMLElement>('#shopBtn')!;
    b.style.display = visible ? 'block' : 'none';
    this.root.querySelector<HTMLElement>('#shopBadge')!.style.display = canBuy ? 'block' : 'none';
    b.classList.toggle('pulse', canBuy);
  }
  onShopOpen: () => void = () => {};
  /** Manito que señala el botón del mercado. */
  pointShop(on: boolean) {
    this.root.querySelector<HTMLElement>('#shopBtn')!.classList.toggle('point', on);
  }
  /** Lista del mercado. state: buy (te alcanza), poor (no te alcanza), owned. */
  showMarket(items: { id: string; icon: string; title: string; desc: string; cost: string; state: 'buy' | 'poor' | 'owned' }[], fame: number, onBuy: (id: string) => void, onClose: () => void) {
    const box = this.root.querySelector<HTMLElement>('#market')!;
    const list = this.root.querySelector<HTMLElement>('#marketList')!;
    const row = (it: (typeof items)[number]) => `<div class="mItem ${it.state}"><span class="mIcon">${it.icon}</span><div class="mText"><b>${it.title}</b><small>${it.desc}</small></div><button data-id="${it.id}" ${it.state !== 'buy' ? 'disabled' : ''}>${it.state === 'owned' ? '✔' : it.cost.startsWith('🌟') ? it.cost : '$' + it.cost}</button></div>`;
    const money = items.filter((i) => !i.id.startsWith('perk:'));
    const perks = items.filter((i) => i.id.startsWith('perk:'));
    list.innerHTML = money.map(row).join('') + `<h4 class="fameHead">🌟 FAME UPGRADES <small>(you have ${fame})</small></h4><p class="fameNote">Win awards to get famous. Fame upgrades last forever.</p>` + perks.map(row).join('');
    list.querySelectorAll<HTMLButtonElement>('button[data-id]').forEach((b) => {
      b.addEventListener('pointerdown', (e) => e.stopPropagation());
      b.onclick = () => onBuy(b.dataset.id!);
    });
    const close = this.root.querySelector<HTMLButtonElement>('#marketClose')!;
    close.addEventListener('pointerdown', (e) => e.stopPropagation());
    close.onclick = () => {
      box.classList.remove('show');
      onClose();
    };
    box.classList.add('show');
  }
  get marketOpen() {
    return this.root.querySelector<HTMLElement>('#market')!.classList.contains('show');
  }

  /**
   * Diario: entra girando. big = pantalla completa (intro / ciudad nueva), si no recorte chico arriba.
   * Se cierra solo o tocándolo.
   */
  private paperQueue: (() => void)[] = [];
  private paperBusy = false;
  newspaper(headline: string, sub: string, big: boolean, seconds: number, onClose?: () => void) {
    // las notas chicas salen de a una; si hay una a la vista, esperan su turno
    if (!big) {
      const show = () => this.showPaper(headline, sub, false, seconds, () => {
        this.paperBusy = false;
        const next = this.paperQueue.shift();
        if (next) next();
      });
      if (this.paperBusy) this.paperQueue.push(show);
      else show();
      return;
    }
    this.showPaper(headline, sub, true, seconds, onClose);
  }
  private showPaper(headline: string, sub: string, big: boolean, seconds: number, onClose?: () => void) {
    if (!big) this.paperBusy = true;
    const el = document.createElement('div');
    el.className = big ? 'paperWrap big' : 'paperWrap';
    const date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    el.innerHTML = `<div class="paper"><div class="pName">THE DAILY SLICE</div><div class="pDate">${date} · 25¢</div><div class="pHead">${headline}</div><div class="pSub">${sub}</div>${big ? '<div class="pTap">tap to start</div>' : ''}</div>`;
    const close = () => {
      if (!el.parentNode || el.classList.contains('out')) return;
      onClose?.();
      el.classList.add('out');
      setTimeout(() => el.remove(), 300);
    };
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      close();
    });
    this.root.appendChild(el);
    setTimeout(close, seconds * 1000);
  }

  /** Botón de ajustes "cambiar personaje". */
  onLook: () => void = () => {};
  /** Elegir personaje: flechas para el personaje y el color; el cambio se ve en el juego. */
  lookPicker(change: (dWho: number, dColor: number) => number, done: () => void) {
    const el = document.createElement('div');
    el.className = 'lookPick';
    el.innerHTML = `<div class="lpBox"><h3>Choose your chef</h3>
      <div class="lpRow"><button data-w="-1">◀</button><span>Character</span><button data-w="1">▶</button></div>
      <div class="lpRow"><button data-c="-1">◀</button><span>Color <i class="lpSw"></i></span><button data-c="1">▶</button></div>
      <button class="ok lpGo">Let's cook!</button></div>`;
    const sw = el.querySelector<HTMLElement>('.lpSw')!;
    const paint = (c: number) => (sw.style.background = '#' + c.toString(16).padStart(6, '0'));
    paint(change(0, 0));
    el.querySelectorAll<HTMLButtonElement>('button[data-w],button[data-c]').forEach((b) =>
      b.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        paint(change(Number(b.dataset.w ?? 0), Number(b.dataset.c ?? 0)));
      }),
    );
    el.querySelector<HTMLButtonElement>('.lpGo')!.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      el.remove();
      done();
    });
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.root.appendChild(el);
  }

  modal(title: string, body: string, button: string, onOk: () => void) {
    const el = document.createElement('div');
    el.className = 'panel show';
    el.innerHTML = `<div class="panelBox"><h2>${title}</h2><p>${body}</p><button class="ok">${button}</button></div>`;
    const b = el.querySelector('button')!;
    b.addEventListener('pointerdown', (e) => e.stopPropagation());
    b.onclick = () => {
      el.remove();
      onOk();
    };
    this.root.appendChild(el);
  }
}

export function fmt(n: number) {
  if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M';
  if (n >= 1e4) return (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + 'K';
  return String(Math.floor(n));
}
