/** Sonidos sintetizados con Web Audio (cero archivos = carga instantánea). */
import { Save } from './save';

class SoundImpl {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private last: Record<string, number> = {};

  unlock() {
    if (!this.ctx) {
      try {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new Ctx();
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        this.apply();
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
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.35;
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
  scooter() {
    if (this.throttle('scooter', 300)) return;
    this.tone(160, 0.5, 'sawtooth', 0.08, 260);
  }
}

export const Sound = new SoundImpl();
