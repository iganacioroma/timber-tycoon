/**
 * Textos del juego en inglés y español.
 *
 * Idioma por defecto: inglés en la versión de CrazyGames, español en la web.
 * El jugador lo cambia con el botón 🌐 y queda guardado.
 */
import type { UpgradeId } from './config/balance';

export type Lang = 'en' | 'es';
const KEY = 'timber-tycoon-lang';
const DEFAULT: Lang = import.meta.env.VITE_PLATFORM === 'crazygames' ? 'en' : 'es';

function loadLang(): Lang {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'en' || v === 'es') return v;
  } catch {
    /* sin localStorage */
  }
  return DEFAULT;
}

export let lang: Lang = loadLang();
const listeners: (() => void)[] = [];
export function onLangChange(fn: () => void) {
  listeners.push(fn);
}
export function setLang(l: Lang) {
  lang = l;
  try {
    localStorage.setItem(KEY, l);
  } catch {
    /* sin localStorage */
  }
  document.documentElement.lang = l;
  listeners.forEach((f) => f());
}
document.documentElement.lang = lang;

const T = {
  en: {
    hint0: 'Walk up to a tree to chop it 🪓',
    hint1: 'Pick up the logs 🪵',
    hint2: 'Drop the logs on the conveyor ⚙️',
    hint3: 'The truck loads planks and sells them 🚚',
    hint4: 'You have gold! Step on a buy tile 👣',
    hintSave: 'Keep earning gold for your first upgrade 🪙',
    hintStorageFull: 'Storage full! Upgrade Storage or Trucks 🏗️',
    hintSawBusy: "The sawmill can't keep up: upgrade the Saw ⚙️",
    full: 'FULL',
    sawBusy: '⚠ Overloaded',
    storageFull: '⚠ Storage full',
    upgraded: 'Upgraded!',
    buy: 'Buy',
    lv: 'Lv',
    maxLevel: 'Max level',
    send: 'SEND',
    sendSub: 'trucks now',
    teamTool: 'for the whole team!',
    ready: 'Company ready to sell!',
    value: 'Company value',
    sellBtn: '💼 Sell Company!',
    terr: 'Terr.',
    move: '🚚 Move!',
    notYet: 'Not yet',
    resetTitle: '↺ Restart game?',
    resetText: 'Everything is erased: gold, upgrades, territories and multiplier.',
    resetYes: 'Yes, erase all',
    cancel: 'Cancel',
    soldTitle: '💼 You sold your company!',
    soldFor: (stage: string, place: string, gold: string) => `Your ${stage.toLowerCase()} in ${place} sold for <b>🪙 ${gold}</b>`,
    permMult: 'Permanent multiplier',
    salesCount: 'Companies sold',
    nextTerr: 'Next territory',
    bigger: '(bigger)',
    harderTrees: (x: string) => `Tougher trees, wood worth <b>x${x}</b> more`,
    newGoal: 'New goal',
    soldNote: 'Your gold and upgrades reset, but the multiplier stays forever.',
    fx: {
      axe: (dmg: string, carry: number) => `Damage ${dmg} · carry ${carry}`,
      helpers: (n: number) => `${n} helper${n > 1 ? 's' : ''}`,
      harvester: (m: number, s: string, n: number) => `${m} machine${m > 1 ? 's' : ''} · tree in ${s}s · carries ${n}`,
      furniture: (s: string, x: string) => `1 piece/${s}s · worth x${x}`,
      port: (n: number, s: string) => `Ship takes ${n} · trip ${s}s`,
      paper: (s: string, x: string) => `Sawdust → paper · +${x}%`,
      saw: (m: number, s: string) => `${m} blade${m > 1 ? 's' : ''} · ${s}s`,
      storage: (n: number) => `Holds ${n}`,
      truck: (n: number, c: number) => `${n} truck${n > 1 ? 's' : ''} · ${c} each`,
    },
    upgrades: { axe: 'Axe', helpers: 'Helper', harvester: 'Harvester', saw: 'Saw', storage: 'Storage', truck: 'Truck', furniture: 'Furniture Shop', port: 'Port', paper: 'Paper Mill' },
    build: 'Build',
    hintFurniture: 'Build the Furniture Shop: planks become furniture worth more 🪑',
    hintPort: 'Furniture is piling up: build the Port to export it 🚢',
    hintPaper: 'Build the Paper Mill: sawdust becomes paper 📜',
    dockFull: '⚠ Dock full',
    orderTitle: '📋 Order',
    orderText: (have: number, need: number, secs: number, bonus: string) => `📋 Order: ${have}/${need} planks · ⏱ ${secs}s · x${bonus}`,
    orderHint: (need: number) => `New order! Fill the Storage with ${need} planks 📋`,
    orderDone: (gold: string) => `📋 Order delivered! +${gold} 🪙`,
    orderFail: '📋 Order expired',
    orderTooBig: 'Order needs a bigger Storage 🏗️',
    golden: '✨ Golden tree! Its wood is worth x5',
    starsBtn: (n: number) => `⭐ ${n}`,
    perksTitle: '⭐ Permanent upgrades',
    perksText: 'Stars are earned by selling the company. These upgrades stay forever.',
    perksNone: 'Sell your company to earn ⭐ stars.',
    starsEarned: (n: number) => `You earn <b>⭐ ${n}</b> for permanent upgrades`,
    close: 'Close',
    perks: {
      capital: ['Starting capital', (l: number) => `Start each territory with ${l * 150}+ gold`],
      sharp: ['Sharp blades', (l: number) => `+${l * 15}% chop damage`],
      boots: ['Work boots', (l: number) => `+${l * 8}% walk speed`],
      contracts: ['Contracts', (l: number) => `+${l * 10}% to every sale`],
      crew: ['Loyal crew', (l: number) => `Start with ${l} helper${l === 1 ? '' : 's'}`],
      machine: ['Free harvester', () => 'Start with a Harvester'],
      vip: ['VIP clients', (l: number) => `Orders pay +${(l * 0.25).toFixed(2)}x`],
      luck: ['Lucky forest', (l: number) => `Golden trees ${l * 30}% more often`],
    } as Record<string, [string, (l: number) => string]>,
    shipSold: 'Export!',
    tools: ['Axe', 'Double Axe', 'Chainsaw', 'Pro Chainsaw'],
    stages: ['Family Sawmill', 'Mid-size Sawmill', 'Industrial Plant', 'International Factory'],
    territories: ['Green Woods', 'Autumn Valley', 'Snowy Pines', 'Red Jungle', 'Golden Canyon'],
    zones: ['Pine Forest', 'Oak Hills', 'Snowy Mountain', 'Giant Sequoias'],
    unlock: 'Unlock',
    woodX: (x: string) => `Wood x${x}`,
    zoneUnlocked: (name: string) => `New zone: ${name}!`,
    hintZone: (name: string) => `You can unlock ${name}: more valuable wood 🔓`,
  },
  es: {
    hint0: 'Caminá hasta un árbol para talarlo 🪓',
    hint1: 'Juntá los troncos 🪵',
    hint2: 'Dejá los troncos en la cinta ⚙️',
    hint3: 'El camión carga tablones del acopio y los vende 🚚',
    hint4: '¡Tenés oro! Pisá un cuadro de compra 👣',
    hintSave: 'Seguí juntando oro para tu primera mejora 🪙',
    hintStorageFull: '¡Acopio lleno! Mejorá el Acopio o los Camiones 🏗️',
    hintSawBusy: 'El aserradero no da abasto: mejorá la Sierra ⚙️',
    full: 'LLENO',
    sawBusy: '⚠ Saturado',
    storageFull: '⚠ Acopio lleno',
    upgraded: '¡Mejorado!',
    buy: 'Comprar',
    lv: 'Nv',
    maxLevel: 'Nivel máximo',
    send: 'ENVIAR',
    sendSub: 'camiones ya',
    teamTool: 'para todo el equipo!',
    ready: '¡Empresa lista para vender!',
    value: 'Valor empresa',
    sellBtn: '💼 ¡Vender Empresa!',
    terr: 'Terr.',
    move: '🚚 ¡Mudarse!',
    notYet: 'Todavía no',
    resetTitle: '↺ ¿Reiniciar partida?',
    resetText: 'Se borra todo: oro, mejoras, territorios y multiplicador.',
    resetYes: 'Sí, borrar todo',
    cancel: 'Cancelar',
    soldTitle: '💼 ¡Vendiste tu empresa!',
    soldFor: (stage: string, place: string, gold: string) => `Tu ${stage.toLowerCase()} en ${place} se vendió por <b>🪙 ${gold}</b>`,
    permMult: 'Multiplicador permanente',
    salesCount: 'Empresas vendidas',
    nextTerr: 'Próximo territorio',
    bigger: '(más grande)',
    harderTrees: (x: string) => `Árboles más duros, madera <b>x${x}</b> más cara`,
    newGoal: 'Nueva meta',
    soldNote: 'Tu oro y mejoras vuelven a cero, pero el multiplicador queda para siempre.',
    fx: {
      axe: (dmg: string, carry: number) => `Daño ${dmg} · lleva ${carry}`,
      helpers: (n: number) => `${n} ayudante${n > 1 ? 's' : ''}`,
      harvester: (m: number, s: string, n: number) => `${m} máquina${m > 1 ? 's' : ''} · árbol en ${s}s · lleva ${n}`,
      furniture: (s: string, x: string) => `1 mueble/${s}s · vale x${x}`,
      port: (n: number, s: string) => `Barco lleva ${n} · viaje ${s}s`,
      paper: (s: string, x: string) => `Aserrín → papel · +${x}%`,
      saw: (m: number, s: string) => `${m} boca${m > 1 ? 's' : ''} · ${s}s`,
      storage: (n: number) => `Guarda ${n}`,
      truck: (n: number, c: number) => `${n} camión${n > 1 ? 'es' : ''} · ${c} c/u`,
    },
    upgrades: { axe: 'Hacha', helpers: 'Ayudante', harvester: 'Taladora', saw: 'Sierra', storage: 'Acopio', truck: 'Camión', furniture: 'Mueblería', port: 'Puerto', paper: 'Papelera' },
    build: 'Construir',
    hintFurniture: 'Construí la Mueblería: los tablones se vuelven muebles que valen más 🪑',
    hintPort: 'Se juntan muebles: construí el Puerto para exportarlos 🚢',
    hintPaper: 'Construí la Papelera: el aserrín se vuelve papel 📜',
    dockFull: '⚠ Muelle lleno',
    orderTitle: '📋 Pedido',
    orderText: (have: number, need: number, secs: number, bonus: string) => `📋 Pedido: ${have}/${need} tablones · ⏱ ${secs}s · x${bonus}`,
    orderHint: (need: number) => `¡Pedido nuevo! Juntá ${need} tablones en el Acopio 📋`,
    orderDone: (gold: string) => `📋 ¡Pedido entregado! +${gold} 🪙`,
    orderFail: '📋 Se venció el pedido',
    orderTooBig: 'El pedido necesita un Acopio más grande 🏗️',
    golden: '✨ ¡Árbol dorado! Su madera vale x5',
    starsBtn: (n: number) => `⭐ ${n}`,
    perksTitle: '⭐ Mejoras permanentes',
    perksText: 'Las estrellas se ganan vendiendo la empresa. Estas mejoras quedan para siempre.',
    perksNone: 'Vendé tu empresa para ganar ⭐ estrellas.',
    starsEarned: (n: number) => `Ganás <b>⭐ ${n}</b> para mejoras permanentes`,
    close: 'Cerrar',
    perks: {
      capital: ['Capital inicial', (l: number) => `Empezás cada territorio con ${l * 150}+ de oro`],
      sharp: ['Filo extra', (l: number) => `+${l * 15}% de daño al talar`],
      boots: ['Botas de trabajo', (l: number) => `+${l * 8}% de velocidad`],
      contracts: ['Contratos', (l: number) => `+${l * 10}% en todas las ventas`],
      crew: ['Cuadrilla fiel', (l: number) => `Empezás con ${l} ayudante${l === 1 ? '' : 's'}`],
      machine: ['Taladora de regalo', () => 'Empezás con una Taladora'],
      vip: ['Clientes VIP', (l: number) => `Los pedidos pagan +${(l * 0.25).toFixed(2)}x`],
      luck: ['Bosque con suerte', (l: number) => `Árboles dorados ${l * 30}% más seguido`],
    } as Record<string, [string, (l: number) => string]>,
    shipSold: '¡Exportado!',
    tools: ['Hacha', 'Hacha doble', 'Motosierra', 'Motosierra Pro'],
    stages: ['Aserradero familiar', 'Aserradero mediano', 'Planta industrial', 'Fábrica internacional'],
    territories: ['Bosque Verde', 'Valle Otoñal', 'Pinar Nevado', 'Selva Roja', 'Cañón Dorado'],
    zones: ['Pinar', 'Monte de Robles', 'Montaña Nevada', 'Secuoyas Gigantes'],
    unlock: 'Desbloquear',
    woodX: (x: string) => `Madera x${x}`,
    zoneUnlocked: (name: string) => `¡Nueva zona: ${name}!`,
    hintZone: (name: string) => `Podés desbloquear ${name}: madera que vale más 🔓`,
  },
};

/** Textos del idioma actual. */
export function tr() {
  return T[lang];
}
export const upgradeName = (id: UpgradeId) => T[lang].upgrades[id];
export const toolName = (tier: number) => T[lang].tools[tier];
export const stageName = (i: number) => T[lang].stages[i];
export const zoneName = (i: number) => T[lang].zones[i];
export const territoryName = (i: number) => T[lang].territories[i % T[lang].territories.length];
