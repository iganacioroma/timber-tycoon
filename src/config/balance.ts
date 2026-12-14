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
    handMadeMult: 2, // la madera que talás VOS vale x2 ("hecha a mano")
  },

  // ---------- Racha: talar seguido sin parar ----------
  // Cada árbol que tirás sin dejar de talar más de `windowSeconds` suma a la racha.
  streak: {
    windowSeconds: 3.5, // si no golpeás nada en este tiempo, la racha se corta
    perTree: 0.1, // +10% de valor por cada árbol seguido
    maxBonus: 1.5, // tope: +150% (racha x2.5)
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
      growth: 1.5,
      maxLevel: 25,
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
        { name: 'Motosierra de oro', icon: '🪚' },
        { name: 'Sierra láser', icon: '⚡' },
      ],
    },
    harvester: {
      name: 'Taladora',
      icon: '🚜',
      baseCost: 40, // nivel 1 = la comprás por primera vez
      growth: 1.55,
      maxLevel: 20,
      // La taladora es una máquina que anda sola: va al mejor árbol abierto, lo corta,
      // junta los troncos y los deja en el aro más cercano.
      baseIntervalSeconds: 4.5, // segundos que tarda en cortar un árbol (nivel 1)
      intervalMultPerLevel: 0.86,
      minIntervalSeconds: 0.7,
      levelsPerMachine: 4, // cada 4 niveles suma otra máquina (nivel 1, 5, 9, 13)
      maxMachines: 4,
      proLevel: 12, // desde este nivel las máquinas son "Cosechadoras Pro" (más grandes)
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
      growth: 1.45,
      maxLevel: 25,
      baseProcessSeconds: 1.6, // segundos por tronco
      processMultPerLevel: 0.88,
      minProcessSeconds: 0.25,
      valueBonusPerLevel: 0.2, // +20% valor del tablón por nivel
      levelsPerMouth: 3, // cada 3 niveles el aserradero suma una boca (sierra en paralelo)
      maxMouths: 5, // con 5 bocas pasa a ser la planta con sierras láser
      queueWarning: 8, // troncos esperando para avisar "Sierra saturada"
    },
    helpers: {
      name: 'Ayudante',
      icon: '👷',
      baseCost: 25,
      growth: 1.9,
      maxLevel: 12, // nivel = cantidad de ayudantes
      speed: 150, // px/s (el jugador va a 230)
      swingSeconds: 0.7,
      damageFactor: 0.6, // pegan 60% de lo que pega tu herramienta actual
      carry: 5, // troncos que lleva cada ayudante
    },
    storage: {
      name: 'Acopio',
      icon: '🏗️',
      baseCost: 18,
      growth: 1.5,
      maxLevel: 30,
      baseCapacity: 8, // tablones que entran en el acopio
      capacityPerLevel: 6,
    },
    // ---------- Cadena de producción (zona de fábricas, abajo del predio) ----------
    furniture: {
      name: 'Mueblería',
      icon: '🪑',
      baseCost: 1500, // nivel 1 = la construís
      growth: 1.75,
      maxLevel: 20,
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
      maxLevel: 20,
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
      maxLevel: 20,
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
      growth: 1.5,
      maxLevel: 25,
      baseCapacity: 6, // tablones por viaje
      capacityPerLevel: 2,
      levelsPerTruck: 3, // cada 3 niveles se abre otro lugar en el patio = otro camión
      maxTrucks: 4,
      baseTripSeconds: 7, // ida y vuelta
      tripMultPerLevel: 0.92,
      minTripSeconds: 2.5,
      idleDepartSeconds: 8, // si tiene carga y nadie le trae nada, sale solo
    },
    // ---------- Cuatriciclo: para caminar menos (el jugador anda más rápido y lleva más) ----------
    cart: {
      name: 'Cuatriciclo',
      icon: '🛻',
      baseCost: 120, // compra única
      growth: 1,
      maxLevel: 1,
      firstSpeedBonus: 0.35, // +35% de velocidad
      speedPerLevel: 0,
      carryPerLevel: 6, // +6 troncos
    },
  },

  // ---------- Vender empresa / mudarse ----------
  prestige: {
    baseGoal: 15000, // oro ganado en el territorio 1 para poder vender (con zonas el juego es más largo)
    goalGrowth: 4.3, // cada territorio pide x4.3 más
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

  // ---------- Pedidos: un tablero con 3 para elegir (botón 📋) ----------
  // Elegís uno; viene un camión especial a buscarlo y paga con bonus si llegás a tiempo.
  orders: {
    firstDelaySeconds: 120, // después del tutorial aparece el primer tablero (antes 40: en el primer minuto, de a una cosa)
    cooldownSeconds: 45, // entre un pedido terminado y el próximo tablero
    minPlanks: 6,
    // Pedidos de tablones (se juntan en el ACOPIO). size = fracción de lo que entra en el acopio.
    smallPlanks: { size: 0.55, bonus: 1.5, baseSeconds: 25, secondsPerItem: 1.6 },
    bigPlanks: { size: 1.0, bonus: 2.4, baseSeconds: 8, secondsPerItem: 0.7 }, // paga mucho pero el tiempo es justo
    rushPlanks: { size: 0.35, bonus: 1.9, baseSeconds: 10, secondsPerItem: 1.0 }, // urgente: poco pero rápido
    // Pedidos de productos (se desvían de la cinta del muelle al camión del pedido)
    furniture: { base: 3, perLevel: 0.6, bonus: 1.8, baseSeconds: 25, secondsPerItem: 7 },
    paper: { base: 3, perLevel: 0.5, bonus: 1.9, baseSeconds: 25, secondsPerItem: 8 },
  },

  // ---------- Árbol gigante (jefe): uno por territorio, sólo lo podés talar vos ----------
  boss: {
    appearSeconds: 150, // segundos después del tutorial
    hpMult: 30, // vida = la de un árbol normal x30
    logs: 15, // troncos que suelta
    valueMult: 3, // cada tronco vale x3 (y además es "hecho a mano")
    scale: 2.3,
  },

  // ---------- Tormenta: de a ratos se oscurece y el viento tira árboles ----------
  storm: {
    firstSeconds: 200, // primera tormenta (después del tutorial)
    everySeconds: 240,
    lastsSeconds: 14,
    treesDown: 6, // árboles que tira (los troncos quedan en el piso para juntar)
    darken: 0.45, // cuánto baja la luz (0 = nada, 1 = negro)
  },

  // ---------- Misiones diarias (3 por día, cambian a medianoche) ----------
  // Cada día salen 3 misiones distintas: una fácil, una media y una difícil.
  missions: {
    perDay: 3,
    pool: [
      { id: 'chop', targets: [25, 50, 90], stars: [1, 2, 3] }, // talá árboles vos
      { id: 'orders', targets: [2, 4, 6], stars: [1, 2, 3] }, // cumplí pedidos
      { id: 'golden', targets: [1, 2, 4], stars: [1, 2, 3] }, // talá árboles dorados
      { id: 'ship', targets: [2, 4, 8], stars: [1, 2, 3] }, // mandá barcos
      { id: 'streak', targets: [5, 8, 12], stars: [1, 2, 3] }, // llegá a una racha
      { id: 'upgrades', targets: [10, 20, 35], stars: [1, 2, 3] }, // comprá mejoras
      { id: 'zone', targets: [1, 2, 4], stars: [1, 2, 3] }, // abrí zonas
      { id: 'boss', targets: [1, 1, 2], stars: [2, 2, 3] }, // talá árboles gigantes
    ],
  },

  // ---------- Ropa (cosméticos, no cambian números) ----------
  // need: qué hace falta para desbloquearla. sales = empresas vendidas,
  // starsTotal = estrellas ganadas en total, missions = misiones cumplidas, bosses = gigantes talados
  looks: {
    hats: [
      { id: 'helmet', icon: '⛑️', need: null },
      { id: 'cap', icon: '🧢', need: { sales: 1 } },
      { id: 'beanie', icon: '🧶', need: { missions: 3 } },
      { id: 'cowboy', icon: '🤠', need: { starsTotal: 20 } },
      { id: 'viking', icon: '🪖', need: { bosses: 2 } },
      { id: 'crown', icon: '👑', need: { sales: 4 } },
    ],
    shirts: [
      { id: 'red', color: 0xd9443a, need: null },
      { id: 'blue', color: 0x2f7dd1, need: null },
      { id: 'plaid', color: 0x9b2226, need: { missions: 1 } },
      { id: 'green', color: 0x37b37e, need: { sales: 1 } },
      { id: 'black', color: 0x2b2d33, need: { bosses: 1 } },
      { id: 'gold', color: 0xf2c230, need: { starsTotal: 40 } },
    ],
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
  // unlock = estrellas ganadas EN TOTAL para que aparezca (las ramas nuevas se abren de a poco)
  perks: [
    { id: 'capital', icon: '💰', max: 10, baseCost: 1, costStep: 1, unlock: 0 }, // empezás con oro
    { id: 'sharp', icon: '🪓', max: 10, baseCost: 1, costStep: 1, unlock: 0 }, // +15% daño
    { id: 'boots', icon: '👟', max: 8, baseCost: 1, costStep: 1, unlock: 0 }, // +8% velocidad
    { id: 'contracts', icon: '🤝', max: 20, baseCost: 2, costStep: 1, unlock: 0 }, // +10% a todas las ventas
    { id: 'handMade', icon: '🖐️', max: 6, baseCost: 1, costStep: 1, unlock: 0 }, // madera a mano vale más
    { id: 'crew', icon: '👷', max: 5, baseCost: 2, costStep: 2, unlock: 8 }, // empezás con ayudantes
    { id: 'vip', icon: '📋', max: 8, baseCost: 2, costStep: 1, unlock: 8 }, // pedidos pagan más
    { id: 'orderTime', icon: '⏱️', max: 5, baseCost: 2, costStep: 1, unlock: 8 }, // pedidos con más tiempo
    { id: 'luck', icon: '✨', max: 5, baseCost: 2, costStep: 2, unlock: 8 }, // más árboles dorados
    { id: 'machine', icon: '🚜', max: 1, baseCost: 4, costStep: 0, unlock: 20 }, // empezás con taladora
    { id: 'startZone', icon: '🗺️', max: 2, baseCost: 6, costStep: 6, unlock: 20 }, // empezás con zonas abiertas
    { id: 'shipFast', icon: '⚓', max: 5, baseCost: 3, costStep: 2, unlock: 20 }, // el barco sale más seguido
    { id: 'goldenValue', icon: '🌟', max: 5, baseCost: 3, costStep: 2, unlock: 40 }, // dorados valen más
  ],
  perkFx: {
    capitalGold: 150, // oro inicial por nivel (x crecimiento de la madera por territorio)
    sharpDamage: 0.15,
    bootsSpeed: 0.08,
    contractsValue: 0.1,
    vipBonus: 0.25,
    luckFaster: 0.3, // árbol dorado 30% más seguido por nivel
    handMade: 0.25, // +0.25x a la madera talada a mano por nivel
    orderTime: 0.15, // +15% de tiempo en los pedidos por nivel
    shipFast: 0.1, // viajes del barco 10% más cortos por nivel
    goldenValue: 1, // +1x al valor del árbol dorado por nivel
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

  // ---------- Primer minuto: que la primera compra llegue rápido (~30 s) ----------
  // Sólo mientras dura la guía inicial (antes de la primera venta).
  onboarding: {
    firstLoadPlanks: 3, // el primer camión sale apenas tiene estos tablones
    firstIdleDepartSeconds: 2, // ...o si espera esto sin que le llegue nada
    firstTripMult: 0.5, // el primer viaje dura la mitad
  },

  // ---------- Primer minuto limpio: de a una cosa por vez (sólo jugadores nuevos, territorio 1 sin vender) ----------
  firstMinute: {
    /** Un cuadro de compra nuevo aparece cuando tenés esta parte de su precio (0.6 = 60%). */
    revealFraction: 0.6,
    /** Segundos entre un cuadro nuevo y el siguiente (aparecen de a uno, con festejo). */
    revealGapSeconds: 1.2,
    /** Cuadros que aparecen cuando ya hay al menos esta cantidad visibles: el de "Mandar camiones". */
    sendPadAfter: 3,
    /** Segundos de juego sin ventanas que se abren solas (el regalo diario espera). */
    quietSeconds: 180,
    /** Segundos de juego hasta que aparecen los botones de misiones y ropa. */
    extrasAfterSeconds: 120,
    /** Carteles: cuánto dura cada uno en pantalla y cuántos pueden esperar en fila. */
    bannerSeconds: 1.9,
    bannerQueueMax: 3,
  },

  // ---------- Volver mañana: premio diario y ganancias mientras no estabas ----------
  comeback: {
    /** Premio diario por día seguido (día 1..7, después se repite el 7). Fracción de la meta de venta. */
    dailyGoalFraction: [0.04, 0.06, 0.08, 0.1, 0.12, 0.15, 0.25],
    /** Mínimo de oro del premio diario, por día. */
    dailyGoldMin: [25, 40, 60, 80, 100, 130, 200],
    /** Ganancias offline: qué parte del ritmo de juego se gana mientras no estás. */
    offlineRateFactor: 0.5,
    /** Horas máximas que cuentan para ganancias offline. */
    offlineMaxHours: 4,
    /** Tope de ganancias offline: fracción de la meta de venta del territorio. */
    offlineMaxGoalFraction: 0.4,
    /** Minutos mínimos afuera para mostrar el cartel. */
    offlineMinMinutes: 3,
    /** Oro mínimo para mostrar el cartel (si es menos, no molestamos). */
    offlineMinGold: 10,
    /** Suavizado del ritmo de ganancia medido (0..1, más chico = más estable). */
    incomeSmoothing: 0.15,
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

export type UpgradeId = 'axe' | 'helpers' | 'harvester' | 'saw' | 'storage' | 'truck' | 'cart' | 'furniture' | 'port' | 'paper';
export const UPGRADE_IDS: UpgradeId[] = ['axe', 'helpers', 'harvester', 'saw', 'cart', 'storage', 'truck', 'furniture', 'port', 'paper'];
/** Mejoras de la cadena de producción (se construyen en la zona de fábricas). */
export const CHAIN_IDS: UpgradeId[] = ['furniture', 'port', 'paper'];
export function zeroLevels(): Record<UpgradeId, number> {
  return { axe: 0, helpers: 0, harvester: 0, saw: 0, storage: 0, truck: 0, cart: 0, furniture: 0, port: 0, paper: 0 };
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
export function carryCapacity(axeLevel: number, cartLevel = 0) {
  return BALANCE.player.carryCapacity + toolTier(axeLevel) * BALANCE.player.carryPerToolTier + cartLevel * BALANCE.upgrades.cart.carryPerLevel;
}
/** Velocidad extra del cuatriciclo (1 = sin cuatriciclo). */
export function cartSpeed(level: number) {
  const c = BALANCE.upgrades.cart;
  return level <= 0 ? 1 : 1 + c.firstSpeedBonus + (level - 1) * c.speedPerLevel;
}
/** Racha: multiplicador de valor según árboles seguidos (1 = sin racha). */
export function streakMult(n: number) {
  const s = BALANCE.streak;
  return 1 + Math.min(s.maxBonus, Math.max(0, n - 1) * s.perTree);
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
export type PerkId =
  | 'capital'
  | 'sharp'
  | 'boots'
  | 'contracts'
  | 'handMade'
  | 'crew'
  | 'vip'
  | 'orderTime'
  | 'luck'
  | 'machine'
  | 'startZone'
  | 'shipFast'
  | 'goldenValue';
export const PERK_IDS = BALANCE.perks.map((p) => p.id) as PerkId[];
export function perkInfo(id: PerkId) {
  return BALANCE.perks.find((p) => p.id === id)!;
}
export function perkCost(id: PerkId, level: number) {
  const p = perkInfo(id);
  return p.baseCost + level * p.costStep;
}
export function zeroPerks(): Record<PerkId, number> {
  const out = {} as Record<PerkId, number>;
  for (const id of PERK_IDS) out[id] = 0;
  return out;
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
export function shipTripSeconds(level: number, fastPerk = 0) {
  const p = BALANCE.upgrades.port;
  const base = Math.max(p.minTripSeconds, p.baseTripSeconds * Math.pow(p.tripMultPerLevel, Math.max(0, level - 1)));
  return base * Math.max(0.4, 1 - fastPerk * BALANCE.perkFx.shipFast);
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

/** Tamaño visual del acopio (1..5; el 5 suma una grúa puente). */
export function storageTier(level: number) {
  return Math.min(5, 1 + Math.floor(level / 4));
}
/** Modelo del camión (0 = camioneta, 1 = camión, 2 = semirremolque, 3 = doble acoplado). */
export function truckModel(level: number) {
  return Math.min(3, Math.floor(level / 5));
}

// ---------- Misiones diarias ----------
export type MissionId = (typeof BALANCE.missions.pool)[number]['id'];
/** Día local en formato AAAA-MM-DD (las misiones cambian a medianoche). */
export function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
/** Las 3 misiones del día: siempre las mismas para la misma fecha. */
export function missionsFor(day: string) {
  let h = 2166136261;
  for (let i = 0; i < day.length; i++) h = Math.imul(h ^ day.charCodeAt(i), 16777619);
  const rnd = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822519);
    h = Math.imul(h ^ (h >>> 13), 3266489917);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
  const pool = BALANCE.missions.pool.map((m) => m.id as string);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, BALANCE.missions.perDay).map((id, diff) => {
    const def = BALANCE.missions.pool.find((m) => m.id === id)!;
    return { id: id as MissionId, target: def.targets[diff] as number, stars: def.stars[diff] as number };
  });
}

// ---------- Ropa ----------
export type LookNeed = { sales?: number; starsTotal?: number; missions?: number; bosses?: number } | null;
export function shirtColor(id: string) {
  return (BALANCE.looks.shirts.find((s) => s.id === id) ?? BALANCE.looks.shirts[0]).color;
}
