/** Partida guardada en el navegador (localStorage). */
import { SAVE_KEY, type PadId } from './balance';
import { Crazy } from './crazy';

export interface SaveData {
  money: number;
  bought: PadId[];
  city: number;
  muted: boolean;
  /** Pizzas vendidas en total (estadística). */
  sold: number;
  playTime: number;
  /** Plata ya puesta en cuadros a medio pagar. */
  padPaid: Partial<Record<PadId, number>>;
  /** Últimas notas del servicio (1 a 5). */
  ratings: number[];
  /** Clientes atendidos con 5 estrellas. */
  happy: number;
  /** Premios ganados (se cuelgan en la pared). */
  awards: string[];
  /** Fama (🌟): se gana con premios y notas del diario; se gasta en mejoras para siempre. */
  fame: number;
  /** Personaje elegido y color del delantal/gorro (-1 = todavía no eligió). */
  lookWho: number;
  lookColor: number;
  perks: Record<string, number>;
  /** Mejoras del mercado que ya te mostramos (para avisar las nuevas). */
  seenMarket: string[];
  /** Última vez que se guardó (ms), para las ganancias offline. */
  lastSeen: number;
  /** Plata por segundo promedio mientras jugás (para offline y regalo). */
  rate: number;
  /** Día (AAAA-MM-DD) del último regalo diario y racha de días seguidos. */
  giftDay: string;
  streak: number;
}

function fresh(): SaveData {
  return { money: 0, bought: [], city: 0, muted: false, sold: 0, playTime: 0, padPaid: {}, ratings: [], happy: 0, awards: [], fame: 0, lookWho: -1, lookColor: 0, perks: {}, seenMarket: [], lastSeen: 0, rate: 0, giftDay: '', streak: 0 };
}

export const Save = {
  data: fresh(),
  load() {
    try {
      const raw = Crazy.getItem(SAVE_KEY);
      if (raw) this.data = { ...fresh(), ...JSON.parse(raw) };
    } catch {
      /* navegador sin localStorage: se juega igual */
    }
  },
  save() {
    try {
      this.data.lastSeen = Date.now();
      Crazy.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch {
      /* sin lugar o bloqueado */
    }
  },
  reset() {
    const muted = this.data.muted;
    this.data = fresh();
    this.data.muted = muted;
    this.save();
  },
  has(id: PadId) {
    return this.data.bought.includes(id);
  },
};
