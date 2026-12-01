/**
 * BootScene: dibuja TODOS los gráficos del juego con código
 * (no hay imágenes para descargar => el juego arranca al instante).
 *
 * Para cambiar el arte más adelante, reemplazá estas texturas por
 * imágenes con el mismo nombre (key) usando this.load.image(...).
 */
import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    const g = this.make.graphics({ x: 0, y: 0 }, false);

    // --- Jugador (leñador visto desde arriba) ---
    g.clear();
    g.fillStyle(0x000000, 0.18).fillEllipse(24, 42, 34, 12); // sombra
    g.fillStyle(0x7a2020).fillCircle(24, 26, 16); // borde
    g.fillStyle(0xd23b3b).fillCircle(24, 26, 14); // camisa roja
    g.lineStyle(3, 0x8f2424).lineBetween(14, 20, 34, 20).lineBetween(14, 30, 34, 30); // cuadros
    g.lineBetween(20, 13, 20, 39).lineBetween(28, 13, 28, 39);
    g.fillStyle(0xf2c9a0).fillCircle(24, 14, 9); // cabeza
    g.fillStyle(0xe8a33a).fillEllipse(24, 9, 20, 9); // gorro
    g.fillStyle(0x2b2b2b).fillCircle(21, 15, 1.6).fillCircle(27, 15, 1.6); // ojos
    g.generateTexture('player', 48, 48);

    // --- Ayudante (camisa azul y casco amarillo) ---
    g.clear();
    g.fillStyle(0x000000, 0.18).fillEllipse(24, 42, 34, 12);
    g.fillStyle(0x1d4f8a).fillCircle(24, 26, 16);
    g.fillStyle(0x2f7dd1).fillCircle(24, 26, 14);
    g.lineStyle(3, 0x1d5fa8).lineBetween(14, 20, 34, 20).lineBetween(14, 30, 34, 30);
    g.fillStyle(0xf2c9a0).fillCircle(24, 14, 9);
    g.fillStyle(0xf2c230).fillEllipse(24, 9, 22, 10);
    g.fillStyle(0x2b2b2b).fillCircle(21, 15, 1.6).fillCircle(27, 15, 1.6);
    g.generateTexture('helper', 48, 48);

    // --- Hacha ---
    g.clear();
    g.fillStyle(0x8a5a2b).fillRect(2, 13, 26, 5);
    g.fillStyle(0xbfc7cf).fillTriangle(22, 4, 34, 6, 30, 22);
    g.fillStyle(0x8e98a2).fillTriangle(22, 4, 26, 15, 30, 22);
    g.generateTexture('axe', 36, 26);

    // --- Árbol ---
    g.clear();
    g.fillStyle(0x000000, 0.2).fillEllipse(40, 86, 60, 18);
    g.fillStyle(0xffffff).fillCircle(40, 38, 30).fillCircle(22, 50, 18).fillCircle(58, 50, 18); // se tiñe por territorio
    g.generateTexture('treeTop', 80, 96);
    // brillo del follaje (se pinta encima con otro color)
    g.clear();
    g.fillStyle(0xffffff).fillCircle(34, 30, 14).fillCircle(52, 42, 8);
    g.generateTexture('treeShine', 80, 96);

    // --- Tocón ---
    g.clear();
    g.fillStyle(0x000000, 0.2).fillEllipse(20, 26, 34, 10);
    g.fillStyle(0x6b4423).fillEllipse(20, 18, 28, 20);
    g.fillStyle(0xd8a866).fillEllipse(20, 15, 24, 14);
    g.lineStyle(1.5, 0xa97b45).strokeEllipse(20, 15, 14, 8);
    g.generateTexture('stump', 40, 32);

    // --- Tronco ---
    g.clear();
    g.fillStyle(0x7a4b25).fillRoundedRect(0, 2, 34, 14, 6);
    g.fillStyle(0x93602f).fillRect(4, 4, 24, 3);
    g.fillStyle(0xe0b36f).fillEllipse(31, 9, 8, 14);
    g.lineStyle(1, 0xa97b45).strokeEllipse(31, 9, 4, 7);
    g.generateTexture('log', 36, 18);

    // --- Tablón ---
    g.clear();
    g.fillStyle(0xc9925a).fillRect(0, 0, 34, 10);
    g.fillStyle(0xe8bd84).fillRect(0, 0, 34, 6);
    g.lineStyle(1, 0xa8743f).lineBetween(8, 3, 20, 3).lineBetween(14, 7, 30, 7);
    g.generateTexture('plank', 34, 10);

    // --- Aserradero ---
    g.clear();
    g.fillStyle(0x000000, 0.2).fillRect(8, 112, 170, 14);
    g.fillStyle(0x8b5a2b).fillRect(6, 30, 168, 90); // paredes
    g.lineStyle(2, 0x6d4520);
    for (let x = 6; x < 174; x += 14) g.lineBetween(x, 30, x, 120);
    g.fillStyle(0xb03a2e).fillTriangle(0, 34, 90, 0, 180, 34); // techo
    g.fillStyle(0x8e2c22).fillRect(0, 30, 180, 8);
    g.fillStyle(0x3d2a17).fillRect(70, 70, 40, 50); // puerta
    g.generateTexture('sawmill', 180, 128);

    // --- Hoja de sierra ---
    g.clear();
    g.fillStyle(0xcfd6dc);
    const teeth = 14;
    const pts: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < teeth * 2; i++) {
      const r = i % 2 === 0 ? 22 : 17;
      const a = (i / (teeth * 2)) * Math.PI * 2;
      pts.push(new Phaser.Math.Vector2(24 + Math.cos(a) * r, 24 + Math.sin(a) * r));
    }
    g.fillPoints(pts, true);
    g.fillStyle(0x7d8790).fillCircle(24, 24, 6);
    g.generateTexture('blade', 48, 48);

    // --- Taladora (máquina amarilla) ---
    g.clear();
    g.fillStyle(0x000000, 0.2).fillEllipse(48, 70, 90, 16);
    g.fillStyle(0x333333).fillRoundedRect(8, 50, 80, 16, 6); // orugas
    g.fillStyle(0xf2b705).fillRoundedRect(14, 24, 60, 30, 6); // cuerpo
    g.fillStyle(0x9fd3e6).fillRect(20, 28, 20, 14); // ventana
    g.fillStyle(0xd99b00).fillRect(62, 14, 8, 30); // brazo
    g.fillStyle(0x777777).fillRect(58, 6, 30, 10); // pinza
    g.generateTexture('harvester', 96, 76);

    // --- Camión ---
    g.clear();
    g.fillStyle(0x000000, 0.2).fillEllipse(70, 64, 140, 14);
    g.fillStyle(0x222222).fillCircle(28, 56, 10).fillCircle(60, 56, 10).fillCircle(114, 56, 10);
    g.fillStyle(0x5a6470).fillRect(6, 30, 96, 22); // caja/plataforma
    g.fillStyle(0x3d444c).fillRect(6, 30, 96, 4);
    g.fillStyle(0x2f7dd1).fillRoundedRect(100, 18, 36, 34, 6); // cabina
    g.fillStyle(0xbfe6ff).fillRect(118, 24, 14, 12); // vidrio
    g.generateTexture('truck', 140, 70);

    // --- Pasto (tile) ---
    g.clear();
    g.fillStyle(0xffffff).fillRect(0, 0, 64, 64);
    g.fillStyle(0x000000, 0.06);
    for (let i = 0; i < 14; i++) {
      const x = Phaser.Math.Between(0, 60);
      const y = Phaser.Math.Between(0, 60);
      g.fillRect(x, y, 2, 5);
    }
    g.generateTexture('grass', 64, 64);

    // --- Cinta transportadora (tile) ---
    g.clear();
    g.fillStyle(0x4a4f55).fillRect(0, 0, 32, 28);
    g.fillStyle(0x5c6269).fillRect(0, 3, 32, 22);
    g.fillStyle(0x3a3e43).fillRect(14, 3, 4, 22);
    g.generateTexture('belt', 32, 28);

    // --- Ruta (tile) ---
    g.clear();
    g.fillStyle(0x55585c).fillRect(0, 0, 64, 90);
    g.fillStyle(0xf2d14b).fillRect(8, 43, 28, 5);
    g.fillStyle(0x45484b).fillRect(0, 0, 64, 5).fillRect(0, 85, 64, 5);
    g.generateTexture('road', 64, 90);

    // --- Partícula (astilla) ---
    g.clear();
    g.fillStyle(0xffffff).fillRect(0, 0, 6, 4);
    g.generateTexture('chip', 6, 4);

    // --- Flecha guía ---
    g.clear();
    g.fillStyle(0x000000, 0.25).fillTriangle(4, 6, 34, 20, 4, 34);
    g.fillStyle(0xffe14d).fillTriangle(2, 2, 32, 16, 2, 30);
    g.lineStyle(2, 0x9a7a00).strokeTriangle(2, 2, 32, 16, 2, 30);
    g.generateTexture('arrow', 36, 36);

    // --- Plataforma de despacho ---
    g.clear();
    g.fillStyle(0xf2d14b).fillRoundedRect(0, 0, 70, 50, 10);
    g.fillStyle(0x2b2b2b);
    for (let x = -50; x < 70; x += 16) g.fillTriangle(x, 50, x + 8, 50, x + 58, 0);
    g.fillStyle(0xf2d14b).fillRoundedRect(8, 8, 54, 34, 8);
    g.generateTexture('pad', 70, 50);

    // --- Herramientas (cambian al mejorar el hacha) ---
    // tool0 = hacha, tool1 = hacha doble, tool2 = motosierra, tool3 = motosierra pro (dorada)
    g.clear();
    g.fillStyle(0x8a5a2b).fillRect(2, 15, 26, 5);
    g.fillStyle(0xbfc7cf).fillTriangle(22, 6, 34, 8, 30, 24);
    g.fillStyle(0x8e98a2).fillTriangle(22, 6, 26, 17, 30, 24);
    g.generateTexture('tool0', 40, 30);
    g.clear();
    g.fillStyle(0x5a3a1b).fillRect(2, 15, 28, 5);
    g.fillStyle(0xdfe6ec).fillTriangle(24, 2, 38, 6, 30, 16).fillTriangle(24, 28, 38, 24, 30, 16);
    g.fillStyle(0x9aa4ae).fillCircle(29, 16, 3);
    g.generateTexture('tool1', 40, 30);
    const chainsaw = (body: number, bar: number, key: string) => {
      g.clear();
      g.fillStyle(0x333333).fillRect(0, 12, 8, 8); // mango
      g.fillStyle(body).fillRoundedRect(6, 7, 16, 16, 4); // motor
      g.fillStyle(bar).fillRoundedRect(20, 11, 22, 8, 4); // espada
      g.fillStyle(0x222222);
      for (let x = 22; x < 42; x += 4) g.fillRect(x, 10, 2, 2).fillRect(x, 18, 2, 2); // cadena
      g.generateTexture(key, 44, 30);
    };
    chainsaw(0xf07a1a, 0xbfc7cf, 'tool2');
    chainsaw(0xf2c230, 0xfff1b0, 'tool3');

    // --- Lugar de estacionamiento ---
    g.clear();
    g.lineStyle(4, 0xffffff, 0.8).strokeRect(2, 2, 156, 76);
    g.generateTexture('bay', 160, 80);

    g.destroy();
    this.scene.start('Game');
  }
}
