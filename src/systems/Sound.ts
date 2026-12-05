/**
 * Efectos de sonido sintetizados con Web Audio API.
 * Cero archivos de audio = carga instantánea.
 */
import { GameState } from './GameState';

class SoundImpl {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private adMuted = false;
  private platformMuted = false; // silencio pedido por CrazyGames (SDK)
  private lastPlay: Record<string, number> = {};

  /** El navegador sólo deja crear audio después de un toque/tecla del jugador. */
  unlock() {
    if (!this.ctx) {
      try {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new Ctx();
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        this.applyVolume();
      } catch {
        return;
      }
    }
    // iOS puede dejar el audio 'suspended' o 'interrupted' (al volver de otra app).
    if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {});
  }

  get muted() {
    return GameState.data.muted;
  }
  setMuted(m: boolean) {
    GameState.data.muted = m;
    GameState.save();
    this.applyVolume();
  }
  setPlatformMuted(m: boolean) {
    this.platformMuted = m;
    this.applyVolume();
  }
  setAdMuted(m: boolean) {
    this.adMuted = m;
    this.applyVolume();
  }
  private applyVolume() {
    if (this.master) this.master.gain.value = this.muted || this.adMuted || this.platformMuted ? 0 : 0.35;
  }

  /** Evita que el mismo sonido suene 20 veces en el mismo instante. */
  private throttle(name: string, ms: number) {
    const now = performance.now();
    if (now - (this.lastPlay[name] ?? 0) < ms) return true;
    this.lastPlay[name] = now;
    return false;
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol = 0.5, slideTo?: number, delay = 0) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private noise(dur: number, vol = 0.4, filterFreq = 1200, delay = 0) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t);
  }

  // ---------- Sonidos del juego ----------
  chop() {
    if (this.throttle('chop', 60)) return;
    this.noise(0.08, 0.6, 900);
    this.tone(140, 0.09, 'square', 0.25, 70);
  }
  treeFall() {
    this.noise(0.35, 0.5, 400);
    this.tone(90, 0.35, 'sawtooth', 0.2, 40);
  }
  pickup() {
    if (this.throttle('pickup', 50)) return;
    this.tone(520 + Math.random() * 80, 0.07, 'triangle', 0.3, 780);
  }
  deposit() {
    if (this.throttle('deposit', 70)) return;
    this.tone(300, 0.08, 'triangle', 0.3, 200);
  }
  saw() {
    if (this.throttle('saw', 250)) return;
    this.tone(900, 0.18, 'sawtooth', 0.06, 1200);
  }
  coin() {
    this.tone(988, 0.08, 'square', 0.18);
    this.tone(1319, 0.2, 'square', 0.18, undefined, 0.08);
  }
  horn() {
    this.tone(330, 0.18, 'square', 0.15);
    this.tone(330, 0.25, 'square', 0.15, undefined, 0.22);
  }
  upgrade() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.3, undefined, i * 0.06));
  }
  error() {
    this.tone(180, 0.15, 'square', 0.15, 120);
  }
  fanfare() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'square', 0.15, undefined, i * 0.12));
  }
}

export const Sound = new SoundImpl();
