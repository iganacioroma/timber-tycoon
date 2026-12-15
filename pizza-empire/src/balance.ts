/**
 * TODOS los números de Pizza Empire viven acá. No hardcodear números en la lógica.
 * Unidades: 1 = aprox. 1 metro. Tiempos en segundos. Plata en $.
 */

export const PLAYER = {
  speed: 6.2,
  /** Pizzas que podés cargar al principio (sube con la mochila). */
  carryBase: 4,
  /** Cada cuánto agarra/deja una pizza cuando está cerca. */
  pickInterval: 0.1,
  dropInterval: 0.07,
  /** Distancia para agarrar del horno / dejar en el mostrador. */
  reach: 1.7,
};

export const OVEN = {
  bakeTime: 2.2,
  /** Máximo de pizzas apiladas al lado de cada horno. */
  pileMax: 8,
  /** Pizzas listas al arrancar el juego (primera venta en segundos). */
  startPile: 4,
};

export const COUNTER = {
  pileMax: 24,
};

export const CUSTOMER = {
  /**
   * Clientes por segundo = demandFactor x pizzas por segundo que hacen los hornos.
   * > 1 = siempre hay un poco más de gente que pizzas (los hornos y vos son el cuello de botella).
   */
  demandFactor: 1.1,
  /** Mínimo de clientes por segundo (para que al arrancar siempre venga gente). */
  minRate: 0.35,
  /** Clientes ya esperando al arrancar. */
  startQueue: 3,
  /** Máximo por fila. Hay una fila por etapa (truck 1, pizzería 2, restaurante 3). */
  queueMax: 7,
  queueGap: 0.95,
  /** Tiempo que tarda en agarrar la pizza y pagar. */
  serveTime: 0.3,
  speed: 3.4,
  /** Precio base de una pizza. */
  price: 5,
  /**
   * Paciencia: segundos que aguanta un cliente con el mostrador VACÍO. Si se acaba, se va enojado y no paga.
   * No corre hasta la primera compra (primer minuto sin castigo).
   */
  patience: 14,
  /** La barrita de paciencia aparece cuando le queda menos de esta fracción. */
  patienceShowBelow: 0.75,
};

export const HELPER = {
  speed: 2.7,
  carry: 3,
  pickInterval: 0.3,
};

/** Propina: las pizzas que dejás VOS en el mostrador están calentitas y pagan más. */
export const TIP = {
  mult: 2,
  /** Segundos que se muestra el aviso al contratar el primer chef. */
  hintSeconds: 7,
};

export const SCOOTER = {
  /** Cada cuánto sale la moto de delivery. */
  tripTime: 7,
  carry: 4,
  /** El delivery paga más por pizza. */
  priceMult: 2,
};

/** Etapas del local: cambian el edificio, el precio y cuántas filas de clientes hay (x de cada fila). */
export const STAGES = [
  { name: 'FOOD TRUCK', priceMult: 1, lanes: [0], floor: [12, 7] },
  { name: 'PIZZERIA', priceMult: 1.6, lanes: [-0.8, 0.8], floor: [20, 8] },
  { name: 'RESTAURANT', priceMult: 2.4, lanes: [-1.1, 0, 1.1], floor: [26, 9] },
] as const;

/** Ciudades (cada "nueva ciudad" multiplica las ganancias para siempre). */
export const CITIES = [
  { name: 'Napoli', ground: 0x8fcf6a, street: 0x5b5f66 },
  { name: 'New York', ground: 0x9db44e, street: 0x4a4e55 },
  { name: 'Tokyo', ground: 0xe9b8c8, street: 0x575a66 },
  { name: 'Paris', ground: 0xb7d98a, street: 0x6a6560 },
  { name: 'Rio', ground: 0xf0d28a, street: 0x5e5a52 },
];
export const CITY_MULT_STEP = 0.5;

/** Primer minuto: cuántas compras hay que hacer antes de mostrar 2 cuadros a la vez. */
export const FIRST_MINUTE = {
  oneAtATimeUntil: 4,
  /** Después, cuántos cuadros se ven a la vez como máximo. */
  maxVisible: 2,
  /** Segundos que tarda en llenarse un cuadro estando parado encima (mínimo). */
  payTime: 0.6,
};

export type PadId =
  | 'oven2' | 'bag1' | 'helper1' | 'pizzeria' | 'oven3' | 'tables' | 'helper2' | 'fastOvens'
  | 'oven4' | 'restaurant' | 'bag2' | 'scooter' | 'oven5' | 'helper3' | 'oven6' | 'newCity';

export interface PadDef {
  id: PadId;
  icon: string;
  title: string;
  cost: number;
  /** Posición del cuadro en el piso (x, z). */
  at: [number, number];
  /** Mensaje de festejo al comprarlo. */
  msg: string;
}

/**
 * Las compras, EN ORDEN. Se muestran de a una al principio.
 * El costo se multiplica por la ciudad (ver cityCostMult).
 */
export const PADS: PadDef[] = [
  { id: 'oven2', icon: '🔥', title: 'OVEN #2', cost: 10, at: [1.6, -3.2], msg: '2nd OVEN!' },
  { id: 'bag1', icon: '🎒', title: 'BIG BAG', cost: 25, at: [4.4, 0.4], msg: 'CARRY x2!' },
  { id: 'helper1', icon: '👨‍🍳', title: 'CHEF', cost: 45, at: [-4.4, 0.4], msg: 'CHEF HIRED!' },
  { id: 'pizzeria', icon: '🏠', title: 'PIZZERIA', cost: 300, at: [4.4, 0.4], msg: 'NOW A PIZZERIA!' },
  { id: 'oven3', icon: '🔥', title: 'OVEN #3', cost: 450, at: [4.6, -3.2], msg: '3rd OVEN!' },
  { id: 'tables', icon: '🪑', title: 'TABLES', cost: 650, at: [5.2, 5.2], msg: 'PRICES UP!' },
  { id: 'helper2', icon: '👨‍🍳', title: 'CHEF #2', cost: 850, at: [-7.2, 0.4], msg: 'CHEF HIRED!' },
  { id: 'fastOvens', icon: '⚡', title: 'FAST OVENS', cost: 1200, at: [7.4, 0.4], msg: 'OVENS x2 SPEED!' },
  { id: 'oven4', icon: '🔥', title: 'OVEN #4', cost: 1500, at: [7.6, -3.2], msg: '4th OVEN!' },
  { id: 'restaurant', icon: '🏛️', title: 'RESTAURANT', cost: 2400, at: [4.4, 0.4], msg: 'NOW A RESTAURANT!' },
  { id: 'bag2', icon: '🎒', title: 'HUGE BAG', cost: 2700, at: [-4.4, 0.4], msg: 'CARRY x2!' },
  { id: 'scooter', icon: '🛵', title: 'DELIVERY', cost: 3400, at: [-5.2, 5.2], msg: 'DELIVERY OPEN!' },
  { id: 'oven5', icon: '🔥', title: 'OVEN #5', cost: 4200, at: [-4.4, -3.2], msg: '5th OVEN!' },
  { id: 'helper3', icon: '👨‍🍳', title: 'CHEF #3', cost: 4800, at: [-7.2, 0.4], msg: 'CHEF HIRED!' },
  { id: 'oven6', icon: '🔥', title: 'OVEN #6', cost: 5600, at: [10.6, -3.2], msg: '6th OVEN!' },
  { id: 'newCity', icon: '✈️', title: 'NEW CITY', cost: 10000, at: [4.4, 0.4], msg: '' },
];

/** Hornos: posición (x, z) de cada uno y qué compra lo habilita (el 1 viene de entrada). */
export const OVEN_SLOTS: { at: [number, number]; pad: PadId | null }[] = [
  { at: [-1.4, -3.2], pad: null },
  { at: [1.6, -3.2], pad: 'oven2' },
  { at: [4.6, -3.2], pad: 'oven3' },
  { at: [7.6, -3.2], pad: 'oven4' },
  { at: [-4.4, -3.2], pad: 'oven5' },
  { at: [10.6, -3.2], pad: 'oven6' },
];

/** Mostrador: el jugador está atrás (z menor), los clientes adelante (z mayor). */
export const COUNTER_AT: [number, number] = [0, 2.2];

/** Efectos numéricos de las compras. */
export const EFFECTS = {
  bagMult: 2,
  fastOvensMult: 0.5,
  tablesPriceMult: 1.4,
};

/** El costo de todo sube un poco en cada ciudad nueva (pero ganás más). */
export function cityCostMult(city: number) {
  return Math.pow(1.25, city);
}
export function cityIncomeMult(city: number) {
  return 1 + city * CITY_MULT_STEP;
}

export const SAVE_KEY = 'pizza-empire-save-v1';
export const SAVE_EVERY = 3;

/** Cámara: cuántos metros entran a lo alto de la pantalla. Se aleja al crecer el local. */
export const CAMERA = {
  tallPortrait: 19,
  tallLandscape: 14,
  /** +% de alejamiento por etapa del local. */
  stageZoom: 0.18,
  /** Mínimo de metros a lo ancho (celular parado). */
  minUnitsWide: 13,
  follow: 5,
};
