/** Sonidos sintetizados con Web Audio (cero archivos = carga instantánea). */
import { Save } from './save';
import { MUSIC } from './balance';

class SoundImpl {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private last: Record<string, number> = {};
  private platformMuted = false;
  setPlatformMuted(m: boolean) {
    this.platformMuted = m;
    this.apply();
  }

  unlock() {
    if (!this.ctx) {
      try {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new Ctx();
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        this.apply();
        this.startMusic();
      } catch {
        return;
      }
    }
    if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {});
  }
  get muted() {
    return Save.data.muted;
  }
  setMuted(m: boolean) {
    Save.data.muted = m;
    Save.save();
    this.apply();
  }
  private apply() {
    if (this.master) this.master.gain.value = this.muted || this.platformMuted ? 0 : 0.35;
  }
  private throttle(n: string, ms: number) {
    const now = performance.now();
    if (now - (this.last[n] ?? 0) < ms) return true;
    this.last[n] = now;
    return false;
  }
  private tone(freq: number, dur: number, type: OscillatorType, vol = 0.5, slideTo?: number, delay = 0) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  pickup() {
    if (this.throttle('pickup', 50)) return;
    this.tone(520 + Math.random() * 80, 0.07, 'triangle', 0.3, 780);
  }
  drop() {
    if (this.throttle('drop', 60)) return;
    this.tone(330, 0.08, 'triangle', 0.3, 220);
  }
  coin() {
    if (this.throttle('coin', 70)) return;
    this.tone(988, 0.07, 'square', 0.14);
    this.tone(1319, 0.16, 'square', 0.14, undefined, 0.07);
  }
  pay() {
    if (this.throttle('pay', 45)) return;
    this.tone(700 + Math.random() * 200, 0.05, 'square', 0.08);
  }
  buy() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.3, undefined, i * 0.06));
  }
  fanfare() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'square', 0.15, undefined, i * 0.12));
  }
  angry() {
    if (this.throttle('angry', 200)) return;
    this.tone(220, 0.25, 'sawtooth', 0.12, 110);
  }
  tip() {
    if (this.throttle('tip', 90)) return;
    [1319, 1568, 2093].forEach((f, i) => this.tone(f, 0.09, 'triangle', 0.16, undefined, i * 0.05));
  }
  // ---------- música de fondo: tarantela simple en loop (bajo + mandolina) ----------
  private musicGain: GainNode | null = null;
  private nextBeat = 0;
  private beat = 0;
  private startMusic() {
    if (!this.ctx || !this.master || this.musicGain) return;
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = MUSIC.volume;
    this.musicGain.connect(this.master);
    this.nextBeat = this.ctx.currentTime + 0.3;
    setInterval(() => this.scheduleMusic(), 100);
  }
  private note(freq: number, t: number, dur: number, type: OscillatorType, vol: number) {
    if (!this.ctx || !this.musicGain) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.musicGain);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  private scheduleMusic() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const step = 60 / MUSIC.bpm / 2; // corcheas
    // acordes: Do, Fa, Sol, Do / La m, Fa, Sol, Do (2 compases de 6 corcheas cada uno)
    const roots = [130.8, 174.6, 196.0, 130.8, 110.0, 174.6, 196.0, 130.8];
    const tri = [[0, 4, 7], [0, 4, 7], [0, 4, 7], [0, 4, 7], [0, 3, 7], [0, 4, 7], [0, 4, 7], [0, 4, 7]];
    const melody = [12, 11, 12, 14, 12, 7, 9, 7, 5, 4, 5, 7, 7, 5, 4, 2, 4, 7, 12, 11, 12, 14, 16, 14, 9, 12, 9, 7, 5, 9, 12, 14, 11, 7, 11, 14, 12, 7, 4, 0, 4, 7];
    while (this.nextBeat < this.ctx.currentTime + 0.4) {
      const t = this.nextBeat;
      const bar = Math.floor(this.beat / 6) % roots.length;
      const pos = this.beat % 6;
      const r = roots[bar];
      if (pos === 0 || pos === 3) this.note(r / 2, t, step * 2.5, 'triangle', 0.5); // bajo
      if (pos === 1 || pos === 2 || pos === 4 || pos === 5) for (const n of tri[bar]) this.note(r * 2 * 2 ** (n / 12), t, step * 0.8, 'triangle', 0.08); // acorde
      const m = melody[this.beat % melody.length];
      if (pos !== 5) this.note(r * 2 ** ((m + 12) / 12) / (r / 130.8), t, step * 0.9, 'square', 0.05); // mandolina
      this.nextBeat += step;
      this.beat++;
    }
  }
  scooter() {
    if (this.throttle('scooter', 300)) return;
    this.tone(160, 0.5, 'sawtooth', 0.08, 260);
  }
}

export const Sound = new SoundImpl();
