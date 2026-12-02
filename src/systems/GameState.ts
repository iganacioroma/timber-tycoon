/**
 * Estado del juego + guardado automático en localStorage.
 *
 * "Local" = se reinicia al vender la empresa (oro, mejoras, progreso).
 * "Permanente" = se conserva para siempre (multiplicador, ventas, territorio).
 */
import { BALANCE, UpgradeId, ZONE_COUNT, saleGoal, upgradeCost, zoneCost } from '../config/balance';
import { CrazySDK } from './CrazySDK';

export interface SaveData {
  version: 1;
  // Local (por territorio)
  gold: number;
  earnedThisTerritory: number;
  levels: Record<UpgradeId, number>;
  zones: number; // zonas del mapa desbloqueadas (0 = sólo el bosque inicial)
  // Permanente
  territory: number;
  multiplier: number;
  sales: number;
  lifetimeGold: number;
  tutorialStep: number; // 0..5 (5 = terminado)
  muted: boolean;
}

function freshSave(): SaveData {
  return {
    version: 1,
    gold: BALANCE.economy.startingGold,
    earnedThisTerritory: 0,
    levels: { axe: 0, helpers: 0, harvester: 0, saw: 0, storage: 0, truck: 0 },
    zones: 0,
    territory: 0,
    multiplier: 1,
    sales: 0,
    lifetimeGold: 0,
    tutorialStep: 0,
    muted: false,
  };
}

type Listener = () => void;

class GameStateImpl {
  data: SaveData = freshSave();
  private listeners: Listener[] = [];

  /** Cualquier parte del juego puede escuchar cambios (el HUD lo usa). */
  onChange(fn: Listener) {
    this.listeners.push(fn);
  }
  emit() {
    for (const fn of this.listeners) fn();
  }

  load() {
    try {
      const raw = CrazySDK.getItem(BALANCE.save.key);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SaveData>;
        const base = freshSave();
        this.data = { ...base, ...parsed, levels: { ...base.levels, ...(parsed.levels ?? {}) } } as SaveData;
      }
    } catch {
      // localStorage bloqueado (modo incógnito, iframe, etc.): jugamos sin guardar.
      this.data = freshSave();
    }
  }

  save() {
    try {
      CrazySDK.setItem(BALANCE.save.key, JSON.stringify(this.data));
    } catch {
      /* sin guardado disponible */
    }
  }

  /** Borra todo y empieza de cero (botón "Reiniciar"). */
  reset() {
    const muted = this.data.muted;
    this.data = freshSave();
    this.data.muted = muted;
    this.save();
    this.emit();
  }

  // ---------- Oro ----------
  addGold(amount: number) {
    this.data.gold += amount;
    this.data.earnedThisTerritory += amount;
    this.data.lifetimeGold += amount;
    this.emit();
  }

  /** Oro de regalo (anuncio con recompensa): no cuenta para el valor de la empresa. */
  grantGold(amount: number) {
    this.data.gold += amount;
    this.save();
    this.emit();
  }

  // ---------- Mejoras ----------
  costOf(id: UpgradeId) {
    return upgradeCost(id, this.data.levels[id]);
  }
  isMaxed(id: UpgradeId) {
    return this.data.levels[id] >= BALANCE.upgrades[id].maxLevel;
  }
  canBuy(id: UpgradeId) {
    return !this.isMaxed(id) && this.data.gold >= this.costOf(id);
  }
  buy(id: UpgradeId): boolean {
    if (!this.canBuy(id)) return false;
    this.data.gold -= this.costOf(id);
    this.data.levels[id] += 1;
    this.save();
    this.emit();
    return true;
  }

  /** Gasta oro de a poco (cuadros de compra en el piso). */
  spendGold(amount: number) {
    this.data.gold = Math.max(0, this.data.gold - amount);
    this.emit();
  }
  /** Sube un nivel ya pagado (por un cuadro de compra). */
  levelUp(id: UpgradeId) {
    if (this.isMaxed(id)) return;
    this.data.levels[id] += 1;
    this.save();
    this.emit();
  }

  // ---------- Zonas del mapa ----------
  /** Costo de la próxima zona (null si ya están todas). */
  get nextZoneCost(): number | null {
    return this.data.zones < ZONE_COUNT ? zoneCost(this.data.zones, this.data.territory) : null;
  }
  /** Desbloquea la próxima zona (ya pagada por el cuadro). */
  unlockZone() {
    if (this.data.zones >= ZONE_COUNT) return;
    this.data.zones += 1;
    this.save();
    this.emit();
  }

  // ---------- Vender empresa ----------
  get goal() {
    return saleGoal(this.data.territory);
  }
  get saleProgress() {
    return Math.min(1, this.data.earnedThisTerritory / this.goal);
  }
  get canSell() {
    return this.saleProgress >= 1;
  }

  /** Vende la empresa: suma multiplicador, pasa de territorio y reinicia la economía local. */
  sellCompany() {
    if (!this.canSell) return;
    const d = this.data;
    d.sales += 1;
    d.multiplier = Math.round((d.multiplier + BALANCE.prestige.multiplierPerSale) * 100) / 100;
    d.territory += 1;
    d.gold = BALANCE.economy.startingGold;
    d.earnedThisTerritory = 0;
    d.levels = { axe: 0, helpers: 0, harvester: 0, saw: 0, storage: 0, truck: 0 };
    d.zones = 0;
    this.save();
    this.emit();
  }
}

export const GameState = new GameStateImpl();

/** Formatea números grandes: 1234 -> 1.2K, 2500000 -> 2.5M */
export function fmt(n: number): string {
  if (n < 1000) return Math.floor(n).toString();
  const units = ['K', 'M', 'B', 'T', 'Qa', 'Qi'];
  let u = -1;
  let v = n;
  while (v >= 1000 && u < units.length - 1) {
    v /= 1000;
    u++;
  }
  return (v >= 100 ? v.toFixed(0) : v.toFixed(1)).replace(/\.0$/, '') + units[u];
}
