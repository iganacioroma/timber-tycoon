/**
 * HUD en HTML (encima del juego 3D): oro, etapa de la empresa, territorio,
 * barra de venta, sonido, reinicio, mensajes guía y ventanas.
 * Las mejoras NO están acá: se compran pisando cuadros en el piso.
 */
import { BALANCE, COMPANY_STAGES, companyStage, plankValue, saleGoal } from '../config/balance';
import { GameState, fmt } from '../systems/GameState';
import { Sound } from '../systems/Sound';
import { lang, onLangChange, setLang, stageName, territoryName, tr } from '../i18n';

export interface HUDHandlers {
  sell(): void;
  reset(): void;
  /** Anuncio con recompensa (sólo versión CrazyGames). */
  rewarded(): void;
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
          <button class="adBtn" id="adBtn">📺 Oro gratis</button>
        </div>
        <div class="center">
          <div class="territory" id="territory"></div>
          <div class="bar"><div class="fill" id="barFill"></div><div class="barText" id="barText"></div></div>
          <button class="sell" id="sellBtn">💼 ¡Vender Empresa!</button>
        </div>
        <div class="right">
          <button class="icon lang" id="langBtn" title="Language / Idioma"></button>
          <button class="icon" id="muteBtn" title="Sound">🔊</button>
          <button class="icon" id="resetBtn" title="Reiniciar partida">↺</button>
        </div>
      </div>
      <div class="hint" id="hint"></div>
      <div class="modal hidden" id="modal"><div class="box" id="modalBox"></div></div>
    `;
    $('#sellBtn', this.root).addEventListener('click', () => this.handlers.sell());
    $('#resetBtn', this.root).addEventListener('click', () => this.handlers.reset());
    $('#adBtn', this.root).addEventListener('click', () => this.handlers.rewarded());
    $('#langBtn', this.root).addEventListener('click', () => setLang(lang === 'en' ? 'es' : 'en'));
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
    $('#langBtn', this.root).textContent = lang === 'en' ? 'EN' : 'ES';
    $('#sellBtn', this.root).classList.toggle('show', GameState.canSell);
    $('#muteBtn', this.root).textContent = Sound.muted ? '🔇' : '🔊';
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
      </ul>
      <p class="small">${L.soldNote}</p>`;
  }
}
