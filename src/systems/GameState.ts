/**
 * Estado del juego + guardado automático en localStorage.
 *
 * "Local" = se reinicia al vender la empresa (oro, mejoras, progreso).
 * "Permanente" = se conserva para siempre (multiplicador, ventas, territorio).
 */
import {
  BALANCE,
  LookNeed,
  MissionId,
  PerkId,
  UpgradeId,
  ZONE_COUNT,
  missionsFor,
  perkCost,
  perkInfo,
  saleGoal,
  todayKey,
  upgradeCost,
  zeroLevels,
  zeroPerks,
  zoneCost,
} from '../config/balance';
import { CrazySDK } from './CrazySDK';

export interface SaveData {
  version: 1;
  // Local (por territorio)
  gold: number;
  earnedThisTerritory: number;
  levels: Record<UpgradeId, number>;
  zones: number; // zonas del mapa desbloqueadas (0 = sólo el bosque inicial)
  bossDone: boolean; // ya se taló el árbol gigante de este territorio
  // Permanente
  territory: number;
  multiplier: number;
  sales: number;
  lifetimeGold: number;
  stars: number; // estrellas sin gastar
  starsTotal: number;
  perks: Record<PerkId, number>; // mejoras permanentes
  bosses: number; // árboles gigantes talados (total)
  missionsDone: number; // misiones diarias cumplidas (total)
  daily: { day: string; prog: number[]; done: boolean[] };
  look: { hat: string; shirt: string; crewHat: string; crewShirt: string };
  tutorialStep: number; // 0..5 (5 = terminado)
  muted: boolean;
  // Volver mañana
  lastSeen: number; // fecha/hora (ms) del último guardado
  incomePerSec: number; // ritmo de ganancia medido mientras jugás
  dailyDay: string; // último día que cobró el premio diario (AAAA-MM-DD, hora local)
  dailyStreak: number; // días seguidos cobrados
  // Primer minuto limpio
  revealed: string[]; // cuadros de compra que ya aparecieron (los nuevos aparecen de a uno)
  extrasShown: boolean; // ya se mostraron los botones de misiones y ropa
}

/** Día local como texto AAAA-MM-DD. */
export function dayKey(t = Date.now()): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function freshSave(): SaveData {
  return {
    version: 1,
    gold: BALANCE.economy.startingGold,
    earnedThisTerritory: 0,
    levels: zeroLevels(),
    zones: 0,
    bossDone: false,
    territory: 0,
    multiplier: 1,
    sales: 0,
    lifetimeGold: 0,
    stars: 0,
    starsTotal: 0,
    perks: zeroPerks(),
    bosses: 0,
    missionsDone: 0,
    daily: { day: '', prog: [0, 0, 0], done: [false, false, false] },
    look: { hat: 'helmet', shirt: 'red', crewHat: 'helmet', crewShirt: 'blue' },
    tutorialStep: 0,
    muted: false,
    lastSeen: 0,
    incomePerSec: 0,
    dailyDay: '',
    dailyStreak: 0,
    revealed: ['axe'],
    extrasShown: false,
  };
}

type Listener = () => void;
export interface MissionDone {
  id: MissionId;
  stars: number;
}

class GameStateImpl {
  data: SaveData = freshSave();
  private listeners: Listener[] = [];
  private missionListeners: ((m: MissionDone) => void)[] = [];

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
        this.data = {
          ...base,
          ...parsed,
          levels: { ...base.levels, ...(parsed.levels ?? {}) },
          perks: { ...base.perks, ...(parsed.perks ?? {}) },
          look: { ...base.look, ...(parsed.look ?? {}) },
          daily: { ...base.daily, ...(parsed.daily ?? {}) },
        } as SaveData;
      }
    } catch {
      // localStorage bloqueado (modo incógnito, iframe, etc.): jugamos sin guardar.
      this.data = freshSave();
    }
  }

  save() {
    this.data.lastSeen = Date.now();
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
    this.windowEarned += amount;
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

  // ---------- Volver mañana ----------
  private windowEarned = 0;
  private windowSeconds = 0;

  /** Se llama mientras se juega (no en pausa): mide cuánto oro por segundo genera la empresa. */
  trackActive(dt: number) {
    this.windowSeconds += dt;
    if (this.windowSeconds < 30) return;
    const rate = this.windowEarned / this.windowSeconds;
    const a = BALANCE.comeback.incomeSmoothing;
    const d = this.data;
    d.incomePerSec = d.incomePerSec > 0 ? d.incomePerSec * (1 - a) + rate * a : rate;
    this.windowEarned = 0;
    this.windowSeconds = 0;
  }

  /** ¿Hay algo que trabaje solo? (sin ayudantes ni taladora no se gana offline) */
  get hasAutomation() {
    return this.data.levels.helpers > 0 || this.data.levels.harvester > 0;
  }

  /** Oro ganado mientras no estabas (0 si no corresponde). Calcular ANTES del primer guardado. */
  offlineEarnings(now = Date.now()): { gold: number; minutes: number } {
    const c = BALANCE.comeback;
    const d = this.data;
    if (!d.lastSeen || !this.hasAutomation || d.incomePerSec <= 0) return { gold: 0, minutes: 0 };
    const seconds = Math.min(c.offlineMaxHours * 3600, Math.max(0, (now - d.lastSeen) / 1000));
    if (seconds < c.offlineMinMinutes * 60) return { gold: 0, minutes: 0 };
    const gold = Math.floor(Math.min(d.incomePerSec * c.offlineRateFactor * seconds, this.goal * c.offlineMaxGoalFraction));
    if (gold < c.offlineMinGold) return { gold: 0, minutes: 0 };
    return { gold, minutes: Math.round(seconds / 60) };
  }

  /** ¿Ya puede cobrar el premio de hoy? */
  get dailyAvailable() {
    return this.data.dailyDay !== dayKey();
  }

  /** Día de racha que cobraría hoy (1..), contando si ayer cobró. */
  get dailyNextStreak() {
    const d = this.data;
    const yesterday = dayKey(Date.now() - 86400000);
    if (d.dailyDay === dayKey()) return d.dailyStreak;
    return d.dailyDay === yesterday ? d.dailyStreak + 1 : 1;
  }

  /** Oro del premio diario para un día de racha (1..). */
  dailyGold(streak: number) {
    const c = BALANCE.comeback;
    const i = Math.min(c.dailyGoalFraction.length, Math.max(1, streak)) - 1;
    return Math.max(c.dailyGoldMin[i], Math.round(this.goal * c.dailyGoalFraction[i]));
  }

  /** Cobra el premio de hoy. Devuelve el oro dado. */
  claimDaily(): number {
    if (!this.dailyAvailable) return 0;
    const streak = this.dailyNextStreak;
    const gold = this.dailyGold(streak);
    this.data.dailyStreak = streak;
    this.data.dailyDay = dayKey();
    this.grantGold(gold);
    return gold;
  }

  // ---------- Mejoras ----------
  costOf(id: UpgradeId) {
    return upgradeCost(id, this.data.levels[id], this.data.territory);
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
    // la Mueblería viene con un muelle y un barco de regalo (si no, no hay cómo vender los muebles)
    if (id === 'furniture' && this.data.levels.port === 0) this.data.levels.port = 1;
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

  // ---------- Misiones diarias ----------
  onMission(fn: (m: MissionDone) => void) {
    this.missionListeners.push(fn);
  }
  /** Las 3 misiones de hoy (si cambió el día, arranca de cero). */
  get missions() {
    const day = todayKey();
    const d = this.data;
    if (d.daily.day !== day) d.daily = { day, prog: [0, 0, 0], done: [false, false, false] };
    return missionsFor(day).map((m, i) => ({ ...m, prog: Math.min(m.target, d.daily.prog[i] ?? 0), done: !!d.daily.done[i] }));
  }
  /** Suma progreso a una misión ("max" = guarda el mejor valor, para la racha). */
  track(id: MissionId, amount = 1, max = false) {
    const list = this.missions;
    list.forEach((m, i) => {
      if (m.id !== id || m.done) return;
      const d = this.data.daily;
      d.prog[i] = max ? Math.max(d.prog[i] ?? 0, amount) : (d.prog[i] ?? 0) + amount;
      if (d.prog[i] >= m.target) {
        d.done[i] = true;
        this.data.stars += m.stars;
        this.data.starsTotal += m.stars;
        this.data.missionsDone += 1;
        this.save();
        for (const fn of this.missionListeners) fn({ id: m.id, stars: m.stars });
        this.emit();
      }
    });
  }

  // ---------- Ropa ----------
  lookUnlocked(need: LookNeed) {
    if (!need) return true;
    const d = this.data;
    return (
      d.sales >= (need.sales ?? 0) &&
      d.starsTotal >= (need.starsTotal ?? 0) &&
      d.missionsDone >= (need.missions ?? 0) &&
      d.bosses >= (need.bosses ?? 0)
    );
  }
  setLook(key: keyof SaveData['look'], id: string) {
    this.data.look[key] = id;
    this.save();
    this.emit();
  }

  // ---------- Mejoras permanentes (estrellas) ----------
  /** Multiplicador de TODAS las ventas (permanente x contratos). */
  get saleMult() {
    return this.data.multiplier * (1 + this.data.perks.contracts * BALANCE.perkFx.contractsValue);
  }
  perkCost(id: PerkId) {
    return perkCost(id, this.data.perks[id]);
  }
  perkMaxed(id: PerkId) {
    return this.data.perks[id] >= perkInfo(id).max;
  }
  /** Las ramas nuevas se abren al juntar estrellas en total. */
  perkUnlocked(id: PerkId) {
    return this.data.starsTotal >= perkInfo(id).unlock;
  }
  canBuyPerk(id: PerkId) {
    return this.perkUnlocked(id) && !this.perkMaxed(id) && this.data.stars >= this.perkCost(id);
  }
  buyPerk(id: PerkId): boolean {
    if (!this.canBuyPerk(id)) return false;
    this.data.stars -= this.perkCost(id);
    this.data.perks[id] += 1;
    this.applyStartPerks();
    this.save();
    this.emit();
    return true;
  }
  /** Estrellas que da vender ahora. */
  get starsForSale() {
    const s = BALANCE.stars;
    const extra = Math.max(0, Math.min(s.maxExtra, Math.floor(this.data.earnedThisTerritory / this.goal) - 1));
    return s.base + this.data.territory * s.perTerritory + extra * s.perExtraGoal;
  }
  /** Ayudantes y taladora "de arranque" (nunca bajan lo que ya tenés). */
  private applyStartPerks() {
    const d = this.data;
    d.levels.helpers = Math.max(d.levels.helpers, Math.min(BALANCE.upgrades.helpers.maxLevel, d.perks.crew));
    if (d.perks.machine > 0) d.levels.harvester = Math.max(d.levels.harvester, 1);
    d.zones = Math.max(d.zones, Math.min(ZONE_COUNT, d.perks.startZone));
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
    const stars = this.starsForSale;
    d.stars += stars;
    d.starsTotal += stars;
    d.multiplier = Math.round((d.multiplier + BALANCE.prestige.multiplierPerSale) * 100) / 100;
    d.territory += 1;
    d.gold = BALANCE.economy.startingGold;
    d.earnedThisTerritory = 0;
    d.levels = zeroLevels();
    d.zones = 0;
    d.bossDone = false;
    d.gold += d.perks.capital * BALANCE.perkFx.capitalGold * Math.pow(BALANCE.prestige.plankValueGrowth, d.territory);
    this.applyStartPerks();
    d.incomePerSec = 0; // territorio nuevo: se vuelve a medir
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
