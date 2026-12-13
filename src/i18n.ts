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
    hint0Touch: 'Drag your finger to walk to a tree 🪓',
    welcomeBack: '👋 Welcome back!',
    offlineText: (min: string) => `Your team kept working for <b>${min}</b> while you were away.`,
    offlineEarned: 'Earned',
    dailyTitle: '🎁 Daily gift',
    dailyDay: (n: number) => `Day ${n}`,
    dailyToday: 'Today',
    dailyTomorrow: (gold: string) => `Come back tomorrow for <b>🪙 ${gold}</b>! Gifts grow every day in a row.`,
    collect: 'Collect!',
    hint1: 'Pick up the logs 🪵',
    hint2: 'Drop the logs on the conveyor ⚙️',
    hint3: 'The truck loads planks and sells them 🚚',
    hintCash: 'Pick up the money 💰 to buy upgrades',
    hint4: 'You have gold! Step on a buy tile 👣',
    hintSave: 'Keep earning gold for your first upgrade 🪙',
    hintStorageFull: 'Storage full! Upgrade Storage or Trucks 🏗️',
    hintSawBusy: "The sawmill can't keep up: upgrade the Saw ⚙️",
    full: 'FULL',
    sawBusy: '⚠ Overloaded',
    storageFull: '⚠ Storage full',
    upgraded: 'Upgraded!',
    firstSale: 'First sale!',
    firstUpgrade: 'First upgrade! Keep growing your sawmill',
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
      cart: (sp: number, c: number) => `One-time buy · +${sp}% speed · carry +${c}`,
    },
    upgrades: { axe: 'Axe', helpers: 'Helper', harvester: 'Harvester', saw: 'Saw', storage: 'Storage', truck: 'Truck', cart: 'Quad bike', furniture: 'Furniture Shop', port: 'Port', paper: 'Paper Mill' },
    build: 'Build',
    hintFurniture: 'Build the Furniture Shop: planks become furniture worth more 🪑',
    hintPort: 'Furniture is piling up: build the Port to export it 🚢',
    hintPaper: 'Build the Paper Mill: sawdust becomes paper 📜',
    dockFull: '⚠ Dock full',
    orderTitle: '📋 Order',
    orderText: (have: number, need: number, kind: string, secs: number, bonus: string) => `📋 ${have}/${need} ${kind} · ⏱ ${secs}s · x${bonus}`,
    orderHint: (need: number) => `Order: fill the Storage with ${need} planks 📋`,
    orderHintProduct: (need: number, kind: string) => `Order: ${need} ${kind} for the order truck 📋`,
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
      handMade: ['Craftsman', (l: number) => `Handmade wood worth +${(l * 0.25).toFixed(2)}x`],
      orderTime: ['Patient clients', (l: number) => `Orders give +${l * 15}% time`],
      startZone: ['Head start', (l: number) => `Start with ${l} zone${l === 1 ? '' : 's'} open`],
      shipFast: ['Fast ships', (l: number) => `Ship trips ${l * 10}% shorter`],
      goldenValue: ['Gold rush', (l: number) => `Golden trees worth +${l}x`],
    } as Record<string, [string, (l: number) => string]>,
    // ----- jugador -----
    handMade: '🖐️ Handmade x',
    harvesterPro: 'Pro Harvesters!',
    streak: (x: string) => `🔥 Streak x${x}`,
    // ----- tablero de pedidos -----
    ordersBtn: (n: number) => `📋 Orders (${n})`,
    ordersTitle: '📋 Order board',
    ordersText: 'Pick one. A special truck comes to pick it up and pays a bonus if you make it in time.',
    orderKinds: { plank: 'planks', furniture: 'furniture', paper: 'paper rolls' } as Record<string, string>,
    orderSize: { small: 'Small', big: 'Big', rush: 'Rush', furniture: 'Furniture', paper: 'Paper' } as Record<string, string>,
    orderWhere: { plank: 'Fill the Storage', furniture: 'From the Furniture Shop', paper: 'From the Paper Mill' } as Record<string, string>,
    orderNeedsStorage: 'Needs a bigger Storage',
    orderTake: 'Take it',
    orderLater: 'Later',
    orderNew: 'New orders! Tap 📋 to pick one',
    // ----- gigante, tormenta -----
    bossAppear: '👑 A giant tree appeared! Only you can chop it',
    bossLabel: '👑 Giant tree',
    bossDown: '👑 Giant tree down! Grab the logs',
    stormStart: '⛈️ Storm! The wind is knocking trees down: grab the logs',
    stormEnd: '🌤️ The storm is over',
    // ----- misiones -----
    missionsBtn: '🎯',
    missionsTitle: '🎯 Daily missions',
    missionsText: 'New missions every day. Each one gives ⭐ stars.',
    missionDone: (name: string, stars: number) => `🎯 Mission done: ${name} +⭐${stars}`,
    missionNames: {
      chop: (n: number) => `Chop ${n} trees yourself`,
      orders: (n: number) => `Deliver ${n} orders`,
      golden: (n: number) => `Chop ${n} golden tree${n > 1 ? 's' : ''}`,
      ship: (n: number) => `Send ${n} ships`,
      streak: (n: number) => `Reach a ${n}-tree streak`,
      upgrades: (n: number) => `Buy ${n} upgrades`,
      zone: (n: number) => `Unlock ${n} zone${n > 1 ? 's' : ''}`,
      boss: (n: number) => `Chop ${n} giant tree${n > 1 ? 's' : ''}`,
    } as Record<string, (n: number) => string>,
    // ----- ropa -----
    looksBtn: '👕',
    looksTitle: '👕 Clothes',
    looksYou: 'You',
    looksCrew: 'Your crew',
    hats: { helmet: 'Helmet', cap: 'Cap', beanie: 'Beanie', cowboy: 'Cowboy', viking: 'Viking', crown: 'Crown' } as Record<string, string>,
    shirts: { red: 'Red', blue: 'Blue', plaid: 'Plaid', green: 'Green', black: 'Black', gold: 'Gold' } as Record<string, string>,
    needText: (n: { sales?: number; starsTotal?: number; missions?: number; bosses?: number }) =>
      n.sales ? `Sell ${n.sales} compan${n.sales > 1 ? 'ies' : 'y'}` : n.starsTotal ? `Earn ⭐ ${n.starsTotal}` : n.missions ? `${n.missions} mission${n.missions > 1 ? 's' : ''}` : `${n.bosses} giant tree${(n.bosses ?? 0) > 1 ? 's' : ''}`,
    perkLocked: (n: number) => `🔒 Unlocks at ⭐ ${n} earned`,
    shipSold: 'Export!',
    tools: ['Axe', 'Double Axe', 'Chainsaw', 'Pro Chainsaw', 'Golden Chainsaw', 'Laser Saw'],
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
    hint0Touch: 'Arrastrá el dedo para caminar hasta un árbol 🪓',
    welcomeBack: '👋 ¡Volviste!',
    offlineText: (min: string) => `Tu equipo siguió trabajando <b>${min}</b> mientras no estabas.`,
    offlineEarned: 'Ganaste',
    dailyTitle: '🎁 Regalo diario',
    dailyDay: (n: number) => `Día ${n}`,
    dailyToday: 'Hoy',
    dailyTomorrow: (gold: string) => `¡Volvé mañana por <b>🪙 ${gold}</b>! El regalo crece cada día seguido.`,
    collect: '¡Cobrar!',
    hint1: 'Juntá los troncos 🪵',
    hint2: 'Dejá los troncos en la cinta ⚙️',
    hint3: 'El camión carga tablones del acopio y los vende 🚚',
    hintCash: 'Juntá la plata 💰 para comprar mejoras',
    hint4: '¡Tenés oro! Pisá un cuadro de compra 👣',
    hintSave: 'Seguí juntando oro para tu primera mejora 🪙',
    hintStorageFull: '¡Acopio lleno! Mejorá el Acopio o los Camiones 🏗️',
    hintSawBusy: 'El aserradero no da abasto: mejorá la Sierra ⚙️',
    full: 'LLENO',
    sawBusy: '⚠ Saturado',
    storageFull: '⚠ Acopio lleno',
    upgraded: '¡Mejorado!',
    firstSale: '¡Primera venta!',
    firstUpgrade: '¡Primera mejora! Seguí agrandando tu aserradero',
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
      cart: (sp: number, c: number) => `Compra única · +${sp}% velocidad · lleva +${c}`,
    },
    upgrades: { axe: 'Hacha', helpers: 'Ayudante', harvester: 'Taladora', saw: 'Sierra', storage: 'Acopio', truck: 'Camión', cart: 'Cuatriciclo', furniture: 'Mueblería', port: 'Puerto', paper: 'Papelera' },
    build: 'Construir',
    hintFurniture: 'Construí la Mueblería: los tablones se vuelven muebles que valen más 🪑',
    hintPort: 'Se juntan muebles: construí el Puerto para exportarlos 🚢',
    hintPaper: 'Construí la Papelera: el aserrín se vuelve papel 📜',
    dockFull: '⚠ Muelle lleno',
    orderTitle: '📋 Pedido',
    orderText: (have: number, need: number, kind: string, secs: number, bonus: string) => `📋 ${have}/${need} ${kind} · ⏱ ${secs}s · x${bonus}`,
    orderHint: (need: number) => `Pedido: juntá ${need} tablones en el Acopio 📋`,
    orderHintProduct: (need: number, kind: string) => `Pedido: ${need} ${kind} para el camión del pedido 📋`,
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
      handMade: ['Artesano', (l: number) => `La madera a mano vale +${(l * 0.25).toFixed(2)}x`],
      orderTime: ['Clientes pacientes', (l: number) => `Los pedidos dan +${l * 15}% de tiempo`],
      startZone: ['Ventaja inicial', (l: number) => `Empezás con ${l} zona${l === 1 ? '' : 's'} abierta${l === 1 ? '' : 's'}`],
      shipFast: ['Barcos rápidos', (l: number) => `Viajes del barco ${l * 10}% más cortos`],
      goldenValue: ['Fiebre del oro', (l: number) => `Árboles dorados valen +${l}x`],
    } as Record<string, [string, (l: number) => string]>,
    // ----- jugador -----
    handMade: '🖐️ Hecho a mano x',
    harvesterPro: '¡Cosechadoras Pro!',
    streak: (x: string) => `🔥 Racha x${x}`,
    // ----- tablero de pedidos -----
    ordersBtn: (n: number) => `📋 Pedidos (${n})`,
    ordersTitle: '📋 Tablero de pedidos',
    ordersText: 'Elegí uno. Viene un camión especial a buscarlo y paga con bonus si llegás a tiempo.',
    orderKinds: { plank: 'tablones', furniture: 'muebles', paper: 'rollos de papel' } as Record<string, string>,
    orderSize: { small: 'Chico', big: 'Grande', rush: 'Urgente', furniture: 'Muebles', paper: 'Papel' } as Record<string, string>,
    orderWhere: { plank: 'Juntalos en el Acopio', furniture: 'Salen de la Mueblería', paper: 'Salen de la Papelera' } as Record<string, string>,
    orderNeedsStorage: 'Necesita un Acopio más grande',
    orderTake: 'Aceptar',
    orderLater: 'Después',
    orderNew: '¡Pedidos nuevos! Tocá 📋 para elegir uno',
    // ----- gigante, tormenta -----
    bossAppear: '👑 ¡Apareció un árbol gigante! Sólo lo podés talar vos',
    bossLabel: '👑 Árbol gigante',
    bossDown: '👑 ¡Cayó el gigante! Juntá los troncos',
    stormStart: '⛈️ ¡Tormenta! El viento tira árboles: juntá los troncos',
    stormEnd: '🌤️ Pasó la tormenta',
    // ----- misiones -----
    missionsBtn: '🎯',
    missionsTitle: '🎯 Misiones del día',
    missionsText: 'Cada día hay misiones nuevas. Cada una da ⭐ estrellas.',
    missionDone: (name: string, stars: number) => `🎯 Misión cumplida: ${name} +⭐${stars}`,
    missionNames: {
      chop: (n: number) => `Talá ${n} árboles vos`,
      orders: (n: number) => `Cumplí ${n} pedidos`,
      golden: (n: number) => `Talá ${n} árbol${n > 1 ? 'es' : ''} dorado${n > 1 ? 's' : ''}`,
      ship: (n: number) => `Mandá ${n} barcos`,
      streak: (n: number) => `Llegá a una racha de ${n}`,
      upgrades: (n: number) => `Comprá ${n} mejoras`,
      zone: (n: number) => `Abrí ${n} zona${n > 1 ? 's' : ''}`,
      boss: (n: number) => `Talá ${n} árbol${n > 1 ? 'es' : ''} gigante${n > 1 ? 's' : ''}`,
    } as Record<string, (n: number) => string>,
    // ----- ropa -----
    looksBtn: '👕',
    looksTitle: '👕 Ropa',
    looksYou: 'Vos',
    looksCrew: 'Tu cuadrilla',
    hats: { helmet: 'Casco', cap: 'Gorra', beanie: 'Gorro de lana', cowboy: 'Vaquero', viking: 'Vikingo', crown: 'Corona' } as Record<string, string>,
    shirts: { red: 'Roja', blue: 'Azul', plaid: 'Leñadora', green: 'Verde', black: 'Negra', gold: 'Dorada' } as Record<string, string>,
    needText: (n: { sales?: number; starsTotal?: number; missions?: number; bosses?: number }) =>
      n.sales ? `Vendé ${n.sales} empresa${n.sales > 1 ? 's' : ''}` : n.starsTotal ? `Ganá ⭐ ${n.starsTotal}` : n.missions ? `${n.missions} misión${n.missions > 1 ? 'es' : ''}` : `${n.bosses} gigante${(n.bosses ?? 0) > 1 ? 's' : ''}`,
    perkLocked: (n: number) => `🔒 Se abre con ⭐ ${n} ganadas`,
    shipSold: '¡Exportado!',
    tools: ['Hacha', 'Hacha doble', 'Motosierra', 'Motosierra Pro', 'Motosierra de oro', 'Sierra láser'],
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
