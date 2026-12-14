// ============================================================
//  Временная заглушка полёта камеры (пока нет public/hero.mp4).
//  Настоящая 3D-проекция на 2D canvas: камера летит над морем
//  сквозь туман → к бетонному павильону → сквозь стекло → к модели у окна.
//  draw(p) — p от 0 до 1, рисует кадр. Без аллокаций тяжёлых ресурсов в кадре.
// ============================================================

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (c1, c2, t) => `rgb(${(c1[0] + (c2[0] - c1[0]) * t) | 0},${(c1[1] + (c2[1] - c1[1]) * t) | 0},${(c1[2] + (c2[2] - c1[2]) * t) | 0})`;

const FOG = hex('#D9DCDF');
const FOG_DIM = hex('#AEB4BA');
const SKY_TOP = hex('#7F8A95');
const BLUE = hex('#2B3A4A');
const GRAPHITE = hex('#1E2124');
const CONCRETE = hex('#8C9196');
const CONCRETE_DARK = hex('#5E6368');
const INTERIOR = hex('#2A2E33');
const COAT = hex('#17191B');

// Мир: вода y=0, камера смотрит вдоль +Z
const ZP = 60; // фасад павильона (стекло)
const DEPTH = 14; // глубина павильона
const Z_END = ZP + 7.2; // где останавливается камера
const PX = 12; // полуширина павильона
const FLOOR = 0.6;
const CEIL = 5.6;

// детерминированный «рандом»
const rnd = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const FOG_BANKS = Array.from({ length: 26 }, (_, i) => ({
  x: (rnd(i) - 0.5) * 70,
  y: 1 + rnd(i + 50) * 9,
  z: 6 + (i / 26) * (ZP - 4) + rnd(i + 9) * 3,
  w: 14 + rnd(i + 20) * 26,
  h: 3 + rnd(i + 30) * 4,
  a: 0.35 + rnd(i + 40) * 0.4,
}));

export function createFogScene(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  let W = 1, H = 1, dpr = 1;
  let vignette = null;

  // Спрайт тумана — рендерится один раз
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 128;
  {
    const s = sprite.getContext('2d');
    const g = s.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(225,228,231,1)');
    g.addColorStop(0.45, 'rgba(225,228,231,.55)');
    g.addColorStop(1, 'rgba(225,228,231,0)');
    s.fillStyle = g;
    s.fillRect(0, 0, 128, 128);
  }

  function resize(w, h, ratio) {
    dpr = ratio;
    W = w;
    H = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    // виньетка
    vignette = document.createElement('canvas');
    vignette.width = Math.max(2, Math.round(w / 4));
    vignette.height = Math.max(2, Math.round(h / 4));
    const v = vignette.getContext('2d');
    const g = v.createRadialGradient(
      vignette.width / 2, vignette.height / 2, Math.min(vignette.width, vignette.height) * 0.3,
      vignette.width / 2, vignette.height / 2, Math.max(vignette.width, vignette.height) * 0.75
    );
    g.addColorStop(0, 'rgba(10,12,14,0)');
    g.addColorStop(1, 'rgba(10,12,14,.55)');
    v.fillStyle = g;
    v.fillRect(0, 0, vignette.width, vignette.height);
  }

  function draw(p) {
    p = clamp(p);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // --- камера
    const camZ = Z_END * (1 - Math.pow(1 - p, 2.2));
    const settle = smooth(0, 0.64, p);
    const camH = lerp(10, FLOOR + 1.65, settle);
    const camX = Math.sin(p * Math.PI) * 1.6 * (1 - smooth(0.6, 0.9, p)) + smooth(0.7, 1, p) * 0.4;
    const f = Math.max(W, H * 1.2) * 0.62;
    const hy = H * lerp(0.36, 0.5, settle); // линия горизонта
    const cx = W / 2;
    const NEAR = 0.25;

    const proj = (X, Y, Z) => {
      const z = Z - camZ;
      return [cx + ((X - camX) * f) / z, hy + ((camH - Y) * f) / z, z];
    };

    // атмосферная дымка по расстоянию
    const haze = (z) => clamp(1 - Math.exp(-z / 38));

    // полигон с отсечением по ближней плоскости
    const poly = (pts, fill) => {
      const out = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const za = a[2] - camZ, zb = b[2] - camZ;
        if (za >= NEAR) out.push(a);
        if ((za >= NEAR) !== (zb >= NEAR)) {
          const t = (NEAR - za) / (zb - za);
          out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), camZ + NEAR]);
        }
      }
      if (out.length < 3) return false;
      ctx.beginPath();
      out.forEach((pt, i) => {
        const [x, y] = proj(pt[0], pt[1], pt[2]);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      return true;
    };

    // --- небо
    const sky = ctx.createLinearGradient(0, 0, 0, hy);
    sky.addColorStop(0, mix(SKY_TOP, BLUE, 0.35));
    sky.addColorStop(0.7, mix(FOG_DIM, FOG, 0.4));
    sky.addColorStop(1, mix(FOG, [240, 242, 244], 0.4));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, hy + 1);

    // --- море
    const sea = ctx.createLinearGradient(0, hy, 0, H);
    sea.addColorStop(0, mix(FOG, FOG_DIM, 0.5));
    sea.addColorStop(0.25, mix(FOG_DIM, BLUE, 0.45));
    sea.addColorStop(1, mix(BLUE, GRAPHITE, 0.5));
    ctx.fillStyle = sea;
    ctx.fillRect(0, hy, W, H - hy);

    // дальние дюны Куршской косы
    ctx.fillStyle = mix(FOG_DIM, BLUE, 0.25);
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(0, hy);
    for (let i = 0; i <= 12; i++) {
      const x = (i / 12) * W;
      ctx.lineTo(x, hy - (2 + rnd(i + 3) * 7) * (H / 900) - (i > 7 ? 6 : 0));
    }
    ctx.lineTo(W, hy);
    ctx.fill();
    ctx.globalAlpha = 1;

    // волны — горизонтальные линии, бегущие на камеру
    const SP = 2.2;
    const first = Math.floor(camZ / SP) + 1;
    ctx.lineWidth = 1;
    for (let k = first; k < first + 60; k++) {
      const Z = k * SP;
      if (Z > ZP - 8) break;
      const [, y, z] = proj(0, 0, Z);
      if (y > H || z <= NEAR) continue;
      const a = (1 - haze(z)) * 0.32;
      ctx.strokeStyle = `rgba(217,220,223,${a})`;
      const len = W * (0.15 + rnd(k) * 0.5);
      const x0 = rnd(k + 7) * W - len / 2 + Math.sin(k) * 40;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + len, y);
      ctx.stroke();
    }

    // берег: полоса суши от ZP-8 до горизонта
    poly([[-400, 0.25, ZP - 8], [400, 0.25, ZP - 8], [400, 0.25, 900], [-400, 0.25, 900]], mix(CONCRETE_DARK, FOG, haze(ZP - 8 - camZ) * 0.9));

    // --- павильон
    const z0 = ZP, z1 = ZP + DEPTH;
    const hz = haze(Math.max(1, ZP - camZ));
    const outside = camZ < ZP;

    // плинт
    poly([[-15, FLOOR, ZP - 3], [15, FLOOR, ZP - 3], [15, FLOOR, z1 + 2], [-15, FLOOR, z1 + 2]], mix(CONCRETE, FOG, hz * 0.85));
    poly([[-15, 0.2, ZP - 3], [15, 0.2, ZP - 3], [15, FLOOR, ZP - 3], [-15, FLOOR, ZP - 3]], mix(CONCRETE_DARK, FOG, hz * 0.85));

    // интерьер: задняя стена с окном
    const inZ = clamp((camZ - (ZP - 6)) / 8); // насколько «вошли»
    const intCol = mix(INTERIOR, FOG, hz * 0.8);
    const back = mix(mix(INTERIOR, CONCRETE_DARK, 0.35), FOG, hz * 0.8);
    poly([[-PX, FLOOR, z1], [PX, FLOOR, z1], [PX, CEIL, z1], [-PX, CEIL, z1]], back);
    // окно в задней стене — туманный свет
    const wx0 = -1.2, wx1 = 5.2, wy0 = FLOOR + 0.35, wy1 = CEIL - 0.5;
    {
      const [ax, ay] = proj(wx0, wy1, z1 - 0.01);
      const [bx, by] = proj(wx1, wy0, z1 - 0.01);
      if (z1 - camZ > NEAR) {
        const g = ctx.createLinearGradient(0, ay, 0, by);
        g.addColorStop(0, mix(FOG, [245, 246, 247], 0.5));
        g.addColorStop(0.62, mix(FOG, FOG_DIM, 0.3));
        g.addColorStop(0.64, mix(FOG_DIM, BLUE, 0.3));
        g.addColorStop(1, mix(FOG_DIM, BLUE, 0.55));
        ctx.fillStyle = g;
        ctx.fillRect(ax, ay, bx - ax, by - ay);
        // переплёт
        ctx.fillStyle = mix(GRAPHITE, FOG, hz * 0.8);
        const mxl = proj((wx0 + wx1) / 2, 0, z1)[0];
        ctx.fillRect(mxl - Math.max(1, (0.06 * f) / (z1 - camZ)), ay, Math.max(2, (0.12 * f) / (z1 - camZ)), by - ay);
        // мягкое свечение окна в комнате
        ctx.globalAlpha = 0.18 * inZ;
        ctx.drawImage(sprite, ax - (bx - ax) * 0.6, ay - (by - ay) * 0.3, (bx - ax) * 2.2, (by - ay) * 1.6);
        ctx.globalAlpha = 1;
      }
    }
    // пол, потолок, боковые стены
    poly([[-PX, FLOOR, z0], [PX, FLOOR, z0], [PX, FLOOR, z1], [-PX, FLOOR, z1]], mix(mix(INTERIOR, CONCRETE, 0.25), FOG, hz * 0.8));
    poly([[-PX, CEIL, z0], [PX, CEIL, z0], [PX, CEIL, z1], [-PX, CEIL, z1]], mix(GRAPHITE, FOG, hz * 0.8));
    poly([[-PX, FLOOR, z0], [-PX, FLOOR, z1], [-PX, CEIL, z1], [-PX, CEIL, z0]], intCol);
    poly([[PX, FLOOR, z0], [PX, FLOOR, z1], [PX, CEIL, z1], [PX, CEIL, z0]], intCol);

    // световое пятно от окна на полу
    if (z1 - 3 - camZ > NEAR) {
      const [lx, ly] = proj(2, FLOOR, z1 - 2.5);
      const sz = (6 * f) / (z1 - 2.5 - camZ);
      ctx.globalAlpha = 0.22;
      ctx.drawImage(sprite, lx - sz, ly - sz * 0.18, sz * 2, sz * 0.36);
      ctx.globalAlpha = 1;
    }

    // --- модель в пальто у окна
    {
      const MZ = z1 - 3, MX = 2;
      const z = MZ - camZ;
      if (z > NEAR) {
        const [fx, fy] = proj(MX, FLOOR, MZ);
        const s = f / z; // пикселей на метр
        const col = mix(COAT, FOG, hz * 0.8);
        ctx.fillStyle = col;
        ctx.beginPath();
        // пальто-оверсайз, лёгкий разворот к окну
        const P = [
          [-0.30, 0.02], [-0.34, 0.95], [-0.36, 1.25], [-0.31, 1.44], [-0.12, 1.52],
          [0.12, 1.52], [0.30, 1.43], [0.33, 1.2], [0.32, 0.95], [0.27, 0.02],
        ];
        P.forEach(([x, y], i) => {
          const X = fx + x * s, Y = fy - (y + 0.08) * s;
          i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
        });
        ctx.closePath();
        ctx.fill();
        // ноги
        ctx.fillRect(fx - 0.17 * s, fy - 0.12 * s, 0.11 * s, 0.12 * s);
        ctx.fillRect(fx + 0.05 * s, fy - 0.12 * s, 0.11 * s, 0.12 * s);
        // голова
        ctx.beginPath();
        ctx.ellipse(fx - 0.01 * s, fy - 1.73 * s, 0.105 * s, 0.13 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        // контровой свет от окна
        ctx.strokeStyle = `rgba(217,220,223,${0.35 * inZ})`;
        ctx.lineWidth = Math.max(1, 0.012 * s);
        ctx.beginPath();
        ctx.moveTo(fx + 0.30 * s, fy - 1.51 * s);
        ctx.lineTo(fx + 0.33 * s, fy - 1.28 * s);
        ctx.lineTo(fx + 0.32 * s, fy - 1.03 * s);
        ctx.stroke();
      }
    }

    // --- стеклянный фасад (снаружи)
    if (outside) {
      const zg = ZP - camZ;
      const glassA = 0.42 * smooth(0.6, 3.5, zg);
      poly([[-PX, FLOOR, ZP], [PX, FLOOR, ZP], [PX, CEIL, ZP], [-PX, CEIL, ZP]], `rgba(206,212,218,${glassA})`);
      // импосты
      ctx.strokeStyle = mix(GRAPHITE, FOG, hz * 0.8);
      ctx.lineWidth = Math.max(1, (0.08 * f) / Math.max(zg, NEAR));
      for (let i = -4; i <= 4; i++) {
        const X = i * 3;
        if (zg <= NEAR) break;
        const [x1, y1] = proj(X, FLOOR, ZP);
        const [, y2] = proj(X, CEIL, ZP);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1, y2);
        ctx.stroke();
      }
      // блик-отражение по стеклу
      if (zg > NEAR) {
        const [gx0, gy0] = proj(-PX, CEIL, ZP);
        const [gx1, gy1] = proj(PX, FLOOR, ZP);
        const g = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
        const sweep = clamp((p - 0.3) / 0.45);
        g.addColorStop(clamp(sweep - 0.15), 'rgba(255,255,255,0)');
        g.addColorStop(sweep, `rgba(255,255,255,${0.16 * smooth(0.6, 4, zg)})`);
        g.addColorStop(clamp(sweep + 0.15), 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
      }
    }

    // крыша-плита с вылетом
    const roof = mix(mix(CONCRETE, FOG, 0.15), FOG, hz * 0.85);
    poly([[-15, CEIL + 0.9, ZP - 2.5], [15, CEIL + 0.9, ZP - 2.5], [15, CEIL + 0.9, z1 + 1], [-15, CEIL + 0.9, z1 + 1]], roof);
    poly([[-15, CEIL, ZP - 2.5], [15, CEIL, ZP - 2.5], [15, CEIL + 0.9, ZP - 2.5], [-15, CEIL + 0.9, ZP - 2.5]], mix(CONCRETE_DARK, FOG, hz * 0.85));
    poly([[-15, CEIL, ZP - 2.5], [15, CEIL, ZP - 2.5], [15, CEIL, ZP], [-15, CEIL, ZP]], mix(GRAPHITE, FOG, hz * 0.85));
    // колонны под вылетом
    for (const X of [-14, 14]) {
      poly([[X - 0.25, FLOOR, ZP - 2], [X + 0.25, FLOOR, ZP - 2], [X + 0.25, CEIL, ZP - 2], [X - 0.25, CEIL, ZP - 2]], mix(CONCRETE_DARK, FOG, hz * 0.85));
    }

    // --- слои тумана, сквозь которые летит камера
    for (const b of FOG_BANKS) {
      const z = b.z - camZ;
      if (z < 0.6 || z > 70) continue;
      const [x, y] = proj(b.x, b.y, b.z);
      const sw = (b.w * f) / z, sh = (b.h * f) / z;
      const a = b.a * smooth(0.6, 5, z) * (1 - smooth(40, 70, z)) * (1 - inZ * 0.85);
      if (a < 0.01) continue;
      ctx.globalAlpha = a;
      ctx.drawImage(sprite, x - sw / 2, y - sh / 2, sw, sh);
    }
    ctx.globalAlpha = 1;

    // общая дымка вблизи горизонта (снаружи)
    if (outside) {
      ctx.globalAlpha = 0.5 * (1 - inZ);
      const hb = H * 0.12;
      ctx.drawImage(sprite, -W * 0.2, hy - hb, W * 1.4, hb * 2);
      ctx.globalAlpha = 1;
    }

    // проход сквозь стекло — мягкая вспышка
    const flash = Math.exp(-Math.pow((camZ - ZP) / 0.9, 2));
    if (flash > 0.01) {
      ctx.fillStyle = `rgba(226,229,232,${flash * 0.55})`;
      ctx.fillRect(0, 0, W, H);
    }

    // виньетка
    if (vignette) ctx.drawImage(vignette, 0, 0, W, H);
  }

  return { resize, draw };
}
