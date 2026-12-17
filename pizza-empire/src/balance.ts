/**
 * TODOS los números de Pizza Empire viven acá. No hardcodear números en la lógica.
 * Unidades: 1 = aprox. 1 metro. Tiempos en segundos. Plata en $.
 */

export const PLAYER = {
  /** Productos extra que llevás arriba de la pila (aparte de las pizzas). */
  extraMax: 3,
  speed: 6.2,
  /** Pizzas que podés cargar al principio (sube con la mochila). */
  carryBase: 4,
  /** Cada cuánto agarra/deja una pizza cuando está cerca. */
  pickInterval: 0.1,
  dropInterval: 0.07,
  /** Distancia para agarrar del horno / dejar en el mostrador. */
  reach: 1.7,
};

/**
 * Hornos: cada pizza cruda que metés tarda bakeTime en salir. Entran "slots" pizzas a la vez.
 * Mejorar el horno (LV2, LV3, LV4) lo hace más rápido y le entran más.
 */
export const OVEN = {
  /** Altura de la mesita donde salen las pizzas del horno. */
  tableH: 0.8,
  levels: [
    { bake: 3.5, slots: 3 },
    { bake: 3.0, slots: 5 },
    { bake: 2.6, slots: 7 },
    { bake: 2.2, slots: 9 },
  ],
  /** Ancho del horno por nivel: cada nivel es un horno más largo (entran más pizzas). */
  widths: [1.7, 2.1, 2.5, 2.9],
  /** Mesita de las listas: al costado derecho del horno (no adelante, así no lo tapa). */
  sideGap: 0.5,
  /** Cinta: riel atrás de los hornos (z del horno - backRail) y bajada a la ventana en x = dropX. */
  backRail: 0.9,
  dropX: 1.1,
  /** Máximo de pizzas listas apiladas adelante de cada horno. */
  pileMax: 8,
  /** Pizzas listas al arrancar el juego (primera venta en segundos). */
  startPile: 4,
};

/** Mesada de preparación: parado al lado, se llena la barrita y te llevás una pizza cruda. */
export const PREP = {
  time: 0.7,
  /** Los cocineros tardan un poco más que vos. */
  cookMult: 1.3,
  /** Con la mejora FAST PREP. */
  fastMult: 0.55,
  reach: 1.7,
};

export const COUNTER = {
  pileMax: 24,
  /** Alfombra detrás del mostrador: SÓLO parado ahí dejás las pizzas (así podés pasar de largo con la pila). */
  dropZone: { w: 3.0, d: 1.3 },
};

export const CUSTOMER = {
  /**
   * Clientes por segundo = demandFactor x pizzas por segundo que hacen los hornos.
   * > 1 = siempre hay un poco más de gente que pizzas (los hornos y vos son el cuello de botella).
   */
  demandFactor: 1,
  /** Pizzas por segundo que saca cada persona en la cocina (vos o un cocinero), contando caminatas. */
  perWorker: 0.18,
  /** Mínimo de clientes por segundo (para que al arrancar siempre venga gente). */
  minRate: 0.35,
  /** Clientes ya esperando al arrancar. */
  startQueue: 3,
  /** Máximo por fila. Hay una fila por etapa (truck 1, pizzería 2, restaurante 3). */
  queueMax: 6,
  queueGap: 0.95,
  /** Tiempo que tarda en agarrar la pizza y pagar. */
  serveTime: 0.3,
  speed: 3.4,
  /** Precio base de una pizza. */
  price: 8,
  /**
   * Paciencia: segundos que aguanta un cliente con el mostrador VACÍO. Si se acaba, se va enojado y no paga.
   * No corre hasta la primera compra (primer minuto sin castigo).
   */
  patience: 14,
  /** Paciencia esperando la pizza después de pagar. */
  pickupPatience: 24,
  /** La barrita de paciencia aparece cuando le queda menos de esta fracción. */
  patienceShowBelow: 0.4,
};

export const HELPER = {
  speed: 3.3,
  /** Pizzas que lleva un cocinero (crudas al horno o listas a la ventana). */
  carry: 4,
  pickInterval: 0.2,
};

/** Propina: las pizzas que dejás VOS en el mostrador están calentitas y pagan más. */
export const TIP = {
  mult: 2,
  /** Segundos que se muestra el aviso al contratar el primer chef. */
  hintSeconds: 7,
};

/**
 * Ventanillas: delivery (motos de apps, pared izquierda) y auto-pizza (autos, pared derecha).
 * Llegan vehículos, hacen fila afuera y el primero espera en la ventanilla. Les das la pizza
 * parado adentro, al lado de la ventanilla (o un empleado lo hace por vos). Pagan más que el mostrador.
 */
export const WINDOWS = {
  delivery: {
    /** Lugar adentro donde te parás para atender. */
    spot: [-9.0, 1.6] as [number, number],
    /** Dónde espera el primer repartidor (a pie, afuera de la ventanilla) y hacia dónde crece la fila. */
    head: [-10.7, 1.6] as [number, number],
    step: [0, 0.8] as [number, number],
    spawn: [-15.6, 17] as [number, number],
    leave: [-15.6, 17] as [number, number],
    every: 5.5,
    queueMax: 6,
    priceMult: 1.8,
    patience: 35,
    sign: 'DELIVERY',
  },
  /** Auto-pizza: carril del playón pegado a la pared izquierda. */
  drive: {
    spot: [-9.0, -1.6] as [number, number],
    head: [-12.2, -1.6] as [number, number],
    step: [0, 3.8] as [number, number],
    spawn: [-12.2, 18] as [number, number],
    leave: [-12.2, -16] as [number, number],
    every: 7,
    queueMax: 4,
    priceMult: 2.2,
    patience: 40,
    sign: 'DRIVE-THRU',
  },
  /** Distancia a la ventanilla para atender. */
  reach: 1.3,
  /** Colores de las apps de delivery (inventadas) y de los autos. */
  appColors: [0xd9443a, 0x37b37e, 0xff8c1a, 0x9b5de5, 0x00bbf9],
  carColors: [0x2f7dd1, 0xf2c230, 0xd9443a, 0xeeeeee, 0x37b37e, 0x333a44],
};

/** Etapas del local: cambian el edificio, el precio y cuántas filas de clientes hay (x de cada fila). */
export const STAGES = [
  { name: 'PIZZA SHOP', priceMult: 1, lanes: [0] },
  { name: 'PIZZERIA', priceMult: 1.6, lanes: [-0.8, 0.8] },
  { name: 'RESTAURANT', priceMult: 3, lanes: [-1.1, 0, 1.1] },
] as const;

/** Ciudades (cada "nueva ciudad" multiplica las ganancias para siempre). */
/** Look general: luz, color y efectos. */
export const LOOK = {
  sun: 2.3,
  sunColor: 0xfff0d6,
  hemi: 1.35,
  skyColor: 0xffffff,
  groundColor: 0x8fa870,
  /** Borde oscuro (estilo dibujo) alrededor de muebles, paredes y personas. */
  outline: 0x3b2a20,
  outlineWidth: 0.022,
  /** Humo de las chimeneas del horno. */
  smokeEvery: 0.35,
  smokeLife: 2.4,
};

/** Decoración KayKit: [modelo, escala, x, z, giro, altura]. */
type Deco = [string, number, number, number, number?, number?];
export const DECOR = {
  kitchen: [
    ['fridge_A_decorated', 0.6, 9.3, -5.2, -Math.PI / 2],
    ['crate_tomatoes', 0.4, -9.2, -7.9],
    ['crate_cheese', 0.4, -9.2, -7.0],
    ['crate_onions', 0.4, -9.2, -7.9, 0, 0.37],
    ['kitchencounter_sink_backsplash', 0.6, -9.3, -5.2, Math.PI / 2],
    ['dishrack_plates', 0.6, -9.3, -5.2, Math.PI / 2, 0.92],
    ['fridge_B', 0.6, -8.7, -2.55, 0],
    ['cactus_medium_A', 0.9, -9.4, 9.9],
  ] as Deco[],
  mini: [
    ['crate_tomatoes', 0.38, -3.1, -1.7],
    ['crate_cheese', 0.38, -3.1, -1.0],
    ['cactus_small_A', 0.9, -3.0, 9.6],
    ['pictureframe_medium', 0.8, -3.45, 4.5, Math.PI / 2, 1.5],
  ] as Deco[],
  dining: [
    ['cactus_medium_A', 0.9, 9.55, -1.7],
    ['cactus_small_A', 0.9, 4.85, -2.45],
    ['pictureframe_large_A', 0.7, 5.3, -2.82, 0, 0.35],
    ['pictureframe_large_B', 0.7, 8.15, -2.82, 0, 0.35],
  ] as Deco[],
  street: [
    ['firehydrant', 3.5, 6.6, 12.9],
    ['firehydrant', 3.5, -16.5, 12.9],
    ['trafficlight_A', 3.2, -2.9, 13.2, Math.PI],
    ['bush', 3, 11.2, 12.6],
    ['bush', 3, 13.2, 12.6],
    ['dumpster', 3, -9.6, -10.2, Math.PI],
    ['trash_A', 3, -9.4, 11.3],
    ['bench', 3, -6.5, 11.9],
  ] as Deco[],
};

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
  | 'ovenLv2' | 'bag1' | 'helper1' | 'pizzeria' | 'oven2' | 'cashier' | 'runner' | 'cashier2' | 'dining' | 'helper2' | 'waiter1' | 'reception'
  | 'fastPrep' | 'ovenLv3' | 'orderHall' | 'restaurant' | 'hall' | 'bag2' | 'delivery' | 'deliveryStaff' | 'waiter2' | 'oven3'
  | 'drive' | 'helper3' | 'driveStaff' | 'ovenLv4' | 'newCity' | 'machine' | 'conveyor' | 'machine2' | 'dishwasher' | 'patio' | 'waiter3';

export interface PadDef {
  id: PadId;
  icon: string;
  title: string;
  cost: number;
  /** Posición del cuadro en el piso (x, z). */
  at: [number, number];
  /** Mensaje de festejo al comprarlo. */
  msg: string;
  /** Sólo aparece si ya compraste este local. */
  needs?: PadId;
  /** Es un local vecino: al comprarlo sale el contrato para firmar. */
  lot?: string;
  /** Sólo desde esta ciudad (0 = Nápoles): cada restaurante suma cosas nuevas. */
  minCity?: number;
  /** Tamaño del cuadro (si no, 2.2). */
  size?: number;
}

/**
 * Las compras, EN ORDEN. Se muestran de a una al principio (y sólo las del local que ya tenés).
 * El costo se multiplica por la ciudad (ver cityCostMult).
 */
export const PADS: PadDef[] = [
  { id: 'ovenLv2', icon: '🔥', title: 'OVEN LV2', cost: 20, at: [-2.4, 6.5], msg: 'FASTER OVEN!' },
  { id: 'bag1', icon: '🎒', title: 'BIG BAG', cost: 50, at: [2.4, 6.5], msg: 'CARRY x2!' },
  { id: 'helper1', icon: '👨‍🍳', title: 'COOK', cost: 90, at: [-2.4, 6.5], msg: 'COOK HIRED!' },
  { id: 'pizzeria', icon: '🏚️', title: 'BUY BACK LOT', cost: 250, at: [2.4, 6.5], msg: 'NEW KITCHEN!', lot: 'the WAREHOUSE behind your shop' },
  { id: 'cashier', icon: '💵', title: 'CASHIER', cost: 300, at: [-2.2, 0.0], msg: 'CASHIER HIRED!', needs: 'pizzeria' },
  { id: 'oven2', icon: '🔥', title: 'OVEN #2', cost: 400, at: [0, 0], msg: '2nd OVEN!', needs: 'pizzeria' },
  { id: 'runner', icon: '🏃', title: 'RUNNER', cost: 450, at: [-2, -4.7], msg: 'RUNNER HIRED!', needs: 'pizzeria' },
  { id: 'dining', icon: '👟', title: 'BUY RIGHT LOT', cost: 500, at: [2.2, -0.3], msg: 'DINING ROOM OPEN!', needs: 'pizzeria', lot: 'the SHOE STORE next door' },
  { id: 'helper2', icon: '👨‍🍳', title: 'COOK #2', cost: 600, at: [2, -4.7], msg: 'COOK HIRED!', needs: 'pizzeria' },
  { id: 'waiter1', icon: '🤵', title: 'WAITER #2', cost: 700, at: [2.7, 0.4], msg: 'WAITER HIRED!', needs: 'dining' },
  { id: 'dishwasher', icon: '🧽', title: 'DISHWASHER', cost: 900, at: [8.2, -4.85], size: 1.4, msg: 'DISHWASHER HIRED!', needs: 'dining', minCity: 1 },
  { id: 'reception', icon: '💁', title: 'RECEPTION', cost: 800, at: [6.2, -1.9], msg: 'RECEPTION OPEN!', needs: 'dining' },
  { id: 'orderHall', icon: '🧺', title: 'BUY LEFT LOT', cost: 1050, at: [-2.2, 0.0], msg: 'BIG ORDER HALL!', needs: 'pizzeria', lot: 'the LAUNDRY next door' },
  { id: 'cashier2', icon: '💵', title: 'CASHIER #2', cost: 1100, at: [-5.6, 1.0], msg: '2nd REGISTER OPEN!', needs: 'orderHall' },
  { id: 'restaurant', icon: '🏛️', title: 'RESTAURANT', cost: 1300, at: [-8.4, 1.2], msg: 'NOW A RESTAURANT!', needs: 'orderHall' },
  { id: 'hall', icon: '👨‍👩‍👧', title: 'FAMILY BOOTHS', cost: 1500, at: [8.2, -1.9], msg: 'FAMILIES WELCOME!', needs: 'dining', minCity: 1 },
  { id: 'delivery', icon: '🛵', title: 'BUY PARKING LOT', cost: 1600, at: [-8.4, -1.4], msg: 'DELIVERY OPEN!', needs: 'orderHall', lot: 'the EMPTY LOT on the corner' },
  { id: 'deliveryStaff', icon: '🧑‍💼', title: 'DELIVERY STAFF', cost: 1800, at: [-6, -1.4], msg: 'STAFF HIRED!', needs: 'delivery' },
  { id: 'waiter2', icon: '🤵', title: 'WAITER #3', cost: 1900, at: [2.7, -1.5], msg: 'WAITER HIRED!', needs: 'restaurant', minCity: 1 },
  { id: 'oven3', icon: '🔥', title: 'OVEN #3', cost: 2000, at: [0, 0], msg: '3rd OVEN!', needs: 'pizzeria', minCity: 1 },
  { id: 'drive', icon: '🚗', title: 'DRIVE-THRU', cost: 2200, at: [-8.4, -1.4], msg: 'DRIVE-THRU OPEN!', needs: 'delivery', minCity: 2 },
  { id: 'helper3', icon: '👨‍🍳', title: 'COOK #3', cost: 1400, at: [2, -4.7], msg: 'COOK HIRED!', needs: 'pizzeria', minCity: 1 },
  { id: 'driveStaff', icon: '🧑‍💼', title: 'DRIVE STAFF', cost: 2600, at: [-6, -1.4], msg: 'STAFF HIRED!', needs: 'drive', minCity: 2 },
  { id: 'patio', icon: '⛱️', title: 'BUY PATIO', cost: 2400, at: [9.2, 9.6], size: 1.4, msg: 'PATIO OPEN!', needs: 'restaurant', minCity: 1, lot: 'the YARD next to the dining room' },
  { id: 'waiter3', icon: '🤵', title: 'WAITER #4', cost: 2600, at: [9.2, 9.6], size: 1.4, msg: 'WAITER HIRED!', needs: 'patio', minCity: 1 },
  { id: 'newCity', icon: '✈️', title: 'NEW CITY', cost: 5500, at: [-8.4, 1.2], msg: '', needs: 'restaurant' },
];

/**
 * Hornos: dónde va cada uno en el local chico (mini) y en la cocina de atrás (kitchen),
 * y qué compra lo habilita (el 1 viene de entrada). Los cuadros de hornos van donde va a estar el horno.
 */
export const OVEN_SLOTS: { mini: [number, number] | null; kitchen: [number, number]; pad: PadId | null }[] = [
  { mini: [-1.8, -0.9], kitchen: [-6.0, -7.4], pad: null },
  { mini: null, kitchen: [-2.2, -7.4], pad: 'oven2' },
  { mini: null, kitchen: [3.2, -7.4], pad: 'oven3' },
];

/** Mesadas de preparación (local chico: 1; cocina grande: 2, a los costados). */
export const PREP_TABLES = {
  mini: [[1.7, -1.0]] as [number, number][],
  kitchen: [[-6.6, -5.2], [6.6, -5.2]] as [number, number][],
};

/** Mostrador: el jugador está atrás (z menor), los clientes adelante (z mayor). */
export const COUNTER_AT: [number, number] = [0, 3];

/**
 * Planta del local. Etapa 0 = local chico. Desde la pizzería: la cocina pasa a una habitación
 * de atrás y los cocineros dejan las pizzas en la MESADA (pass) que está en la ventana de la cocina.
 */
export const LAYOUT = {
  mini: { x: 3.6, back: -2.2, front: 10.5 },
  big: { x: 10, back: -8.6, kitchenWall: -3, front: 10.5 },
  /** Puerta de la cocina (x desde, x hasta) y de la calle. */
  kitchenDoor: [1.8, 3.4] as [number, number],
  frontDoor: [-2.2, 2.2] as [number, number],
  /** Mesada en la ventana de la cocina. */
  pass: { x: 0, len: 3.2, max: 32 },
  spawn: [10, 14] as [number, number],
  exit: [-10, 14] as [number, number],
};

/**
 * Recepción: con recepcionista la fila se ordena (los que no entran esperan afuera en la vereda),
 * entra más gente y llegan más clientes a las mesas.
 */
export const RECEPTION = {
  /** Personas por fila ADENTRO del local cuando hay recepción. */
  insidePerLane: 4,
  /** Cuántos pueden esperar afuera, en la vereda. */
  outsideMax: 10,
  outsideZ: 12.3,
  outsideX0: 2.8,
  /** Clientes de mesa llegan más seguido (ella los ubica). */
  dinerSpawnMult: 1.7,
  /** Atril en la entrada del salón: la recepcionista lleva a cada grupo a su mesa. */
  podium: [4.6, 9.7] as [number, number],
  speed: 4.2,
};

/** Salones a los costados: canteros bajos que los separan del pasillo del medio. */
/** Cantero que separa el salón (derecha). Se pasa por adelante (openZ) o por atrás, junto al mostrador. */
/**
 * Playón de estacionamiento (a la izquierda del local): carril del auto-pizza,
 * motos de delivery y autos de los que vienen a comer.
 */
export const PARKING = {
  /** Se habilita con el delivery. */
  area: { x0: -24, x1: -13.3, z0: -6.5, z1: 14.8 },
  lane: { x: -12.2, w: 2.2 },
  motoAisle: -15.6,
  motoX: -14.3,
  motoZ: [-4.2, -3.0, -1.8, -0.6, 0.6, 1.8],
  carAisle: -20,
  carX: [-17.8, -22.2],
  carZ: [-4.6, -1.8, 1.0, 3.8, 6.6],
  /** Punto por donde los de los autos salen a la vereda. */
  gate: [-13.8, 12.6] as [number, number],
  /** Chance de que un grupo venga en auto. */
  carChance: 0.6,
  driveSpeed: 6,
  /** Distancia mínima entre autos andando (no se enciman). */
  carGap: 4.0,
};
/** Empleado de ventanilla: va a buscar las pizzas de a poco (no se queda con una pila). */
export const WINDOW_STAFF = { carry: 2, speed: 3.2 };
/**
 * Manzana comercial: arrancás en el local del medio y vas comprando los de al lado.
 * Mientras no son tuyos, hay otro negocio (con cartel FOR SALE cuando te toca).
 */
export const LOTS = {
  back: { pad: 'pizzeria' as PadId, x0: -10, x1: 10, z0: -8.6, z1: -3, name: '📦 WAREHOUSE', color: 0x9aa5b1 },
  left: { pad: 'orderHall' as PadId, x0: -10, x1: -3.6, z0: -3, z1: 10.5, name: '🧺 LAUNDRY', color: 0x8ecae6 },
  right: { pad: 'dining' as PadId, x0: 3.6, x1: 10, z0: -3, z1: 10.5, name: '👟 SHOES', color: 0xf4a3b5 },
};
/**
 * Mercado de mejoras (botón 🛒, se abre con la cocina de atrás). Se compran con plata, no pisando cuadros.
 * El orden es el de la lista.
 */
export const MARKET: { id: PadId; icon: string; title: string; desc: string; cost: number; needs?: PadId; minCity?: number }[] = [
  { id: 'machine', icon: '🤖', title: 'PREP MACHINE', desc: 'Makes raw pizzas by itself on the prep tables', cost: 650, needs: 'pizzeria' },
  { id: 'conveyor', icon: '➰', title: 'CONVEYOR BELT', desc: 'Cooks load the belt by the oven: no walking', cost: 850, needs: 'pizzeria', minCity: 2 },
  { id: 'fastPrep', icon: '⚡', title: 'FAST PREP', desc: 'You and the cooks prep 2x faster', cost: 900, needs: 'pizzeria' },
  { id: 'ovenLv3', icon: '🔥', title: 'OVEN LV3', desc: 'Bigger, longer ovens: 7 pizzas at once', cost: 1000, needs: 'pizzeria', minCity: 1 },
  { id: 'machine2', icon: '🤖', title: 'MACHINE LV2', desc: 'Dough machines work 2x faster', cost: 1600, needs: 'machine', minCity: 1 },
  { id: 'bag2', icon: '🎒', title: 'HUGE BAG', desc: 'Carry 2x more', cost: 1700, needs: 'dining' },
  { id: 'ovenLv4', icon: '🔥', title: 'OVEN LV4', desc: 'Giant turbo ovens: 9 pizzas at once', cost: 2800, needs: 'ovenLv3', minCity: 2 },
];
/** Máquina de masa (arriba de cada mesada): hace una prepizza cada `every` s y las apila (hasta `stock`); los cocineros las llevan al horno. */
export const MACHINE = { every: 1.6, lv2Mult: 0.5, stock: 6 };
/** Cinta aérea: los cocineros la cargan al lado del horno (every = segundos por pizza) y la lleva a la ventana. */
export const CONVEYOR = { every: 0.7, travel: 3.2, chute: 2.2 };
export const CONVEYOR_Y = 2.3;
/** Notas del diario (intro, premios, compras de locales). */
export const PAPER = {
  introSeconds: 2.8,
  noteSeconds: 3,
  awardLines: [
    '"Best slice in town," say neighbors.',
    'Critics can\'t stop talking about the crust.',
    'Lines out the door all week long.',
    '"Worth every penny," says a happy customer.',
  ],
};
/**
 * Fama: cada premio y cada local comprado sale en el diario y te da 🌟.
 * Con 🌟 comprás mejoras que quedan PARA SIEMPRE (también en las ciudades nuevas).
 */
export const FAME = {
  perAward: 2,
  perLot: 1,
  perCity: 3,
  perks: [
    { id: 'quality', icon: '🧀', title: 'BETTER CHEESE', desc: 'Pizzas sell for +20% (per level)', costs: [2, 4, 7], mult: 0.2 },
    { id: 'staff', icon: '🎓', title: 'STAFF TRAINING', desc: 'All employees move +20% faster', costs: [2, 5, 8], mult: 0.2 },
    { id: 'ads', icon: '📣', title: 'ADVERTISING', desc: '+20% more customers', costs: [3, 6, 9], mult: 0.2 },
  ],
};
/**
 * Cada ciudad nueva suma un producto al menú (Napoli: sólo pizza).
 * Sale de una máquina; algunos clientes lo piden además de la pizza y pagan extra.
 */
export type ProductKind = 'soda' | 'icecream' | 'coffee' | 'juice';
export const PRODUCTS: ({ kind: ProductKind; icon: string; name: string; color: number; price: number; every: number; max: number; chance: number } | null)[] = [
  null,
  { kind: 'soda', icon: '🥤', name: 'SODA', color: 0xd9443a, price: 4, every: 1.6, max: 12, chance: 0.5 },
  { kind: 'icecream', icon: '🍦', name: 'GELATO', color: 0xf7a8c4, price: 5, every: 1.8, max: 12, chance: 0.5 },
  { kind: 'coffee', icon: '☕', name: 'COFFEE', color: 0x6f4a2f, price: 5, every: 1.6, max: 12, chance: 0.55 },
  { kind: 'juice', icon: '🍹', name: 'JUICE', color: 0xffa62b, price: 6, every: 1.6, max: 12, chance: 0.55 },
];
/** Dónde va la máquina del producto (local chico / con cocina atrás). */
/**
 * Máquinas de productos: se suman de ciudad en ciudad (2da: gaseosa; 3ra: + helado; ...).
 * Van en fila contra una pared: mini = pared derecha mirando a -x; big = pared izquierda de la caja mirando a +x.
 */
export const STATION = {
  mini: [[3.1, 2.2], [3.1, 1.0], [3.1, -0.2], [3.1, -1.4]] as [number, number][],
  big: [[-3.1, -2.2], [-3.1, -1.0], [-3.1, 0.2], [-3.1, 1.4]] as [number, number][],
  reach: 0.7,
  /** Segundos que espera lo extra antes de llevarse sólo la pizza. */
  extraWait: 4,
  /** Máximo de cada producto en el mostrador. */
  counterMax: 8,
  /** Chance de que un cliente pida algo extra: base + por cada producto que haya. */
  chanceBase: 0.35,
  chancePer: 0.1,
  chanceMax: 0.7,
};
export const PARTITION = { x: 3.6, z0: 4.8, z1: 8.6, openZ: 9.7 };

/**
 * Mostrador grande (desde la pizzería): una "caja" cerrada de la que sólo sale el jugador
 * (por la puertita). A la izquierda las cajas registradoras, a la derecha donde se retira.
 */
export const BIG_COUNTER = {
  /** Centro del lugar de retiro (las pizzas se dejan ahí). */
  pickupX: 1.6,
  /** El mostrador de las cajas va de regFrom hasta el de retiro. */
  regFrom: -6.6,
  /** Puertita del jugador (x desde, x hasta). */
  gate: [3.2, 4.4] as [number, number],
};
export const REGISTERS = {
  /** x de cada caja; la 1 la atendés vos hasta tener cajera. */
  xs: [-1.6, -5.0],
  pads: ['cashier', 'cashier2'] as PadId[],
  /** Dónde se para el cliente (adelante) y el que cobra (atrás). */
  frontZ: 3.95,
  staffZ: 2.15,
  /** Segundos para cobrar: vos sos rápido, la cajera un poco menos. */
  playerPay: 0.4,
  staffPay: 0.9,
  playerReach: 1.0,
  /** Máximo esperando su pizza: si hay más, las cajas no cobran (la fila espera). */
  pickupMax: 6,
};
/** Fila en zigzag con cintas (adelante a la izquierda). */
export const SNAKE = {
  x0: -2.2,
  z0: 5.2,
  perRow: 6,
  gap: 1.1,
  rowGap: 1.3,
  /** Filas según la etapa (pizzería, restaurante). */
  rows: [0, 2, 4],
  /** Fila simple (antes del local de la izquierda). */
  smallMax: 5,
  /** En la fila se impacientan despacio (más si nadie cobra). */
  patienceRate: 0.25,
  idleRate: 0.3,
};

/** Empleado de mostrador: lleva pizzas de la mesada al mostrador. */
export const CASHIER = {
  speed: 3.0,
  carry: 4,
  pickInterval: 0.2,
};

/** Efectos numéricos de las compras. */
export const EFFECTS = {
  bagMult: 2,
};

/** Salón: clientes que se sientan y hay que llevarles la pizza (vos o un mozo). */
export const DINING = {
  /** Mesas (x, z) de cada salón. Cada mesa tiene 2 sillas. */
  /** Mesas de 2 (de costado: sillas adelante y atrás). */
  tables: [[5.4, 7.7], [7.0, 7.7], [5.4, 5.2], [7.0, 5.2], [5.4, 2.6], [7.0, 2.6]] as [number, number][],
  /** Al pasar a RESTAURANT se suma la fila del fondo. */
  restaurantTables: [[5.4, -0.2], [7.0, -0.2]] as [number, number][],
  /** Boxes familiares contra la pared (2 bancos y mesa más grande, 4 lugares). Vienen con FAMILY TABLES; el restaurante suma más. */
  booths: [[8.9, 7.5], [8.9, 4.9], [8.9, 2.3]] as [number, number][],
  restaurantBooths: [[8.9, -0.4]] as [number, number][],
  /** Alfombra del salón (todo el rectángulo). */
  rug: { x0: 4.6, x1: 9.86, z0: -2.86, z0Restaurant: -2.86, z1: 10.36 },
  /** Pedazo de alfombra entre los canteros y el salón (adelante de la caja de empleados). */
  rugFront: { x0: 3.75, z0: 3.1 },
  /** Con FAMILY TABLES las mesas son de 4 y llegan familias. */
  familySeats: 4,
  /** Cada cuánto llega un cliente para sentarse (si hay silla libre). */
  spawnEvery: 3.2,
  /** El cliente sentado paga más que el de mostrador. */
  priceMult: 1.5,
  /** Paciencia esperando la comida (corre siempre). */
  patience: 30,
  eatTime: 4,
  /** Distancia para entregarle la pizza. */
  reach: 2.0,
  /** Segundos del aviso al abrir el salón. */
  hintSeconds: 7,
};

export const WAITER = {
  speed: 3.6,
  carry: 3,
  pickInterval: 0.3,
};

/** Puntaje del servicio (estrellas). */
export const RATING = {
  /** Cuántas atenciones recientes cuentan para el promedio. */
  window: 30,
  /** Paciencia que le quedaba al cliente para 5 y 4 estrellas (si no, 3; si se va enojado, 1). */
  five: 0.66,
  four: 0.33,
  /** Clientes que llegan = normal x (demandBase + demandPerStar x estrellas). 5★ = x1, 3★ = x0.8, 1★ = x0.6. */
  demandBase: 0.5,
  demandPerStar: 0.1,
};

/** Premios: se cuelgan en la pared y dan un bonus de plata. Se ganan una vez por partida. */
export const AWARDS: { id: string; kind: 'sold' | 'happy' | 'rating'; goal: number; title: string; short: string; icon: string; bonus: number }[] = [
  { id: 's25', kind: 'sold', goal: 25, title: '25 PIZZAS SOLD', short: '25', icon: '🍕', bonus: 20 },
  { id: 's100', kind: 'sold', goal: 100, title: '100 PIZZAS SOLD', short: '100', icon: '🍕', bonus: 80 },
  { id: 'h50', kind: 'happy', goal: 50, title: '50 HAPPY CUSTOMERS', short: '50', icon: '😊', bonus: 120 },
  { id: 's250', kind: 'sold', goal: 250, title: '250 PIZZAS SOLD', short: '250', icon: '🍕', bonus: 250 },
  { id: 'r48', kind: 'rating', goal: 4.8, title: '4.8 STAR SERVICE', short: '4.8', icon: '⭐', bonus: 300 },
  { id: 'h200', kind: 'happy', goal: 200, title: '200 HAPPY CUSTOMERS', short: '200', icon: '😊', bonus: 400 },
  { id: 's500', kind: 'sold', goal: 500, title: '500 PIZZAS SOLD', short: '500', icon: '🍕', bonus: 500 },
  { id: 's1000', kind: 'sold', goal: 1000, title: '1000 PIZZAS SOLD', short: '1K', icon: '🏆', bonus: 900 },
  { id: 'h600', kind: 'happy', goal: 600, title: '600 HAPPY CUSTOMERS', short: '600', icon: '😊', bonus: 1000 },
  { id: 's2500', kind: 'sold', goal: 2500, title: '2500 PIZZAS SOLD', short: '2.5K', icon: '🏆', bonus: 2000 },
];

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
  /** Zoom al elegir personaje. */
  closeUp: 0.4,
  tallPortrait: 19,
  tallLandscape: 14,
  /** +% de alejamiento por etapa del local. */
  stageZoom: 0.25,
  /** Mínimo de metros a lo ancho (celular parado). */
  minUnitsWide: 13,
  follow: 5,
};

/** Vida en la calle: autos que pasan y gente caminando por la vereda de enfrente. */
export const STREET = { cars: 4, gap: 4.2, carSpeed: 5, laneA: 14.4, laneB: 16.4, walkers: 7, walkSpeed: 1.3, walkZ: 20.1, span: 42 };
/** Música de fondo sintetizada (volumen relativo al resto). */
export const MUSIC = { volume: 0.18, bpm: 112 };
/** Pasillo (callejón) entre tu local chico y el depósito de atrás. */
export const ALLEY = 1.6;

/** Al volver: ganancias offline (parte de lo que ganabas por segundo) y regalo diario con racha. */
export const OFFLINE = { share: 0.35, maxHours: 2, minSeconds: 120, minMoney: 20, giftMin: 60, giftSeconds: 90, streakMax: 7 };
/** Cocina: alto de las paredes que dan a la cámara y mesita de prepizzas junto a cada mesada (sólo con máquina). */
export const KITCHEN = { frontWallH: 1.15, rawTableDx: 1.75 };

/**
 * Hora pico: cada tanto llega mucha gente de golpe y pagan más.
 * Si se van pocos enojados, al final te dan un premio (parte de lo que ganaste en la hora pico).
 */
export const RUSH = { firstAt: 150, every: 100, duration: 22, spawnMult: 2.6, priceMult: 1.5, patienceMult: 2, maxAngry: 3, bonusShare: 0.6, needs: 'pizzeria' as PadId };

/**
 * Cada ciudad tiene su propio local: colores, piso, cartel, barrio y un salón con otro plano.
 * dining: classic (mesas y boxes), bar (barra de diner con banquetas), belt (barra con cinta de platos),
 * bistro (muchas mesitas), tiki (barra de playa + mesas).
 */
export type DiningPlan = 'classic' | 'bar' | 'belt' | 'bistro' | 'tiki';
export const CITY_LOOK: {
  sign: string; wall: number; trim: number; signBg: string; floor: [string, string]; rug: number;
  tree: 'tree' | 'cherry' | 'palm'; tall: number; dining: DiningPlan; extra: 'none' | 'skyline' | 'lanterns' | 'eiffel' | 'sea';
}[] = [
  { sign: 'RISTORANTE', wall: 0xf7f1e8, trim: 0x2c6f4f, signBg: '#2c6f4f', floor: ['#f6c843', '#fff6dc'], rug: 0xb5303a, tree: 'tree', tall: 1, dining: 'classic', extra: 'none' },
  { sign: 'DINER', wall: 0xe9eef2, trim: 0xc0392b, signBg: '#c0392b', floor: ['#2d2d33', '#f4f4f4'], rug: 0x2f5d8a, tree: 'tree', tall: 2.4, dining: 'bar', extra: 'skyline' },
  { sign: 'PIZZA-YA', wall: 0xf3e7cf, trim: 0x2b2b2b, signBg: '#b8262e', floor: ['#c9b47a', '#e6d9ae'], rug: 0x5d7f45, tree: 'cherry', tall: 1.4, dining: 'belt', extra: 'lanterns' },
  { sign: 'BISTRO', wall: 0xf1e4c8, trim: 0x1f3a5f, signBg: '#1f3a5f', floor: ['#3a5a7a', '#f2f2ee'], rug: 0x7a2e3a, tree: 'tree', tall: 1.2, dining: 'bistro', extra: 'eiffel' },
  { sign: 'PIZZARIA', wall: 0xfff1d0, trim: 0x0f9d8a, signBg: '#0f9d8a', floor: ['#f4a261', '#fde9b8'], rug: 0x2a9d8f, tree: 'palm', tall: 0.9, dining: 'tiki', extra: 'sea' },
];
/** Medidas de las barras del salón (x de la barra, z de las banquetas). */
export const DINING_PLANS = {
  bar: { x: 6.5, w: 0.8, z0: 1.6, z1: 8.6, stoolX: 5.55, stools: [2.1, 3.1, 4.1, 5.1, 6.1, 7.1, 8.1] },
  belt: { x: 6.1, w: 1.0, z0: 1.8, z1: 8.4, left: 5.0, right: 7.2, stools: [2.4, 3.7, 5.0, 6.3, 7.6] },
  bistro: { tables: [[5.3, 8.4], [6.9, 8.4], [5.3, 6.4], [6.9, 6.4], [5.3, 4.4], [6.9, 4.4], [5.3, 2.4], [6.9, 2.4]] as [number, number][] },
  tiki: { x: 5.0, w: 0.8, z0: 1.8, z1: 8.4, stoolX: 5.85, stools: [2.4, 3.7, 5.0, 6.3, 7.6], tables: [[7.1, 7.7], [7.1, 5.2], [7.1, 2.6]] as [number, number][] },
};

/** Depósito de insumos en la esquina de atrás a la derecha de la cocina (con puerta). */
export const STORAGE = {
  x0: 7.4,
  z1: -6.2,
  door: [8.2, 9.2] as [number, number],
  wallH: 2.2,
  /** Estantes con frascos en la pared del fondo (x). */
  backShelves: [-4.1, 0.5],
  /** Tachos de basura / balde (x, z). */
  bins: [[-9.4, -3.6], [5.2, -3.5]] as [number, number][],
};

/** Caminos dentro del salón: grilla que esquiva mesas, barras y boxes (para clientes, mozos y recepcionista). */
export const NAV = { x0: -3.0, x1: 10.0, z0: -3.0, z1: 10.5, cell: 0.25, pad: 0.22, blockedCost: 30, inX: -2.95 };

/** Más detalles del local: baño, perchero, pizarrón del menú, platos sucios. */
export const EXTRAS = {
  wc: [9.4, -2.45] as [number, number],
  coatRack: [7.6, 10.05] as [number, number],
  menuBoard: [-3.4, -2.9] as [number, number],
  sidewalkBoard: [-3.3, 11.1] as [number, number],
  dirtyPlates: [-9.3, -4.2] as [number, number],
};

/** Uniforme de los empleados en cada ciudad (delantal y gorro). Mismo orden que CITIES. */
export type HatKind = 'cap' | 'paper' | 'band' | 'beret' | 'visor';
export const UNIFORMS: { apron: number; hat: HatKind; hatColor: number }[] = [
  { apron: 0x2c6f4f, hat: 'cap', hatColor: 0xc8362e },
  { apron: 0xffffff, hat: 'paper', hatColor: 0xffffff },
  { apron: 0x2b2b2b, hat: 'band', hatColor: 0xffffff },
  { apron: 0x1f3a5f, hat: 'beret', hatColor: 0x1b1b1b },
  { apron: 0x0f9d8a, hat: 'visor', hatColor: 0xf2c230 },
];
/** Empleados: se alternan hombres y mujeres. */
export const STAFF_WHO = ['maleB', 'femA', 'maleD', 'femC', 'maleF', 'femE', 'maleG', 'femD', 'maleC', 'femF'];
/** Personajes y colores para elegir al empezar. */
export const LOOKS = {
  who: ['maleA', 'femA', 'maleE', 'femB', 'maleC', 'femF'],
  colors: [0xd9443a, 0x2f7dd1, 0x37b37e, 0xf2c230, 0x9b5de5, 0x222222],
};

/** Negocios vecinos de cada ciudad (los que vas comprando): [nombre, color]. Mismo orden que CITIES. */
export const CITY_LOTS: Record<'back' | 'left' | 'right', [string, number]>[] = [
  { back: ['📦 WAREHOUSE', 0x9aa5b1], left: ['🧺 LAUNDRY', 0x8ecae6], right: ['👟 SHOES', 0xf4a3b5] },
  { back: ['🚚 DEPOT', 0x8a7f72], left: ['💈 BARBER', 0xe9c46a], right: ['🥯 DELI', 0x90be6d] },
  { back: ['🏭 STORAGE', 0xa3a3b5], left: ['🎤 KARAOKE', 0xcdb4db], right: ['🕹️ ARCADE', 0x8ecae6] },
  { back: ['🍷 CELLAR', 0x9c8b7a], left: ['🌷 FLOWERS', 0xf7b2bd], right: ['🥐 BAKERY', 0xf4d58d] },
  { back: ['🛶 BOATHOUSE', 0x7fb7be], left: ['🏄 SURF SHOP', 0x48cae4], right: ['🥥 JUICE BAR', 0xf4a261] },
];

/**
 * Platos (desde Nueva York): los comensales dejan el plato sucio en la mesa y esa silla no se usa hasta
 * que un mozo lo levanta y lo deja en la PILETA (ventanita en la pared de la cocina, a la derecha).
 * El jugador lava parado del lado de la cocina; el LAVAPLATOS lo hace solo. Sin platos limpios no se sirve en las mesas.
 */
export const DISH = {
  minCity: 1,
  /** Ventanita con la pileta: centro en x, largo. Está en la pared de la cocina. */
  x: 6.6,
  len: 1.4,
  /** Platos que hay en total (y cuántos suma el restaurante). */
  start: 10,
  restaurantExtra: 6,
  /** Segundos por plato: vos y el lavaplatos (se suman si están los dos). */
  washTime: 0.55,
  staffTime: 0.9,
  /** Platos sucios que junta un mozo antes de ir a la pileta. */
  waiterCarry: 4,
  /** Qué tan cerca de la pileta hay que estar para lavar. */
  reach: 0.9,
};

/**
 * Sector extra de cada ciudad (desde NY): un patio al costado del salón, con puerta en la esquina de adelante.
 * Trae más clientes (spawnMult) y esas mesas pagan más (priceMult). Estilo distinto por ciudad (looks, mismo orden que CITIES).
 */
export const PATIO = {
  x0: 10,
  x1: 15.6,
  z0: 0.8,
  z1: 10.5,
  /** Puerta en la pared derecha del salón (z desde, z hasta). */
  door: [8.8, 10.2] as [number, number],
  tables: [[11.6, 2.6], [13.9, 2.6], [11.6, 5.2], [13.9, 5.2], [11.6, 7.8], [13.9, 7.8]] as [number, number][],
  fenceH: 0.7,
  spawnMult: 1.6,
  priceMult: 1.25,
  /** La grilla de caminos llega hasta acá cuando tenés el patio. */
  navX1: 15.8,
  /** La plaza se corre a la derecha para dejar lugar. */
  parkShift: 3.5,
  looks: [
    { name: 'PATIO', floor: 0xb5563f, fence: 0x2b2b2b, umbrella: [0xd9443a, 0xffffff], extra: 'lights' },
    { name: 'STREET PATIO', floor: 0xa8513c, fence: 0x2b2b2b, umbrella: [0xd9443a, 0xffffff], extra: 'lights' },
    { name: 'ZEN GARDEN', floor: 0xd9d1bd, fence: 0x8b5a2b, umbrella: [0xc8362e, 0xc8362e], extra: 'cherry' },
    { name: 'TERRASSE', floor: 0x9aa0a6, fence: 0x1f3a5f, umbrella: [0x1f3a5f, 0xffffff], extra: 'flowers' },
    { name: 'BEACH DECK', floor: 0xc89a62, fence: 0xffffff, umbrella: [0xf2c230, 0x0f9d8a], extra: 'palm' },
  ] as { name: string; floor: number; fence: number; umbrella: [number, number]; extra: 'lights' | 'cherry' | 'flowers' | 'palm' }[],
};
