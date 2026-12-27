/**
 * Procedural Song-Dynasty Shan-Shui Brushwork & Dual-Brush Calligraphy Library
 * for `06.卜算子·无端` (Pale Xuan-paper / cold-celadon silk scroll + five-tone sumi ink).
 *
 * Heavy mountain layers (far/mid/near `3840x1080` seamless scrolls + `paperBase`)
 * are pre-baked once at init so runtime stays silky 60fps.
 */

export const W = 1920;
export const H = 1080;
export const SCROLL_W = 3840;

export const FONT_BRUSH = '"BusuanziBrush", "STXingkai", "STKaiti", serif';
export const FONT_KAI = '"BusuanziKai", "STXingkai", "STKaiti", serif';

export const INK = {
  paperTop: '#EAEBE3',
  paperMid: '#E1E5DC',
  paperBot: '#D5DDD6',
  paperWarm: '#EBE5D6',
  jiao: '#141B1E',    // 焦墨
  nong: '#222D32',    // 浓墨
  zhong: '#3B4B50',   // 重墨
  dan: '#697B7D',     // 淡墨
  qing: '#9EB0AE',    // 清墨
  celadonDark: '#3F5D5C',
  celadon: '#5E807B',
  celadonLight: '#8EA8A2',
  indigo: '#455F6E',
  ochre: '#8C6746',
  amber: '#D89643',
  seal: '#A62639',
  sealSoft: 'rgba(166, 38, 57, 0.88)',
};

export function clamp(v, lo = 0, hi = 1) {
  return Math.max(lo, Math.min(hi, v));
}
export function lerp(a, b, t) {
  return a + (b - a) * t;
}
export function smoothstep(e0, e1, x) {
  const u = clamp((x - e0) / Math.max(1e-6, e1 - e0));
  return u * u * (3 - 2 * u);
}
export function easeOutCubic(x) {
  const u = clamp(x);
  return 1 - Math.pow(1 - u, 3);
}
export function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
export function noise1(x) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash(i), hash(i + 1), u);
}
export function fbm1(x, octaves = 5) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let o = 0; o < octaves; o++) {
    sum += amp * noise1(x * freq + o * 17.3);
    freq *= 2.04;
    amp *= 0.48;
  }
  return sum;
}
/** Periodic ridge height for seamless 3840px horizontal scroll tiling */
function periodicRidge(u, seed, harmonics) {
  const th = u * Math.PI * 2;
  let v = 0;
  for (let i = 0; i < harmonics.length; i++) {
    const [k, amp, ph] = harmonics[i];
    v += Math.sin(th * k + ph + seed) * amp;
  }
  // Sharpen peaks & broaden valleys like Song-dynasty 高远 mountains
  return Math.pow(clamp(v * 0.5 + 0.5), 1.45);
}

export function hexToRgba(hex, a = 1) {
  const c = hex.replace('#', '');
  const n = Number.parseInt(c, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${clamp(a).toFixed(3)})`;
}

/**
 * Variable-pressure tapered calligraphy stroke with optional split dry-brush hairs (飞白).
 */
export function drawBrushStroke(ctx, pts, w0, w1, color, opts = {}) {
  const { alpha = 1.0, dryBrush = false, seed = 1.0 } = opts;
  if (!pts || pts.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;

  const passes = dryBrush ? 3 : 1;
  for (let p = 0; p < passes; p++) {
    const hairOff = dryBrush ? (p - 1) * Math.max(0.8, w0 * 0.32) : 0;
    const hairScale = dryBrush ? (p === 1 ? 0.56 : 0.36) : 1.0;
    for (let i = 0; i < pts.length - 1; i++) {
      const u = i / Math.max(1, pts.length - 2);
      if (dryBrush && hash(i * 13.7 + p * 31.1 + seed) > 0.72) continue;
      const a = pts[i];
      const b = pts[i + 1];
      const taper = lerp(w0, w1, u) * hairScale;
      ctx.globalAlpha = alpha * (dryBrush ? lerp(0.85, 0.25, u * 0.7) : lerp(1.0, 0.65, u * 0.4));
      ctx.lineWidth = Math.max(0.6, taper);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1] + hairOff);
      ctx.lineTo(b[0], b[1] + hairOff);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Pre-baked Xuan-paper base (`1920x1080`) with organic mulberry fibers & mineral washes.
 */
function bakePaperBase(warmMode = false) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (warmMode) {
    g.addColorStop(0.0, '#ECE7DA');
    g.addColorStop(0.55, '#E4DCCA');
    g.addColorStop(1.0, '#D7CEB9');
  } else {
    g.addColorStop(0.0, '#EAECE4');
    g.addColorStop(0.45, '#E0E5DD');
    g.addColorStop(0.78, '#D7DFD9');
    g.addColorStop(1.0, '#CED7D1');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Subtle organic antique mottling / watercolor blooms
  for (let i = 0; i < 65; i++) {
    const x = hash(i * 19.3 + 1.1) * W;
    const y = hash(i * 23.7 + 2.3) * H;
    const r = 130 + hash(i * 7.9) * 340;
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    const kind = i % 3;
    const col = kind === 0
      ? (warmMode ? 'rgba(182,158,124,0.055)' : 'rgba(122,148,142,0.048)')
      : kind === 1
        ? 'rgba(255,253,246,0.085)'
        : 'rgba(126,120,104,0.032)';
    rg.addColorStop(0, col);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mulberry / bamboo bast fibers embedded in Xuan paper
  for (let i = 0; i < 950; i++) {
    const x = hash(i * 41.7 + 0.3) * W;
    const y = hash(i * 53.9 + 0.9) * H;
    const len = 8 + hash(i * 13.1) * 38;
    const ang = (hash(i * 29.3) - 0.5) * Math.PI;
    const bend = (hash(i * 11.7) - 0.5) * 8;
    const ex = x + Math.cos(ang) * len;
    const ey = y + Math.sin(ang) * len;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,252,245,0.22)' : 'rgba(92,98,92,0.048)';
    ctx.lineWidth = 0.5 + hash(i * 3.1) * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo((x + ex) / 2 + bend, (y + ey) / 2 - bend * 0.6, ex, ey);
    ctx.stroke();
  }

  // Ultra-faint silk scroll vertical grain lines
  ctx.strokeStyle = 'rgba(84,96,90,0.018)';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 6) {
    if (hash(x * 0.31) > 0.55) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
  }
  return c;
}

/** Draw a miniature Song cliffside pavilion (`山亭`) */
function drawCliffPavilion(ctx, x, y, s = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Stone plinth
  ctx.fillStyle = hexToRgba(INK.zhong, 0.55);
  ctx.fillRect(-16, 8, 32, 6);

  // Wooden pillars
  ctx.strokeStyle = hexToRgba(INK.jiao, 0.85);
  ctx.lineWidth = 2.0;
  for (const px of [-11, -3.5, 3.5, 11]) {
    ctx.beginPath();
    ctx.moveTo(px, -12);
    ctx.lineTo(px, 8);
    ctx.stroke();
  }
  // Railing
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-14, 1);
  ctx.lineTo(14, 1);
  ctx.stroke();

  // Upturned double flying eaves (`飞檐`)
  ctx.fillStyle = hexToRgba(INK.nong, 0.88);
  ctx.beginPath();
  ctx.moveTo(-25, -10);
  ctx.quadraticCurveTo(-12, -16, 0, -25);
  ctx.quadraticCurveTo(12, -16, 25, -10);
  ctx.quadraticCurveTo(14, -12, 0, -10);
  ctx.quadraticCurveTo(-14, -12, -25, -10);
  ctx.closePath();
  ctx.fill();

  // Top spire
  ctx.fillStyle = hexToRgba(INK.ochre, 0.72);
  ctx.beginPath();
  ctx.arc(0, -26, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw a gnarled Song pine tree (`古松`) in sumi ink + pine-needle fans */
function drawInkPine(ctx, x, y, s = 1.0, lean = 1, seed = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(lean * s, s);
  ctx.strokeStyle = hexToRgba(INK.jiao, 0.88);
  ctx.lineCap = 'round';

  // Curved gnarled trunk
  const trunk = [
    [0, 0],
    [-4, -16],
    [6, -34],
    [-2, -52],
    [8, -68],
  ];
  drawBrushStroke(ctx, trunk, 6.2, 2.4, hexToRgba(INK.jiao, 0.9), { seed });

  const fans = [
    { cx: 16, cy: -56, r: 16 },
    { cx: -12, cy: -44, r: 14 },
    { cx: 8, cy: -70, r: 18 },
    { cx: 24, cy: -38, r: 13 },
  ];
  // Reaching crooked branches
  ctx.strokeStyle = hexToRgba(INK.nong, 0.82);
  ctx.lineWidth = 1.8;
  for (const f of fans) {
    ctx.beginPath();
    ctx.moveTo(2, f.cy + 8);
    ctx.lineTo(f.cx, f.cy + 2);
    ctx.stroke();

    // Soft celadon-ink wash beneath needle fan
    const wg = ctx.createRadialGradient(f.cx, f.cy, 2, f.cx, f.cy, f.r * 1.1);
    wg.addColorStop(0, 'rgba(63,93,92,0.42)');
    wg.addColorStop(1, 'rgba(63,93,92,0)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.ellipse(f.cx, f.cy, f.r * 1.15, f.r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp radial calligraphic pine needle clusters (`松针`)
    ctx.strokeStyle = hexToRgba(INK.jiao, 0.86);
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 15; i++) {
      const a = Math.PI + (i / 14) * Math.PI;
      const len = f.r * (0.65 + hash(seed * 7 + i * 3.3) * 0.45);
      ctx.beginPath();
      ctx.moveTo(f.cx, f.cy + 2);
      ctx.lineTo(f.cx + Math.cos(a) * len * 1.15, f.cy + Math.sin(a) * len * 0.65);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Bake seamless `3840x1080` Shan-Shui scroll mountain layers:
 * - `farLayer`: misty diluted indigo-celadon distant Song peaks (`高远法`)
 * - `midLayer`: sculptural ranges with contour `勾勒`, directional `披麻皴`, `苔点`, waterfall, pavilion & pines
 * - `nearLayer`: bold 焦墨 foreground rocky outcrops & overhanging calligraphic pine boughs
 */
function bakeMountainLayer(kind) {
  const c = document.createElement('canvas');
  c.width = SCROLL_W;
  c.height = H;
  const ctx = c.getContext('2d');

  const baseY = kind === 'far' ? 540 : kind === 'mid' ? 600 : 655;
  const amp = kind === 'far' ? 310 : kind === 'mid' ? 245 : 155;
  const harmonics = kind === 'far'
    ? [[2, 0.36, 0.4], [3, 0.28, 1.9], [5, 0.20, 3.2], [9, 0.10, 0.7], [15, 0.06, 2.5]]
    : kind === 'mid'
      ? [[3, 0.34, 1.2], [5, 0.26, 2.8], [8, 0.20, 0.3], [13, 0.12, 4.1], [21, 0.08, 1.4]]
      : [[2, 0.28, 2.1], [4, 0.24, 0.9], [7, 0.18, 3.8], [12, 0.12, 1.1]];

  const seed = kind === 'far' ? 1.7 : kind === 'mid' ? 8.3 : 19.6;
  const step = 12;
  const ridgePts = [];
  for (let x = 0; x <= SCROLL_W; x += step) {
    const u = x / SCROLL_W;
    let hNorm = periodicRidge(u, seed, harmonics);
    if (kind === 'near') {
      // Carve wide calm river gaps in foreground outcrops so water shines!
      const bankMask = Math.max(
        smoothstep(0.18, 0.0, Math.abs(u - 0.08)),
        smoothstep(0.14, 0.0, Math.abs(u - 0.44)),
        smoothstep(0.16, 0.0, Math.abs(u - 0.80)),
        smoothstep(0.12, 0.0, Math.abs(u - 0.99)),
      );
      hNorm *= bankMask * 1.15;
    }
    const micro = (fbm1(u * 46 + seed, 3) - 0.5) * (kind === 'far' ? 10 : 18);
    ridgePts.push([x, baseY - hNorm * amp + micro]);
  }

  // Fill mountain silhouette with vertical ink-to-mist wash
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, baseY + 120);
  for (const [px, py] of ridgePts) ctx.lineTo(px, py);
  ctx.lineTo(SCROLL_W, baseY + 120);
  ctx.closePath();
  ctx.clip();

  const mg = ctx.createLinearGradient(0, baseY - amp, 0, baseY + 40);
  if (kind === 'far') {
    mg.addColorStop(0.0, 'rgba(69, 95, 110, 0.46)');
    mg.addColorStop(0.42, 'rgba(110, 136, 138, 0.24)');
    mg.addColorStop(0.78, 'rgba(196, 208, 204, 0.08)');
    mg.addColorStop(1.0, 'rgba(226, 232, 226, 0.0)');
  } else if (kind === 'mid') {
    mg.addColorStop(0.0, 'rgba(42, 60, 62, 0.86)');
    mg.addColorStop(0.26, 'rgba(72, 102, 98, 0.62)');
    mg.addColorStop(0.62, 'rgba(136, 148, 132, 0.26)');
    mg.addColorStop(1.0, 'rgba(224, 229, 221, 0.0)');
  } else {
    mg.addColorStop(0.0, 'rgba(24, 34, 36, 0.94)');
    mg.addColorStop(0.45, 'rgba(54, 68, 66, 0.72)');
    mg.addColorStop(0.85, 'rgba(118, 124, 112, 0.28)');
    mg.addColorStop(1.0, 'rgba(218, 224, 216, 0.0)');
  }
  ctx.fillStyle = mg;
  ctx.fillRect(0, baseY - amp - 40, SCROLL_W, amp + 180);

  // Subtle mineral ochre/celadon secondary glaze patches on mid/near slopes
  if (kind === 'mid') {
    for (let i = 0; i < 48; i++) {
      const idx = Math.floor(hash(i * 17.1 + 3) * (ridgePts.length - 1));
      const [px, py] = ridgePts[idx];
      if (baseY - py < 65) continue;
      const rad = 60 + hash(i * 9.3) * 110;
      const pg = ctx.createRadialGradient(px, py + rad * 0.45, 4, px, py + rad * 0.45, rad);
      const ochre = i % 3 === 0;
      pg.addColorStop(0, ochre ? 'rgba(140,103,70,0.16)' : 'rgba(77,112,110,0.22)');
      pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py + rad * 0.45, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Authentic directional `披麻皴` (hemp-fiber texture strokes) & `斧劈皴` rock facets
  const strokeCount = kind === 'far' ? 180 : kind === 'mid' ? 680 : 320;
  ctx.lineCap = 'round';
  for (let i = 0; i < strokeCount; i++) {
    const idx = Math.floor(hash(i * 31.7 + seed) * (ridgePts.length - 2));
    const [px, py] = ridgePts[idx];
    const slope = ridgePts[idx + 1][1] - py;
    const elev = baseY - py;
    if (elev < (kind === 'near' ? 20 : 42)) continue;

    // Strokes sweep down the shadowed flank
    const dir = slope >= 0 ? 1 : -0.6;
    const sy = py + hash(i * 13.3) * elev * 0.72;
    const len = kind === 'far'
      ? 24 + hash(i * 7.1) * 44
      : kind === 'mid'
        ? 30 + hash(i * 7.1) * 68
        : 20 + hash(i * 5.9) * 48;

    const ex = px + dir * len * (0.45 + hash(i * 19.9) * 0.42);
    const ey = sy + len * (0.65 + hash(i * 11.1) * 0.35);
    const cx = (px + ex) / 2 + (hash(i * 23.1) - 0.5) * 16;
    const cy = (sy + ey) / 2 - 4;

    const darkAlpha = kind === 'far' ? 0.08 : kind === 'mid' ? (0.14 + hash(i * 5.3) * 0.24) : (0.28 + hash(i * 4.1) * 0.36);
    ctx.strokeStyle = kind === 'far'
      ? `rgba(52,72,82,${darkAlpha.toFixed(3)})`
      : i % 5 === 0
        ? `rgba(72,96,94,${(darkAlpha * 0.85).toFixed(3)})`
        : `rgba(22,30,34,${darkAlpha.toFixed(3)})`;
    ctx.lineWidth = kind === 'far' ? 1.4 : kind === 'mid' ? (1.0 + hash(i * 2.9) * 2.8) : (1.8 + hash(i * 3.7) * 4.4);
    ctx.beginPath();
    ctx.moveTo(px, sy);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();
  }

  // Thin silver-white `飞瀑` (cliffside waterfalls) tucked inside mid-mountain valleys
  if (kind === 'mid') {
    for (const wx of [1090, 2720]) {
      const idx = Math.min(ridgePts.length - 1, Math.floor(wx / step));
      const topY = ridgePts[idx][1] + 55;
      const botY = baseY - 12;
      ctx.strokeStyle = 'rgba(242,244,238,0.68)';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(wx, topY);
      ctx.bezierCurveTo(wx - 8, (topY + botY) * 0.4, wx + 10, (topY + botY) * 0.72, wx + 3, botY);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(130,152,150,0.42)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  ctx.restore();

  // Variable-width hand-brushed contour outline (`勾勒`) along ridge crests
  if (kind !== 'far') {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < ridgePts.length - 1; i++) {
      const a = ridgePts[i];
      const b = ridgePts[i + 1];
      if (kind === 'near' && baseY - a[1] < 8 && baseY - b[1] < 8) continue;
      const w = (kind === 'mid' ? 2.2 : 3.2) * (0.55 + hash(i * 11.9 + seed) * 0.9);
      ctx.strokeStyle = kind === 'mid'
        ? `rgba(24,33,36,${(0.45 + hash(i * 7.3) * 0.35).toFixed(2)})`
        : `rgba(18,25,28,${(0.72 + hash(i * 6.1) * 0.25).toFixed(2)})`;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
    ctx.restore();

    // Wet calligraphic `米点皴 / 苔点` (ink moss dots) clustered on mountain crests
    const dotCount = kind === 'mid' ? 280 : 180;
    for (let i = 0; i < dotCount; i++) {
      const idx = Math.floor(hash(i * 43.1 + seed) * (ridgePts.length - 1));
      const [px, py] = ridgePts[idx];
      if (baseY - py < (kind === 'near' ? 22 : 48)) continue;
      const dx = (hash(i * 13.7) - 0.5) * 18;
      const dy = hash(i * 19.3) * 16 - 4;
      const rx = 2.0 + hash(i * 3.1) * (kind === 'mid' ? 4.2 : 5.6);
      const ry = 1.4 + hash(i * 5.7) * 2.8;
      ctx.fillStyle = `rgba(20,28,30,${(0.42 + hash(i * 9.7) * 0.42).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(px + dx, py + dy, rx, ry, (hash(i * 2.1) - 0.5) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Soft valley mist erasing mountain foot into pale Xuan paper (`山腰留白`)
  const footMist = ctx.createLinearGradient(0, baseY - 38, 0, baseY + 120);
  footMist.addColorStop(0.0, 'rgba(226,231,223,0)');
  footMist.addColorStop(0.58, kind === 'far' ? 'rgba(228,232,226,0.72)' : 'rgba(226,231,223,0.48)');
  footMist.addColorStop(1.0, 'rgba(226,231,223,0)');
  ctx.fillStyle = footMist;
  ctx.fillRect(0, baseY - 38, SCROLL_W, 158);

  // Add cliffside pavilions & gnarled Song pines on mid/near ledges
  if (kind === 'mid') {
    for (const px of [520, 1980, 3260]) {
      const idx = Math.floor(px / step);
      drawCliffPavilion(ctx, px, ridgePts[idx][1] - 4, 0.92);
      drawInkPine(ctx, px - 42, ridgePts[Math.max(0, idx - 3)][1] + 6, 0.72, 1, px);
    }
    for (const tx of [240, 820, 1460, 2320, 2940, 3560]) {
      const idx = Math.floor(tx / step);
      if (baseY - ridgePts[idx][1] > 45) {
        drawInkPine(ctx, tx, ridgePts[idx][1] + 10, 0.58 + hash(tx) * 0.28, tx % 2 === 0 ? 1 : -1, tx);
      }
    }
  } else if (kind === 'near') {
    for (const tx of [280, 1680, 3060]) {
      const idx = Math.floor(tx / step);
      if (baseY - ridgePts[idx][1] > 32) {
        drawInkPine(ctx, tx, ridgePts[idx][1] + 6, 1.08, tx > 2000 ? -1 : 1, tx + 7);
      }
    }
  }

  return c;
}

export function createShanShuiAssets() {
  return {
    paperCool: bakePaperBase(false),
    paperWarm: bakePaperBase(true),
    farLayer: bakeMountainLayer('far'),
    midLayer: bakeMountainLayer('mid'),
    nearLayer: bakeMountainLayer('near'),
  };
}

/** Blit a seamless `3840px` mountain scroll canvas at horizontal offset `scrollX` */
export function drawTiledLayer(ctx, img, scrollX, alpha = 1.0, offsetY = 0) {
  const x = ((scrollX % SCROLL_W) + SCROLL_W) % SCROLL_W;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, -x, offsetY);
  if (W + x > SCROLL_W) {
    ctx.drawImage(img, SCROLL_W - x, offsetY);
  }
  ctx.restore();
}

/** Delicate drifting ink-mist cloud band (`烟岚云带`) */
export function drawMistBand(ctx, y, t, speed, alpha = 0.42, height = 120) {
  ctx.save();
  for (let k = 0; k < 3; k++) {
    const ox = (((t * speed + k * 780) % (W + 900)) - 450);
    const wy = y + Math.sin(t * 0.14 + k * 2.1) * 14;
    ctx.save();
    ctx.translate(ox, wy);
    ctx.scale(2.3, height / 340);
    const g = ctx.createRadialGradient(0, 0, 12, 0, 0, 340);
    g.addColorStop(0.0, `rgba(244,245,239,${alpha.toFixed(3)})`);
    g.addColorStop(0.55, `rgba(229,233,225,${(alpha * 0.55).toFixed(3)})`);
    g.addColorStop(1.0, 'rgba(229,233,225,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 340, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Authentic Chinese **`烘云托月`** moon on pale Xuan paper:
 * Surrounding cold-indigo ink clouds frame the blank warm-ivory paper void of the moon,
 * gently carved by a subtle 3/10 waning cloud-shadow (`留得三分未满月`).
 */
export function drawPaintedMoon(ctx, cx, cy, r, brightness = 1.0, opts = {}) {
  const {
    phase = 0.70,      // 0.5..1.0 illuminated fraction (0.70 = 三分未满, ~0.97 = 几近盈满)
    warmth = 0.0,      // 0..1 warm amber/ivory undertone bleeding into cold ink
    haloScale = 1.0,   // outer/inner halo reach multiplier
    rimGlow = 0.0,     // 0..1 lingering warm golden-ivory highlight along dark right limb
    tilt = -0.22,      // lunar axis tilt in radians
  } = opts;
  const wAmt = clamp(warmth);
  const k = clamp(2 * phase - 1, 0.01, 1.0);

  ctx.save();
  // Surrounding pale-indigo sky wash ("烘云托月"!)
  const cloud = ctx.createRadialGradient(cx, cy, r * 0.92, cx, cy, r * 3.8 * haloScale);
  cloud.addColorStop(0.0, `rgba(54, 74, 86, ${(0.34 * brightness).toFixed(3)})`);
  cloud.addColorStop(0.32, `rgba(82, 106, 114, ${(0.18 * brightness).toFixed(3)})`);
  cloud.addColorStop(0.70, `rgba(140, 160, 162, ${(0.06 * brightness).toFixed(3)})`);
  cloud.addColorStop(1.0, 'rgba(140,160,162,0)');
  ctx.fillStyle = cloud;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 3.8 * haloScale, 0, Math.PI * 2);
  ctx.fill();

  // Warm pale-gold inner aura thawing the cold ink as warmth rises
  if (wAmt > 0.01) {
    const warmAura = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r * 2.4 * haloScale);
    warmAura.addColorStop(0.0, `rgba(246, 224, 178, ${(0.32 * wAmt * brightness).toFixed(3)})`);
    warmAura.addColorStop(0.45, `rgba(218, 174, 108, ${(0.10 * wAmt * brightness).toFixed(3)})`);
    warmAura.addColorStop(1.0, 'rgba(218, 174, 108, 0)');
    ctx.fillStyle = warmAura;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 2.4 * haloScale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tilt lunar axis gently and clip strictly to the full lunar disc
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();

  // Dark-side earthshine base receding into the surrounding sky wash
  const er = Math.round(lerp(110, 128, wAmt));
  const eg = Math.round(lerp(128, 134, wAmt));
  const eb = Math.round(lerp(134, 128, wAmt));
  ctx.fillStyle = `rgba(${er}, ${eg}, ${eb}, ${((0.48 - 0.08 * wAmt) * brightness).toFixed(3)})`;
  ctx.fillRect(-r - 2, -r - 2, r * 2 + 4, r * 2 + 4);

  // Astronomically accurate convex gibbous moon (left semicircle + convex right semi-ellipse)
  ctx.globalAlpha = brightness;
  const mg = ctx.createRadialGradient(-r * 0.28, -r * 0.16, r * 0.08, -r * 0.08, 0, r * 1.05);
  mg.addColorStop(0.0, `rgb(${Math.round(lerp(255, 255, wAmt))}, ${Math.round(lerp(253, 253, wAmt))}, ${Math.round(lerp(247, 245, wAmt))})`);
  mg.addColorStop(0.68, `rgb(${Math.round(lerp(245, 249, wAmt))}, ${Math.round(lerp(243, 238, wAmt))}, ${Math.round(lerp(234, 212, wAmt))})`);
  mg.addColorStop(1.0, `rgb(${Math.round(lerp(228, 234, wAmt))}, ${Math.round(lerp(232, 213, wAmt))}, ${Math.round(lerp(223, 174, wAmt))})`);
  ctx.fillStyle = mg;
  ctx.shadowColor = `rgba(${Math.round(lerp(248, 248, wAmt))}, ${Math.round(lerp(247, 226, wAmt))}, ${Math.round(lerp(238, 178, wAmt))}, ${(lerp(0.65, 0.78, wAmt)).toFixed(3)})`;
  ctx.shadowBlur = Math.max(4, r * (0.08 + 0.06 * wAmt));
  ctx.beginPath();
  ctx.arc(0, 0, r, Math.PI * 0.5, Math.PI * 1.5, false);
  ctx.ellipse(0, 0, Math.max(0.5, r * k), r, 0, -Math.PI * 0.5, Math.PI * 0.5, false);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.restore();

  // Lingering unextinguished warm rim along the shadowed right limb
  if (rimGlow > 0.01) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.strokeStyle = `rgba(232, 186, 114, ${(0.62 * clamp(rimGlow) * brightness).toFixed(3)})`;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(236, 194, 124, 0.65)';
    ctx.shadowBlur = 7;
    ctx.beginPath();
    ctx.arc(0, 0, r - 1.0, -Math.PI * 0.44, Math.PI * 0.44, false);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  // Whisper-soft earthshine rim
  ctx.strokeStyle = `rgba(68, 86, 92, ${(0.16 * brightness).toFixed(3)})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** Pale Xuan-paper river with gentle ink-wash ripples & moon shimmer */
export function drawPaintedWater(ctx, horizonY, t, opts = {}) {
  const { moonX = null, moonAlpha = 0.75, rippleAmp = 1.0 } = opts;
  const wg = ctx.createLinearGradient(0, horizonY, 0, H);
  wg.addColorStop(0.0, 'rgba(164, 182, 178, 0.34)');
  wg.addColorStop(0.28, 'rgba(196, 208, 202, 0.22)');
  wg.addColorStop(0.68, 'rgba(218, 224, 217, 0.12)');
  wg.addColorStop(1.0, 'rgba(162, 178, 172, 0.26)');
  ctx.fillStyle = wg;
  ctx.fillRect(0, horizonY, W, H - horizonY);

  // Soft shoreline ink hairline separating water from mountains
  ctx.strokeStyle = 'rgba(62, 82, 84, 0.26)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 1);
  ctx.lineTo(W, horizonY + 1);
  ctx.stroke();

  ctx.save();
  // Shimmering moon reflection column in pale warm-ivory strokes
  if (moonX !== null && moonAlpha > 0.02) {
    for (let i = 0; i < 34; i++) {
      const u = i / 33;
      const y = horizonY + 12 + Math.pow(u, 1.38) * (H - horizonY - 46);
      const wave = Math.sin(t * 1.1 + i * 0.85) * (8 + u * 26);
      const hw = (22 + u * 88) * (0.55 + 0.45 * Math.sin(t * 0.75 + i * 1.7));
      ctx.strokeStyle = `rgba(255, 252, 242, ${((0.52 - u * 0.34) * moonAlpha).toFixed(3)})`;
      ctx.lineWidth = 1.8 + u * 2.8;
      ctx.beginPath();
      ctx.moveTo(moonX + wave - hw, y);
      ctx.lineTo(moonX + wave + hw, y);
      ctx.stroke();
    }
  }

  // Delicate pale-indigo ink ripple lines drifting gently across water
  for (let i = 0; i < 28; i++) {
    const u = i / 27;
    const y = horizonY + 18 + Math.pow(u, 1.32) * (H - horizonY - 28);
    const x = ((hash(i * 19.7) * W) + t * (9 + u * 18) * (i % 2 === 0 ? 1 : -1) + W * 4) % W;
    const len = 62 + u * 190;
    const g = ctx.createLinearGradient(x - len / 2, y, x + len / 2, y);
    const a = (0.14 + (1 - u) * 0.12) * rippleAmp;
    g.addColorStop(0, 'rgba(64,84,88,0)');
    g.addColorStop(0.5, `rgba(56,76,82,${a.toFixed(3)})`);
    g.addColorStop(1, 'rgba(64,84,88,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 0.9 + u * 1.3;
    ctx.beginPath();
    ctx.moveTo(x - len / 2, y);
    ctx.lineTo(x + len / 2, y);
    ctx.stroke();
  }
  ctx.restore();
}

/** Calligraphic 焦墨 `乌篷孤舟` gliding peacefully across pale river */
export function drawPaintedBoat(ctx, bx, by, scale, t, dir = 1) {
  const bob = Math.sin(t * 1.1) * 3.0 * scale;
  const tilt = Math.sin(t * 0.8) * 0.018 * dir;
  const oarAng = Math.sin(t * 1.4) * 0.28;

  ctx.save();
  ctx.translate(bx, by + bob);
  ctx.scale(dir * scale, scale);
  ctx.rotate(tilt);

  // Subtle inverted water shadow beneath hull
  ctx.fillStyle = 'rgba(42,58,64,0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 22, 86, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trailing concentric ink wake ripples behind stern
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.34 + i * 0.25) % 1;
    const wx = -92 - p * 175;
    const wy = 14 + Math.sin(t * 1.8 + i) * 2.5;
    ctx.strokeStyle = `rgba(52,70,76,${((1 - p) * 0.34).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(wx, wy, 28 + p * 74, 3 + p * 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Sculling oar sweeping gently at stern
  ctx.save();
  ctx.translate(-56, -4);
  ctx.rotate(0.55 + oarAng);
  ctx.strokeStyle = INK.jiao;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-78, 19);
  ctx.stroke();
  ctx.restore();

  // Expressive hull silhouette (`焦墨船身`)
  ctx.fillStyle = INK.jiao;
  ctx.beginPath();
  ctx.moveTo(-98, -14);
  ctx.quadraticCurveTo(-50, 12, 16, 12);
  ctx.quadraticCurveTo(68, 10, 102, -18);
  ctx.quadraticCurveTo(64, -2, 14, -2);
  ctx.quadraticCurveTo(-52, -2, -98, -14);
  ctx.closePath();
  ctx.fill();

  // Woven arched black awning (`乌篷`)
  ctx.fillStyle = INK.nong;
  ctx.beginPath();
  ctx.moveTo(-36, -2);
  ctx.quadraticCurveTo(-18, -42, 18, -42);
  ctx.quadraticCurveTo(42, -38, 46, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(224,230,222,0.28)';
  ctx.lineWidth = 1.2;
  for (const ax of [-18, -2, 14, 28]) {
    ctx.beginPath();
    ctx.moveTo(ax, -2);
    ctx.quadraticCurveTo(ax + 4, -28, ax + 2, -40);
    ctx.stroke();
  }

  // Cloaked fisherman (`蓑笠翁`)
  ctx.fillStyle = INK.jiao;
  ctx.beginPath();
  ctx.arc(-50, -25, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-64, -29);
  ctx.lineTo(-50, -37);
  ctx.lineTo(-36, -29);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-58, -18);
  ctx.lineTo(-42, -18);
  ctx.lineTo(-39, 0);
  ctx.lineTo(-61, 0);
  ctx.closePath();
  ctx.fill();

  // Bow lantern pole & warm ochre glow
  ctx.strokeStyle = INK.jiao;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(82, -12);
  ctx.lineTo(90, -28);
  ctx.stroke();
  const lg = ctx.createRadialGradient(90, -22, 1, 90, -22, 34);
  lg.addColorStop(0.0, 'rgba(232,162,74,0.88)');
  lg.addColorStop(0.38, 'rgba(216,150,67,0.26)');
  lg.addColorStop(1.0, 'rgba(216,150,67,0)');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(90, -22, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFE4AC';
  ctx.beginPath();
  ctx.arc(90, -22, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Authentic calligraphic ink bamboo (`写意墨竹`) with swaying `"个"`/`"介"` leaves */
export function drawPaintedBamboo(ctx, x, baseY, height, lean, t, opts = {}) {
  const { wind = 1.0, alpha = 0.88, thickness = 11, seed = 1.0 } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  const segs = 6;
  const segH = height / segs;
  let cx = x;
  let cy = baseY;
  const swayBase = Math.sin(t * 0.95 + seed) * 0.032 * wind;

  for (let i = 0; i < segs; i++) {
    const u = i / segs;
    const ang = lean + swayBase * (1 + u * 2.2) + Math.sin(t * 1.9 + seed + i * 0.6) * 0.012 * wind * u;
    const nx = cx + Math.sin(ang) * segH;
    const ny = cy - Math.cos(ang) * segH;
    const w = thickness * lerp(1.0, 0.36, u);

    // Tapered bamboo internode
    ctx.strokeStyle = INK.nong;
    ctx.lineWidth = w;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 2);
    ctx.lineTo(nx, ny + 2);
    ctx.stroke();

    // Classic horizontal bamboo node (`竹节`)
    ctx.strokeStyle = INK.jiao;
    ctx.lineWidth = Math.max(1.8, w * 0.28);
    ctx.beginPath();
    ctx.moveTo(nx - w * 0.72, ny);
    ctx.lineTo(nx + w * 0.72, ny);
    ctx.stroke();

    // Slender side twigs & `"个"/"介"` calligraphic bamboo leaves
    if (i >= 1) {
      const side = (i + Math.floor(seed)) % 2 === 0 ? 1 : -1;
      const leafAng = ang + side * (0.65 + 0.25 * hash(i * 7 + seed)) + Math.sin(t * 2.3 + i + seed) * 0.08 * wind;
      const twigLen = lerp(42, 74, u);
      const tx = nx + Math.sin(leafAng) * twigLen;
      const ty = ny - Math.cos(leafAng) * twigLen;

      ctx.strokeStyle = hexToRgba(INK.zhong, 0.85);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(nx, ny);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      // Cluster of 4–5 pointed brush leaves (`撇叶`)
      for (let k = -2; k <= 2; k++) {
        const la = leafAng + side * (0.28 + k * 0.32) + Math.sin(t * 2.8 + i * 1.4 + k) * 0.09 * wind;
        const llen = 54 + hash(i * 11 + k * 5 + seed) * 48;
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(la);
        ctx.fillStyle = Math.abs(k) === 0 ? hexToRgba(INK.jiao, 0.90) : hexToRgba(INK.celadonDark, Math.abs(k) === 2 ? 0.62 : 0.80);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(llen * 0.28, -llen * 0.11, llen, 0);
        ctx.quadraticCurveTo(llen * 0.28, llen * 0.10, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    cx = nx;
    cy = ny;
  }
  ctx.restore();
}

/** Expressive 3-stroke ink wild goose / `惊鸿` crane */
export function drawPaintedGoose(ctx, x, y, scale, t, phase = 0, crimsonTip = false) {
  const flap = Math.sin(t * 2.9 + phase);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK.jiao;
  ctx.lineWidth = 2.6;
  // Left & right sweeping wings
  ctx.beginPath();
  ctx.moveTo(-26, -6 - flap * 9);
  ctx.quadraticCurveTo(-11, -14 - flap * 4, 0, 0);
  ctx.quadraticCurveTo(11, -14 - flap * 4, 26, -6 - flap * 9);
  ctx.stroke();

  // Body & slender outstretched neck
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-8, 1);
  ctx.quadraticCurveTo(2, 0, 12, -2);
  ctx.stroke();

  if (crimsonTip) {
    ctx.fillStyle = INK.seal;
    ctx.beginPath();
    ctx.arc(12.5, -2.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Song Ru-ware pale celadon teacup (`青瓷茶盏`) with curling ink-wash tea smoke (`茶烟绕指柔`) */
export function drawCeladonTeacup(ctx, x, y, t, scale = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft ink-wash shadow on windowsill
  ctx.fillStyle = 'rgba(42,38,32,0.16)';
  ctx.beginPath();
  ctx.ellipse(4, 34, 48, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cup body (`青瓷`)
  const cg = ctx.createLinearGradient(-34, -10, 34, 30);
  cg.addColorStop(0.0, '#BFD0CB');
  cg.addColorStop(0.45, '#8DA6A0');
  cg.addColorStop(1.0, '#5D7772');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.moveTo(-36, -6);
  ctx.quadraticCurveTo(-30, 30, -14, 32);
  ctx.lineTo(14, 32);
  ctx.quadraticCurveTo(30, 30, 36, -6);
  ctx.closePath();
  ctx.fill();

  // Cup rim contour
  ctx.strokeStyle = hexToRgba(INK.zhong, 0.72);
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Warm tea liquor visible inside oval rim
  ctx.fillStyle = 'rgba(138, 102, 54, 0.78)';
  ctx.beginPath();
  ctx.ellipse(0, -6, 35, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,238,232,0.75)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Curling layered ink-mist tea smoke (`茶烟绕指柔`)
  ctx.lineCap = 'round';
  for (let s = 0; s < 3; s++) {
    ctx.strokeStyle = `rgba(92, 102, 100, ${(0.11 + s * 0.04).toFixed(3)})`;
    ctx.lineWidth = 18 - s * 5;
    ctx.beginPath();
    for (let k = 0; k <= 28; k++) {
      const u = k / 28;
      const sy = -18 - u * 270;
      const sx = (s - 1) * 16 + Math.sin(u * 4.5 - t * 0.85 + s * 2.1) * (10 + u * 34);
      if (k === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Authentic jagged hand-carved cinnabar stone seal (`朱砂印章`) */
export function drawCarvedSeal(ctx, x, y, text, alpha = 0.9, size = 48) {
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(x, y);

  const half = size / 2;
  // Slightly irregular hand-carved square border
  ctx.fillStyle = INK.seal;
  ctx.beginPath();
  ctx.moveTo(-half + 2, -half);
  ctx.lineTo(half - 1, -half + 1.5);
  ctx.lineTo(half, half - 2);
  ctx.lineTo(-half + 1, half - 0.5);
  ctx.closePath();
  ctx.fill();

  // Inner carved paper-tooth line & weathered speckles
  ctx.strokeStyle = 'rgba(248, 240, 232, 0.72)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-half + 3.5, -half + 3.5, size - 7, size - 7);

  ctx.fillStyle = 'rgba(235, 236, 228, 0.35)';
  for (let i = 0; i < 12; i++) {
    ctx.fillRect(
      (hash(i * 7.3) - 0.5) * (size - 8),
      (hash(i * 13.7) - 0.5) * (size - 8),
      1.6,
      1.6
    );
  }

  // Vertical 2-char seal calligraphy
  ctx.fillStyle = '#F7EFE6';
  ctx.font = `400 ${Math.round(size * 0.42)}px ${FONT_KAI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = [...text];
  if (chars.length === 2) {
    ctx.fillText(chars[0], 0, -size * 0.21);
    ctx.fillText(chars[1], 0, size * 0.21);
  } else {
    ctx.fillText(text, 0, 1);
  }
  ctx.restore();
}

/**
 * Right-to-left vertical brush calligraphy (`竖排题诗`) with sequential wet-ink soak reveal.
 * `columns`: array of strings, rendered right-to-left starting at `x`.
 */
export function drawVerticalPoetry(ctx, columns, age, opts = {}) {
  const {
    x = 1480,
    y = 175,
    fontSize = 78,
    fontFamily = FONT_BRUSH,
    colGap = 104,
    charStep = null,
    charInterval = 0.22,
    inkColor = INK.jiao,
    seal = null,
    sealSize = 46,
    alpha = 1.0,
    subNote = null,
  } = opts;

  const stepY = charStep || Math.round(fontSize * 1.12);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let globalCharIdx = 0;
  let lastColX = x;
  let lastColEndY = y;

  for (let c = 0; c < columns.length; c++) {
    const colText = columns[c];
    const chars = [...colText];
    const cx = x - c * colGap;
    lastColX = cx;

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (ch === ' ') {
        globalCharIdx += 0.4;
        continue;
      }
      const cy = y + i * stepY;
      lastColEndY = cy;
      const appear = clamp((age - globalCharIdx * charInterval) / 0.58);
      if (appear <= 0.005) {
        globalCharIdx++;
        continue;
      }
      const e = easeOutCubic(appear);
      const scale = lerp(1.12, 1.0, e);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      // Wet-ink bloom halo settling softly as stroke lands
      if (appear < 0.92) {
        const bloomR = fontSize * 0.62 * lerp(0.5, 1.1, e);
        const bg = ctx.createRadialGradient(0, 0, 2, 0, 0, bloomR);
        bg.addColorStop(0, `rgba(24, 34, 38, ${((1 - e) * 0.22 * alpha).toFixed(3)})`);
        bg.addColorStop(1, 'rgba(24,34,38,0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, 0, bloomR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft warm Xuan-paper backing halo for crisp readability over ink mountains
      ctx.globalAlpha = e * alpha;
      ctx.font = `400 ${fontSize}px ${fontFamily}`;
      ctx.strokeStyle = 'rgba(235, 237, 230, 0.72)';
      ctx.lineWidth = Math.max(4, fontSize * 0.09);
      ctx.lineJoin = 'round';
      ctx.strokeText(ch, 0, 0);

      // Rich sumi ink body
      ctx.fillStyle = inkColor;
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      globalCharIdx++;
    }
  }

  // Optional inscription subtitle / date colophon in smaller brush Kaiti
  if (subNote) {
    const subAppear = easeOutCubic(clamp((age - globalCharIdx * charInterval * 0.7) / 0.7));
    if (subAppear > 0.01) {
      ctx.save();
      ctx.globalAlpha = subAppear * alpha * 0.76;
      ctx.font = `400 28px ${FONT_KAI}`;
      ctx.fillStyle = INK.zhong;
      const sx = x - columns.length * colGap + 18;
      [...subNote].forEach((ch, idx) => {
        ctx.fillText(ch, sx, y + 40 + idx * 34);
      });
      ctx.restore();
    }
  }

  // Optional carved vermilion seal stamping softly at foot of last column
  if (seal) {
    const sealAppear = easeOutCubic(clamp((age - (globalCharIdx * charInterval * 0.85)) / 0.55));
    if (sealAppear > 0.01) {
      drawCarvedSeal(ctx, lastColX, Math.min(H - 68, lastColEndY + stepY * 0.96), seal, sealAppear * alpha * 0.92, sealSize);
    }
  }
  ctx.restore();
}

/**
 * Graceful horizontal brush calligraphy (`横排题词`) in clean Xuan-paper negative space.
 */
export function drawHorizontalPoetry(ctx, text, cx, cy, age, opts = {}) {
  const {
    fontSize = 62,
    fontFamily = FONT_KAI,
    tracking = 12,
    inkColor = INK.jiao,
    charInterval = 0.09,
    alpha = 1.0,
    withRule = true,
    accentDot = true,
  } = opts;

  ctx.save();
  ctx.font = `400 ${fontSize}px ${fontFamily}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${tracking}px`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width + (ch === ' ' ? 0 : tracking * 0.45));
  const totalW = widths.reduce((a, b) => a + b, 0) - tracking * 0.45;
  let curX = cx - totalW / 2;

  // Soft pale Xuan-paper cushion behind ink calligraphy for effortless contrast
  const cushion = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(260, totalW * 0.72));
  cushion.addColorStop(0.0, `rgba(235, 237, 230, ${(0.58 * alpha).toFixed(3)})`);
  cushion.addColorStop(1.0, 'rgba(235,237,230,0)');
  ctx.fillStyle = cushion;
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(260, totalW * 0.78), fontSize * 1.15, 0, 0, Math.PI * 2);
  ctx.fill();

  chars.forEach((ch, idx) => {
    const appear = easeOutCubic(clamp((age - idx * charInterval) / 0.48));
    if (appear > 0.005) {
      const charX = curX;
      ctx.save();
      ctx.translate(charX + widths[idx] * 0.4, cy + (1 - appear) * 8);
      ctx.scale(lerp(1.08, 1.0, appear), lerp(1.08, 1.0, appear));
      ctx.globalAlpha = appear * alpha;
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(238, 240, 233, 0.78)';
      ctx.lineWidth = Math.max(4, fontSize * 0.1);
      ctx.lineJoin = 'round';
      ctx.strokeText(ch, 0, 0);
      ctx.fillStyle = inkColor;
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    }
    curX += widths[idx];
  });

  if (withRule) {
    const rp = easeOutCubic(clamp(age / 0.85));
    const rw = Math.min(360, totalW * 0.42) * rp;
    ctx.globalAlpha = rp * alpha * 0.6;
    ctx.strokeStyle = INK.zhong;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - rw, cy + fontSize * 0.72);
    ctx.lineTo(cx + rw, cy + fontSize * 0.72);
    ctx.stroke();
  }

  if (accentDot) {
    const dp = easeOutCubic(clamp((age - 0.3) / 0.5));
    ctx.globalAlpha = dp * alpha * 0.9;
    ctx.fillStyle = INK.seal;
    ctx.beginPath();
    ctx.arc(cx + totalW / 2 + 24, cy + 2, 5.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Accumulative right-to-left vertical 《卜算子》 stanza renderer (`四句成阙，逐列落墨`).
 * `stanza`: `{ cols: [{ text, startTime }, ...], endTime, seal }`
 */
export function drawVerticalStanza(ctx, stanza, t, opts = {}) {
  if (!stanza || !stanza.cols || !stanza.cols.length) return;
  const { cols, endTime, seal } = stanza;
  if (t < cols[0].startTime || t > endTime) return;

  const {
    x = 1650,
    y = 180,
    fontSize = 64,
    fontFamily = FONT_KAI,
    colGap = 94,
    charStep = null,
    charInterval = 0.16,
    sealSize = 46,
    alpha = 1.0,
  } = opts;

  const stepY = charStep || Math.round(fontSize * 1.16);
  const stanzaFadeOut = clamp((endTime - t) / 0.85);

  // Determine the currently active (most recently started) column
  let activeColIdx = -1;
  for (let c = 0; c < cols.length; c++) {
    if (t >= cols[c].startTime) activeColIdx = c;
  }
  if (activeColIdx < 0) return;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let lastColX = x;
  let lastColEndY = y;

  for (let c = 0; c < cols.length; c++) {
    const col = cols[c];
    if (t < col.startTime) continue;

    const isActive = c === activeColIdx;
    const colAge = t - col.startTime;
    const colAlpha = stanzaFadeOut * alpha * (isActive ? 1.0 : 0.86);
    const inkColor = isActive ? '#11171A' : '#1F292E';
    const chars = [...col.text.replace(/\s+/g, '')];
    const cx = x - c * colGap;
    lastColX = cx;

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const cy = y + i * stepY;
      lastColEndY = cy;
      const appear = clamp((colAge - i * charInterval) / 0.50);
      if (appear <= 0.005) continue;
      const e = easeOutCubic(appear);
      const scale = lerp(1.10, 1.0, e);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      // Wet-ink bloom halo settling softly as stroke lands
      if (appear < 0.90) {
        const bloomR = fontSize * 0.60 * lerp(0.5, 1.08, e);
        const bg = ctx.createRadialGradient(0, 0, 2, 0, 0, bloomR);
        bg.addColorStop(0, `rgba(20, 28, 32, ${((1 - e) * 0.22 * colAlpha).toFixed(3)})`);
        bg.addColorStop(1, 'rgba(20,28,32,0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, 0, bloomR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft pale Xuan-paper halo for effortless readability over ink washes
      ctx.globalAlpha = e * colAlpha;
      ctx.font = `400 ${fontSize}px ${fontFamily}`;
      ctx.strokeStyle = 'rgba(235, 237, 230, 0.72)';
      ctx.lineWidth = Math.max(4, fontSize * 0.09);
      ctx.lineJoin = 'round';
      ctx.strokeText(ch, 0, 0);

      // Sumi ink body
      ctx.fillStyle = inkColor;
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    }
  }

  // Stamp vermilion seal beneath final column once it finishes writing
  if (seal && t >= cols[cols.length - 1].startTime) {
    const lastCol = cols[cols.length - 1];
    const lastLen = [...lastCol.text.replace(/\s+/g, '')].length;
    const sealDelay = Math.max(0.45, lastLen * charInterval * 0.85);
    const sealAppear = easeOutCubic(clamp((t - lastCol.startTime - sealDelay) / 0.55));
    if (sealAppear > 0.01) {
      const sealY = Math.min(H - 68, y + lastLen * stepY + Math.round(sealSize * 0.28));
      drawCarvedSeal(ctx, lastColX, sealY, seal, sealAppear * stanzaFadeOut * alpha * 0.92, sealSize);
    }
  }
  ctx.restore();
}
