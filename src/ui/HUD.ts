/**
 * HUD en HTML (encima del canvas). Texto nítido en cualquier pantalla
 * y botones fáciles de tocar en el celular.
 */
import {
  BALANCE,
  UPGRADE_IDS,
  UpgradeId,
  axeDamage,
  axeSwingSeconds,
  harvesterInterval,
  sawProcessSeconds,
  sawValueMult,
  territoryInfo,
  truckCapacity,
  truckTripSeconds,
  truckCount,
  sawMouths,
  storageCapacity,
  carryCapacity,
  toolTier,
  saleGoal,
  plankValue,
} from '../config/balance';
import { GameState, fmt } from '../systems/GameState';
import { Sound } from '../systems/Sound';

export interface HUDHandlers {
  buy(id: UpgradeId): void;
  sell(): void;
  reset(): void;
}

const $ = <T extends HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;

export class HUD {
  private root: HTMLElement;
  private cards = new Map<UpgradeId, HTMLButtonElement>();
  private highlightUpgrades = false;
  private bottleneck: UpgradeId[] = [];

  constructor(private handlers: HUDHandlers) {
    this.root = document.getElementById('hud')!;
    this.root.innerHTML = `
      <div class="top">
        <div class="gold" id="gold">🪙 <span>0</span></div>
        <div class="center">
          <div class="territory" id="territory"></div>
          <div class="bar"><div class="fill" id="barFill"></div><div class="barText" id="barText"></div></div>
          <button class="sell" id="sellBtn">💼 ¡Vender Empresa!</button>
        </div>
        <div class="right">
          <button class="icon" id="muteBtn" title="Sonido">🔊</button>
          <button class="icon" id="resetBtn" title="Reiniciar partida">↺</button>
        </div>
      </div>
      <div class="hint" id="hint"></div>
      <div class="upgrades" id="upgrades"></div>
      <div class="modal hidden" id="modal"><div class="box" id="modalBox"></div></div>
    `;

    const ups = $('#upgrades', this.root);
    for (const id of UPGRADE_IDS) {
      const u = BALANCE.upgrades[id];
      const b = document.createElement('button');
      b.className = 'card';
      b.innerHTML = `
        <div class="ic">${u.icon}</div>
        <div class="nm">${u.name} <span class="lv"></span></div>
        <div class="fx"></div>
        <div class="cost"></div>`;
      b.addEventListener('click', () => this.handlers.buy(id));
      ups.appendChild(b);
      this.cards.set(id, b);
    }

    $('#sellBtn', this.root).addEventListener('click', () => this.handlers.sell());
    $('#resetBtn', this.root).addEventListener('click', () => this.handlers.reset());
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

  /** Redibuja todo el HUD con el estado actual. */
  refresh() {
    const d = GameState.data;
    $('#gold span', this.root).textContent = fmt(d.gold);
    const t = territoryInfo(d.territory);
    $('#territory', this.root).innerHTML = `🌲 ${t.name} <b>· Terr. ${d.territory + 1}</b> <b class="mult">x${d.multiplier}</b>`;
    const p = GameState.saleProgress;
    $('#barFill', this.root).style.width = `${(p * 100).toFixed(1)}%`;
    $('#barText', this.root).textContent = GameState.canSell
      ? '¡Empresa lista para vender!'
      : `Valor empresa: ${fmt(d.earnedThisTerritory)} / ${fmt(GameState.goal)}`;
    $('#sellBtn', this.root).classList.toggle('show', GameState.canSell);
    $('#muteBtn', this.root).textContent = Sound.muted ? '🔇' : '🔊';

    for (const id of UPGRADE_IDS) {
      const b = this.cards.get(id)!;
      const lvl = d.levels[id];
      const maxed = GameState.isMaxed(id);
      const can = GameState.canBuy(id);
      if (id === 'axe') {
        const tier = BALANCE.upgrades.axe.tiers[toolTier(lvl)];
        $('.ic', b).textContent = tier.icon;
        $('.nm', b).firstChild!.textContent = `${tier.name} `;
      }
      $('.lv', b).textContent = id === 'harvester' && lvl === 0 ? '' : `Nv ${lvl}`;
      $('.fx', b).textContent = this.effectText(id, lvl);
      $('.cost', b).textContent = maxed ? 'MAX' : `${id === 'harvester' && lvl === 0 ? 'Comprar ' : ''}🪙 ${fmt(GameState.costOf(id))}`;
      b.classList.toggle('afford', can);
      b.classList.toggle('maxed', maxed);
      b.classList.toggle('pulse', this.highlightUpgrades && can);
      b.classList.toggle('warn', this.bottleneck.includes(id) && !maxed);
    }
  }

  private effectText(id: UpgradeId, lvl: number): string {
    switch (id) {
      case 'axe':
        return `Daño ${axeDamage(lvl).toFixed(1)} · lleva ${carryCapacity(lvl)} · ${axeSwingSeconds(lvl).toFixed(2)}s`;
      case 'harvester':
        return lvl === 0 ? 'Tala sola + cinta más larga' : `1 tronco / ${harvesterInterval(lvl).toFixed(1)}s · cinta +`;
      case 'saw':
        return `${sawMouths(lvl)} boca${sawMouths(lvl) > 1 ? 's' : ''} · ${sawProcessSeconds(lvl).toFixed(2)}s · x${sawValueMult(lvl).toFixed(1)}`;
      case 'helpers':
        return `${lvl} ayudantes`;
      case 'storage':
        return `Guarda ${storageCapacity(lvl)} tablones`;
      case 'truck':
        return `${truckCount(lvl)} camión${truckCount(lvl) > 1 ? 'es' : ''} · ${truckCapacity(lvl)} c/u · ${truckTripSeconds(lvl).toFixed(1)}s`;
    }
  }

  setHint(text: string | null) {
    const h = $('#hint', this.root);
    h.textContent = text ?? '';
    h.classList.toggle('show', !!text);
  }

  /** Marca en rojo las mejoras que destraban el cuello de botella actual. */
  setBottleneck(ids: UpgradeId[]) {
    if (ids.join() === this.bottleneck.join()) return;
    this.bottleneck = ids;
    this.refresh();
  }

  setUpgradeHighlight(on: boolean) {
    if (this.highlightUpgrades === on) return;
    this.highlightUpgrades = on;
    this.refresh();
  }

  /** Muestra una ventana modal. Los botones devuelven su índice. */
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

  /** Texto del resumen de venta. */
  saleSummaryHTML(): string {
    const d = GameState.data;
    const now = territoryInfo(d.territory);
    const next = territoryInfo(d.territory + 1);
    const newMult = Math.round((d.multiplier + BALANCE.prestige.multiplierPerSale) * 100) / 100;
    const nextValue = plankValue(d.territory + 1, 0) / plankValue(d.territory, 0);
    return `
      <h2>💼 ¡Vendiste tu aserradero!</h2>
      <p class="big">${now.name} se vendió por <b>🪙 ${fmt(d.earnedThisTerritory)}</b></p>
      <ul>
        <li>Multiplicador permanente: <b>x${d.multiplier} → x${newMult}</b></li>
        <li>Empresas vendidas: <b>${d.sales + 1}</b></li>
        <li>Próximo territorio: <b>${next.name}</b> (más grande)</li>
        <li>Árboles más duros, madera <b>x${nextValue.toFixed(1)}</b> más cara</li>
        <li>Nueva meta: <b>🪙 ${fmt(saleGoal(d.territory + 1))}</b></li>
      </ul>
      <p class="small">Tu oro y mejoras vuelven a cero, pero el multiplicador queda para siempre.</p>`;
  }
}
