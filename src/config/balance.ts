/**
 * ============================================================
 *  BALANCE DEL JUEGO  (el único archivo que hay que tocar para
 *  cambiar números: costos, tiempos, valores, metas)
 * ============================================================
 *
 * Regla general: cada mejora tiene un costo base y un "crecimiento".
 *   costo(nivel) = costoBase * crecimiento ^ nivel
 * Ejemplo: costoBase 20, crecimiento 1.6 -> 20, 32, 51, 82, 131...
 *
 * Los territorios hacen todo más grande: árboles más duros (más HP),
 * madera más cara y una meta de venta más alta.
 */

export const BALANCE = {
  // ---------- Jugador ----------
  player: {
    speed: 230, // píxeles por segundo
    carryCapacity: 10, // troncos que puede llevar con la herramienta inicial
    carryPerToolTier: 5, // +5 troncos por cada herramienta nueva
    chopRange: 70, // distancia para talar automáticamente
    pickupRange: 80, // distancia para levantar troncos del piso (efecto imán)
  },

  // ---------- Árboles ----------
  tree: {
    baseHp: 4, // golpes necesarios con hacha nivel 0 en el territorio 1
    logsDropped: 3, // troncos que suelta al caer
    respawnSeconds: 7, // segundos hasta que vuelve a crecer
  },

  // ---------- Economía base ----------
  economy: {
    plankBaseValue: 5, // oro que vale un tablón (antes de mejoras y multiplicador)
    startingGold: 0,
  },

  // ---------- Las 6 mejoras (se compran pisando cuadros en el piso) ----------
  upgrades: {
    axe: {
      name: 'Hacha',
      icon: '🪓',
      baseCost: 10,
      growth: 1.55,
      maxLevel: 15,
      // efecto por nivel
      baseDamage: 1,
      damagePerLevel: 0.6, // daño = baseDamage + nivel * damagePerLevel
      baseSwingSeconds: 0.5,
      swingMultPerLevel: 0.93, // cada nivel golpea un 7% más rápido
      minSwingSeconds: 0.18,
      // Cada N niveles cambia la herramienta (se ve en el mapa y en el botón)
      levelsPerTier: 4,
      tiers: [
        { name: 'Hacha', icon: '🪓' },
        { name: 'Hacha doble', icon: '🪓' },
        { name: 'Motosierra', icon: '🪚' },
        { name: 'Motosierra Pro', icon: '🪚' },
      ],
    },
    harvester: {
      name: 'Taladora',
      icon: '🚜',
      baseCost: 40, // nivel 1 = la comprás por primera vez
      growth: 1.6,
      maxLevel: 15,
      // La taladora es una máquina que anda sola: va al mejor árbol abierto, lo corta,
      // junta los troncos y los deja en el aro más cercano.
      baseIntervalSeconds: 4.5, // segundos que tarda en cortar un árbol (nivel 1)
      intervalMultPerLevel: 0.86,
      minIntervalSeconds: 0.7,
      levelsPerMachine: 4, // cada 4 niveles suma otra máquina (nivel 1, 5, 9, 13)
      maxMachines: 4,
      baseLoad: 9, // troncos que lleva (nivel 1)
      loadPerLevel: 3,
      speed: 170, // px/s (nivel 1)
      speedPerLevel: 8,
      // La cinta crece hacia el bosque: el lugar para dejar troncos queda más cerca
      beltBaseLength: 130, // largo de la cinta sin taladora (px)
      beltPerLevel: 70, // cuánto crece por nivel
    },
    saw: {
      name: 'Sierra',
      icon: '⚙️',
      baseCost: 20,
      growth: 1.5,
      maxLevel: 15,
      baseProcessSeconds: 1.6, // segundos por tronco
      processMultPerLevel: 0.88,
      minProcessSeconds: 0.25,
      valueBonusPerLevel: 0.2, // +20% valor del tablón por nivel
      levelsPerMouth: 3, // cada 3 niveles el aserradero suma una boca (sierra en paralelo)
      maxMouths: 4,
      queueWarning: 8, // troncos esperando para avisar "Sierra saturada"
    },
    helpers: {
      name: 'Ayudante',
      icon: '👷',
      baseCost: 25,
      growth: 1.9,
      maxLevel: 10, // nivel = cantidad de ayudantes
      speed: 150, // px/s (el jugador va a 230)
      swingSeconds: 0.7,
      damageFactor: 0.6, // pegan 60% de lo que pega tu herramienta actual
      carry: 5, // troncos que lleva cada ayudante
    },
    storage: {
      name: 'Acopio',
      icon: '🏗️',
      baseCost: 18,
      growth: 1.6,
      maxLevel: 15,
      baseCapacity: 8, // tablones que entran en el acopio
      capacityPerLevel: 6,
    },
    // ---------- Cadena de producción (zona de fábricas, abajo del predio) ----------
    furniture: {
      name: 'Mueblería',
      icon: '🪑',
      baseCost: 1500, // nivel 1 = la construís
      growth: 1.75,
      maxLevel: 10,
      planksPerItem: 3, // tablones que usa para un mueble
      baseCraftSeconds: 3.2,
      craftMultPerLevel: 0.88,
      minCraftSeconds: 0.6,
      baseValueMult: 2.0, // un mueble vale (suma de sus tablones) x esto
      valueMultPerLevel: 0.15,
    },
    port: {
      name: 'Puerto',
      icon: '🚢',
      baseCost: 3000,
      growth: 1.75,
      maxLevel: 10,
      baseShipCapacity: 10, // productos por viaje
      shipCapacityPerLevel: 5,
      baseTripSeconds: 18,
      tripMultPerLevel: 0.92,
      minTripSeconds: 7,
      exportBonusPerLevel: 0.1, // +10% por nivel sobre el valor de muebles y papel
      idleDepartSeconds: 8,
      dockWaitMax: 40, // productos que entran en el muelle esperando barco
    },
    paper: {
      name: 'Papelera',
      icon: '📜',
      baseCost: 5000,
      growth: 1.75,
      maxLevel: 10,
      logsPerRoll: 4, // aserrín de N troncos aserrados = 1 rollo de papel
      baseCraftSeconds: 2.6,
      craftMultPerLevel: 0.88,
      minCraftSeconds: 0.5,
      baseValueFrac: 0.6, // rollo vale (suma de esos troncos) x esto: es plata extra del aserrín
      valueFracPerLevel: 0.1,
    },
    truck: {
      name: 'Camión',
      icon: '🚚',
      baseCost: 20,
      growth: 1.55,
      maxLevel: 15,
      baseCapacity: 6, // tablones por viaje
      capacityPerLevel: 2,
      levelsPerTruck: 3, // cada 3 niveles se abre otro lugar en el patio = otro camión
      maxTrucks: 4,
      baseTripSeconds: 7, // ida y vuelta
      tripMultPerLevel: 0.92,
      minTripSeconds: 2.5,
      idleDepartSeconds: 8, // si tiene carga y nadie le trae nada, sale solo
    },
  },

  // ---------- Vender empresa / mudarse ----------
  prestige: {
    baseGoal: 12000, // oro ganado en el territorio 1 para poder vender (con zonas el juego es más largo)
    goalGrowth: 3.8, // cada territorio pide x3.8 más
    costGrowth: 2.4, // las mejoras cuestan x2.4 más por territorio (como sube la madera)
    multiplierPerSale: 0.5, // +0.5x permanente por cada venta
    treeHpGrowth: 1.7, // árboles x1.7 más duros por territorio
    plankValueGrowth: 2.4, // madera x2.4 más cara por territorio
    worldWidthBase: 1900,
    worldWidthPerTerritory: 250,
    worldWidthMax: 2900,
    worldHeight: 1000,
    treesBase: 14,
    treesPerTerritory: 4,
    treesMax: 34,
  },

  // ---------- Zonas nuevas del mapa (se compran pisando el cuadro de la "tranquera") ----------
  // Se desbloquean en orden. Cada zona tiene árboles más duros pero que valen más.
  //   cost: oro para desbloquear (en el territorio 1; después se multiplica como la madera)
  //   hpMult: cuánto más duros son los árboles que los del bosque inicial
  //   valueMult: cuánto más vale cada tronco de esa zona
  //   trees: cuántos árboles talables tiene
  zones: [
    { id: 'pine', icon: '🌲', cost: 600, hpMult: 1.5, valueMult: 1.6, trees: 12 },
    { id: 'oak', icon: '🌳', cost: 3000, hpMult: 2.2, valueMult: 2.5, trees: 12 },
    { id: 'snow', icon: '🏔️', cost: 12000, hpMult: 3.2, valueMult: 4, trees: 12 },
    { id: 'sequoia', icon: '🌲', cost: 40000, hpMult: 4.5, valueMult: 6, trees: 10 },
  ],
  zoneStageLevels: 4, // cada zona desbloqueada suma como 4 niveles para la etapa de la empresa

  // ---------- Pedidos (se juntan tablones en el ACOPIO y pagan con bonus) ----------
  orders: {
    firstDelaySeconds: 40, // después del tutorial
    cooldownSeconds: 60, // entre un pedido y el siguiente
    minPlanks: 6,
    sizeMin: 0.8, // el pedido pide entre 80% y 115% de lo que entra en el acopio
    sizeMax: 1.15, // (si pide más de lo que entra, hay que agrandar el acopio a tiempo)
    baseSeconds: 30, // tiempo para cumplirlo = base + por tablón
    secondsPerPlank: 1.2,
    bonus: 1.8, // paga x1.8 lo que valen esos tablones
  },

  // ---------- Árbol dorado (aparece de a ratos) ----------
  golden: {
    everySeconds: 80,
    lastsSeconds: 35,
    valueMult: 5, // sus troncos valen x5
  },

  // ---------- Estrellas y mejoras permanentes (al vender la empresa) ----------
  stars: {
    base: 3, // estrellas por vender
    perTerritory: 2, // + por cada territorio avanzado
    perExtraGoal: 1, // + 1 por cada meta extra que superaste (máx 5)
    maxExtra: 5,
  },
  perks: [
    { id: 'capital', icon: '💰', max: 5, baseCost: 1, costStep: 1 }, // empezás con oro
    { id: 'sharp', icon: '🪓', max: 5, baseCost: 1, costStep: 1 }, // +15% daño
    { id: 'boots', icon: '👟', max: 5, baseCost: 1, costStep: 1 }, // +8% velocidad
    { id: 'contracts', icon: '🤝', max: 10, baseCost: 2, costStep: 1 }, // +10% a todas las ventas
    { id: 'crew', icon: '👷', max: 3, baseCost: 2, costStep: 2 }, // empezás con ayudantes
    { id: 'machine', icon: '🚜', max: 1, baseCost: 3, costStep: 0 }, // empezás con taladora
    { id: 'vip', icon: '📋', max: 4, baseCost: 2, costStep: 1 }, // pedidos pagan +0.5x
    { id: 'luck', icon: '✨', max: 3, baseCost: 2, costStep: 2 }, // más árboles dorados
  ],
  perkFx: {
    capitalGold: 150, // oro inicial por nivel (x crecimiento de la madera por territorio)
    sharpDamage: 0.15,
    bootsSpeed: 0.08,
    contractsValue: 0.1,
    vipBonus: 0.25,
    luckFaster: 0.3, // árbol dorado 30% más seguido por nivel
  },

  // ---------- Cuadros de compra ----------
  pads: {
    secondsToFill: 1.0, // cuánto tarda en "cobrar" una mejora parado arriba
  },

  // ---------- Anuncios (SÓLO en la versión de CrazyGames) ----------
  ads: {
    /** Botón "📺 Oro gratis": aparece cada tantos segundos. */
    rewardedCooldownSeconds: 150,
    /** Cuánto oro da: esta fracción de la meta de venta del territorio actual. */
    rewardedGoldGoalFraction: 0.08,
    /** Mínimo de oro que da. */
    rewardedGoldMin: 40,
  },

  // ---------- Guardado ----------
  save: {
    key: 'timber-tycoon-save-v1',
    autosaveSeconds: 5,
  },
} as const;

/**
 * Etapas de la empresa: se suben sumando niveles de todas las mejoras.
 * Cada etapa cambia el predio (piso, oficina, grúa, contenedores...).
 */
export const COMPANY_STAGES = [
  { name: 'Aserradero familiar', icon: '🏚️', minLevels: 0 },
  { name: 'Aserradero mediano', icon: '🏠', minLevels: 10 },
  { name: 'Planta industrial', icon: '🏭', minLevels: 24 },
  { name: 'Fábrica internacional', icon: '🌎', minLevels: 40 },
] as const;

/** Territorios: nombre y colores del pasto / follaje. Se repiten en ciclo. */
export const TERRITORIES = [
  { name: 'Bosque Verde', grass: 0x6fbf4a, grassDark: 0x5aa83b, leaf: 0x2f8f3a, leafLight: 0x46b04c },
  { name: 'Valle Otoñal', grass: 0xa9b84a, grassDark: 0x94a23c, leaf: 0xd9772b, leafLight: 0xf0a040 },
  { name: 'Pinar Nevado', grass: 0xe6eef2, grassDark: 0xcfdbe2, leaf: 0x2c6e5a, leafLight: 0x3f8c72 },
  { name: 'Selva Roja', grass: 0x4e9a5a, grassDark: 0x3f8449, leaf: 0xb8333f, leafLight: 0xd9505a },
  { name: 'Cañón Dorado', grass: 0xd9b46a, grassDark: 0xc49d55, leaf: 0x7a9b2c, leafLight: 0x98ba3c },
] as const;

// ---------- Fórmulas (usan los números de arriba) ----------

export type UpgradeId = 'axe' | 'helpers' | 'harvester' | 'saw' | 'storage' | 'truck' | 'furniture' | 'port' | 'paper';
export const UPGRADE_IDS: UpgradeId[] = ['axe', 'helpers', 'harvester', 'saw', 'storage', 'truck', 'furniture', 'port', 'paper'];
/** Mejoras de la cadena de producción (se construyen en la zona de fábricas). */
export const CHAIN_IDS: UpgradeId[] = ['furniture', 'port', 'paper'];
export function zeroLevels(): Record<UpgradeId, number> {
  return { axe: 0, helpers: 0, harvester: 0, saw: 0, storage: 0, truck: 0, furniture: 0, port: 0, paper: 0 };
}

/** Costo de una mejora. En territorios nuevos todo cuesta más (igual que sube el valor de la madera). */
export function upgradeCost(id: UpgradeId, level: number, territory = 0): number {
  const u = BALANCE.upgrades[id];
  return Math.ceil(u.baseCost * Math.pow(u.growth, level) * Math.pow(BALANCE.prestige.costGrowth, territory));
}

export function axeDamage(level: number) {
  const a = BALANCE.upgrades.axe;
  return a.baseDamage + level * a.damagePerLevel;
}
export function axeSwingSeconds(level: number) {
  const a = BALANCE.upgrades.axe;
  return Math.max(a.minSwingSeconds, a.baseSwingSeconds * Math.pow(a.swingMultPerLevel, level));
}
/** Taladora: nivel 0 = no comprada (devuelve Infinity). */
/** Herramienta actual (0 = hacha, 3 = motosierra pro). */
export function toolTier(axeLevel: number) {
  const a = BALANCE.upgrades.axe;
  return Math.min(a.tiers.length - 1, Math.floor(axeLevel / a.levelsPerTier));
}
export function carryCapacity(axeLevel: number) {
  return BALANCE.player.carryCapacity + toolTier(axeLevel) * BALANCE.player.carryPerToolTier;
}
export function beltLength(harvesterLevel: number) {
  const h = BALANCE.upgrades.harvester;
  return h.beltBaseLength + harvesterLevel * h.beltPerLevel;
}
export function sawMouths(level: number) {
  const s = BALANCE.upgrades.saw;
  return Math.min(s.maxMouths, 1 + Math.floor(level / s.levelsPerMouth));
}
export function storageCapacity(level: number) {
  const s = BALANCE.upgrades.storage;
  return s.baseCapacity + level * s.capacityPerLevel;
}
export function truckCount(level: number) {
  const t = BALANCE.upgrades.truck;
  return Math.min(t.maxTrucks, 1 + Math.floor(level / t.levelsPerTruck));
}
export function harvesterInterval(level: number) {
  if (level <= 0) return Infinity;
  const h = BALANCE.upgrades.harvester;
  return Math.max(h.minIntervalSeconds, h.baseIntervalSeconds * Math.pow(h.intervalMultPerLevel, level - 1));
}
export function harvesterCount(level: number) {
  const h = BALANCE.upgrades.harvester;
  if (level <= 0) return 0;
  return Math.min(h.maxMachines, 1 + Math.floor((level - 1) / h.levelsPerMachine));
}
export type PerkId = 'capital' | 'sharp' | 'boots' | 'contracts' | 'crew' | 'machine' | 'vip' | 'luck';
export const PERK_IDS = BALANCE.perks.map((p) => p.id) as PerkId[];
export function perkInfo(id: PerkId) {
  return BALANCE.perks.find((p) => p.id === id)!;
}
export function perkCost(id: PerkId, level: number) {
  const p = perkInfo(id);
  return p.baseCost + level * p.costStep;
}
export function zeroPerks(): Record<PerkId, number> {
  return { capital: 0, sharp: 0, boots: 0, contracts: 0, crew: 0, machine: 0, vip: 0, luck: 0 };
}
export function harvesterLoad(level: number) {
  const h = BALANCE.upgrades.harvester;
  return h.baseLoad + Math.max(0, level - 1) * h.loadPerLevel;
}
export function harvesterSpeed(level: number) {
  const h = BALANCE.upgrades.harvester;
  return h.speed + Math.max(0, level - 1) * h.speedPerLevel;
}
export function furnitureCraftSeconds(level: number) {
  const f = BALANCE.upgrades.furniture;
  return Math.max(f.minCraftSeconds, f.baseCraftSeconds * Math.pow(f.craftMultPerLevel, Math.max(0, level - 1)));
}
export function furnitureValueMult(level: number) {
  const f = BALANCE.upgrades.furniture;
  return f.baseValueMult + Math.max(0, level - 1) * f.valueMultPerLevel;
}
export function paperCraftSeconds(level: number) {
  const p = BALANCE.upgrades.paper;
  return Math.max(p.minCraftSeconds, p.baseCraftSeconds * Math.pow(p.craftMultPerLevel, Math.max(0, level - 1)));
}
export function paperValueFrac(level: number) {
  const p = BALANCE.upgrades.paper;
  return p.baseValueFrac + Math.max(0, level - 1) * p.valueFracPerLevel;
}
export function shipCapacity(level: number) {
  const p = BALANCE.upgrades.port;
  return p.baseShipCapacity + Math.max(0, level - 1) * p.shipCapacityPerLevel;
}
export function shipTripSeconds(level: number) {
  const p = BALANCE.upgrades.port;
  return Math.max(p.minTripSeconds, p.baseTripSeconds * Math.pow(p.tripMultPerLevel, Math.max(0, level - 1)));
}
export function exportBonus(level: number) {
  return 1 + Math.max(0, level - 1) * BALANCE.upgrades.port.exportBonusPerLevel;
}
export function sawProcessSeconds(level: number) {
  const s = BALANCE.upgrades.saw;
  return Math.max(s.minProcessSeconds, s.baseProcessSeconds * Math.pow(s.processMultPerLevel, level));
}
export function sawValueMult(level: number) {
  return 1 + level * BALANCE.upgrades.saw.valueBonusPerLevel;
}
export function truckCapacity(level: number) {
  const t = BALANCE.upgrades.truck;
  return t.baseCapacity + level * t.capacityPerLevel;
}
export function truckTripSeconds(level: number) {
  const t = BALANCE.upgrades.truck;
  return Math.max(t.minTripSeconds, t.baseTripSeconds * Math.pow(t.tripMultPerLevel, level));
}

export function territoryInfo(index: number) {
  return TERRITORIES[index % TERRITORIES.length];
}
export function treeHp(territory: number) {
  return BALANCE.tree.baseHp * Math.pow(BALANCE.prestige.treeHpGrowth, territory);
}
/** Valor de UN tablón vendido, sin el multiplicador permanente. */
export function plankValue(territory: number, sawLevel: number) {
  return BALANCE.economy.plankBaseValue * Math.pow(BALANCE.prestige.plankValueGrowth, territory) * sawValueMult(sawLevel);
}
export function saleGoal(territory: number) {
  return Math.round(BALANCE.prestige.baseGoal * Math.pow(BALANCE.prestige.goalGrowth, territory));
}
export function worldSize(territory: number) {
  const p = BALANCE.prestige;
  return {
    width: Math.min(p.worldWidthMax, p.worldWidthBase + territory * p.worldWidthPerTerritory),
    height: p.worldHeight,
  };
}
export function treeCount(territory: number) {
  const p = BALANCE.prestige;
  return Math.min(p.treesMax, p.treesBase + territory * p.treesPerTerritory);
}

/** Etapa actual de la empresa (0..3) según la suma de niveles (+ zonas desbloqueadas). */
export function companyStage(levels: Record<UpgradeId, number>, zones = 0) {
  const total = UPGRADE_IDS.reduce((a, id) => a + levels[id], 0) + zones * BALANCE.zoneStageLevels;
  let st = 0;
  COMPANY_STAGES.forEach((s, i) => {
    if (total >= s.minLevels) st = i;
  });
  return st;
}
export const ZONE_COUNT = BALANCE.zones.length;
/** Oro para desbloquear la zona `i` (0 = la primera) en este territorio. */
export function zoneCost(i: number, territory: number) {
  return Math.ceil(BALANCE.zones[i].cost * Math.pow(BALANCE.prestige.plankValueGrowth, territory));
}

/** Tamaño visual del acopio (1..4). */
export function storageTier(level: number) {
  return Math.min(4, 1 + Math.floor(level / 4));
}
/** Modelo del camión (0 = camioneta, 1 = camión, 2 = semirremolque). */
export function truckModel(level: number) {
  return Math.min(2, Math.floor(level / 5));
}
