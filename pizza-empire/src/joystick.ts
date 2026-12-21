/**
 * Joystick flotante (HTML). Funciona con dedo y con mouse:
 *  - Tocá/clic en cualquier lado y arrastrá => te movés hacia ahí.
 *  - Toque corto sin arrastrar => cuenta como "golpe de hacha".
 */
export class Joystick {
  /** Dirección actual (-1..1). (0,0) si no se está usando. */
  x = 0;
  y = 0;
  private base: HTMLDivElement;
  private knob: HTMLDivElement;
  private pointerId: number | null = null;
  private ox = 0;
  private oy = 0;
  private startTime = 0;
  private moved = false;
  private readonly radius = 50;

  constructor(target: HTMLElement, private onTap: () => void, private onFirstInput: () => void) {
    this.base = document.createElement('div');
    this.base.className = 'joy-base';
    this.knob = document.createElement('div');
    this.knob.className = 'joy-knob';
    this.base.appendChild(this.knob);
    document.body.appendChild(this.base);

    target.addEventListener('pointerdown', (e) => {
      this.onFirstInput();
      if (this.pointerId !== null) return;
      this.pointerId = e.pointerId;
      this.ox = e.clientX;
      this.oy = e.clientY;
      this.startTime = performance.now();
      this.moved = false;
      this.base.style.left = `${this.ox}px`;
      this.base.style.top = `${this.oy}px`;
      this.knob.style.transform = 'translate(-50%,-50%)';
    });
    window.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.pointerId) return;
      let dx = e.clientX - this.ox;
      let dy = e.clientY - this.oy;
      const dist = Math.hypot(dx, dy);
      if (dist > 10) {
        this.moved = true;
        this.base.classList.add('on');
      }
      if (dist > this.radius) {
        dx = (dx / dist) * this.radius;
        dy = (dy / dist) * this.radius;
      }
      this.x = dist > 10 ? dx / this.radius : 0;
      this.y = dist > 10 ? dy / this.radius : 0;
      this.knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    });
    const end = (e: PointerEvent) => {
      if (e.pointerId !== this.pointerId) return;
      if (!this.moved && performance.now() - this.startTime < 300) this.onTap();
      this.pointerId = null;
      this.x = 0;
      this.y = 0;
      this.base.classList.remove('on');
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  }

  /** Suelta el joystick (por ejemplo al abrir un menú). */
  release() {
    this.pointerId = null;
    this.x = 0;
    this.y = 0;
    this.base.classList.remove('on');
  }
}
