/**
 * HUD en HTML (encima del juego 3D): oro, etapa de la empresa, territorio,
 * barra de venta, sonido, reinicio, mensajes guía y ventanas.
 * Las mejoras NO están acá: se compran pisando cuadros en el piso.
 */
import { BALANCE, COMPANY_STAGES, companyStage, plankValue, saleGoal, territoryInfo } from '../config/balance';
import { GameState, fmt } from '../systems/GameState';
import { Sound } from '../systems/Sound';

export interface HUDHandlers {
  sell(): void;
  reset(): void;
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
        </div>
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
      <div class="modal hidden" id="modal"><div class="box" id="modalBox"></div></div>
    `;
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

  /** Redibuja el HUD con el estado actual. */
  refresh() {
    const d = GameState.data;
    $('#gold span', this.root).textContent = fmt(d.gold);
    const st = COMPANY_STAGES[companyStage(d.levels)];
    $('#stage', this.root).textContent = `${st.icon} ${st.name}`;
    const t = territoryInfo(d.territory);
    $('#territory', this.root).innerHTML = `🌲 ${t.name} <b>· Terr. ${d.territory + 1}</b> <b class="mult">x${d.multiplier}</b>`;
    const p = GameState.saleProgress;
    $('#barFill', this.root).style.width = `${(p * 100).toFixed(1)}%`;
    $('#barText', this.root).textContent = GameState.canSell
      ? '¡Empresa lista para vender!'
      : `Valor empresa: ${fmt(d.earnedThisTerritory)} / ${fmt(GameState.goal)}`;
    $('#sellBtn', this.root).classList.toggle('show', GameState.canSell);
    $('#muteBtn', this.root).textContent = Sound.muted ? '🔇' : '🔊';
  }

  setHint(text: string | null) {
    const h = $('#hint', this.root);
    if (h.textContent !== (text ?? '')) h.textContent = text ?? '';
    h.classList.toggle('show', !!text);
  }

  /** Cartel grande en el centro (ej: "¡Nueva etapa!"). */
  banner(text: string) {
    const b = document.createElement('div');
    b.className = 'banner';
    b.textContent = text;
    this.root.appendChild(b);
    setTimeout(() => b.remove(), 2600);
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

  /** Texto del resumen de venta. */
  saleSummaryHTML(): string {
    const d = GameState.data;
    const now = territoryInfo(d.territory);
    const next = territoryInfo(d.territory + 1);
    const newMult = Math.round((d.multiplier + BALANCE.prestige.multiplierPerSale) * 100) / 100;
    const nextValue = plankValue(d.territory + 1, 0) / plankValue(d.territory, 0);
    const st = COMPANY_STAGES[companyStage(d.levels)];
    return `
      <h2>💼 ¡Vendiste tu empresa!</h2>
      <p class="big">Tu ${st.name.toLowerCase()} en ${now.name} se vendió por <b>🪙 ${fmt(d.earnedThisTerritory)}</b></p>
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
