/**
 * Shared 6-DOF Camera, Kinetic Typography, Procedural Motion Widgets &
 * 7-Mode Transition Compositor for `05.过拟合` (OVERFITTING).
 *
 * Rules:
 * - 100% pure deterministic functions of (t, sb, lyric, audio).
 * - Zero `ctx.filter` blurs (uses layered additive strokes + WebGPU HDR Bloom).
 * - Top-right watermark safe zone: x > 1440 && y < 105 kept clear.
 * - Every ctx.save/transform/clip/rotate/letterSpacing tightly balanced.
 */

export const W = 1920;
export const H = 1080;
export const BEAT_SEC = 60 / 118; // 0.508474576s

export const MONO = '"Cascadia Mono", "Consolas", "SFMono-Regular", "Microsoft YaHei", monospace';
export const FONT_CN = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", "Source Han Sans SC", sans-serif';
export const FONT_EN = '"Segoe UI", "Montserrat", "Inter", system-ui, sans-serif';
export const FONT_SERIF = '"Songti SC", "STSong", "Noto Serif SC", "Source Han Serif SC", "SimSun", serif';

// Dark Neon Cyberpunk Palette
export const C_BG = '#03060E';
export const C_BG_VOID = '#020309';
export const C_CYAN = '#22D3EE';
export const C_SKY = '#38BDF8';
export const C_ICE = '#67E8F9';
export const C_MAG = '#FF2E93';
export const C_VIO = '#E879F9';
export const C_ROSE = '#F43F5E';
export const C_WHITE = '#F8FAFC';
export const C_DIM = '#475569';
export const C_MUTED = '#64748B';

// Archival Light-Mode Blueprint Palette
export const C_PAPER = '#EFECE4';
export const C_PAPER_DARK = '#E4DFD3';
export const C_INK = '#111318';
export const C_INK_DIM = '#52525B';
export const C_PAPER_ACCENT = '#E11D48';
export const C_PAPER_CYAN = '#0E7490';

// ---------------------------------------------------------------------------
// Math & Precision Easings
// ---------------------------------------------------------------------------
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
export function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
export function easeOutCubic(x) {
  const u = clamp(x);
  return 1 - Math.pow(1 - u, 3);
}
export function easeOutExpo(x) {
  const u = clamp(x);
  return u >= 1 ? 1 : 1 - Math.pow(2, -10 * u);
}
export function easeInOutExpo(x) {
  const u = clamp(x);
  if (u === 0) return 0;
  if (u === 1) return 1;
  return u < 0.5 ? Math.pow(2, 20 * u - 10) / 2 : (2 - Math.pow(2, -20 * u + 10)) / 2;
}
export function easeOutBack(x) {
  const u = clamp(x);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
}
export function springPop(x, freq = 10, decay = 6.5) {
  const u = clamp(x);
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  return 1 - Math.exp(-decay * u) * Math.cos(freq * u);
}
export function beatPhase(t) {
  const f = t / BEAT_SEC;
  return f - Math.floor(f);
}
export function beatPulse(t, sharpness = 3.2) {
  const p = beatPhase(t);
  return Math.pow(Math.max(0, 1 - p), sharpness);
}
export function beatIndex(t) {
  return Math.floor(Math.max(0, t) / BEAT_SEC);
}

const _rgbCache = new Map();
export function hexRgb(hex) {
  let c = _rgbCache.get(hex);
  if (!c) {
    const clean = hex.replace('#', '');
    const n = Number.parseInt(clean, 16);
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    _rgbCache.set(hex, c);
  }
  return c;
}
export function rgba(hex, a = 1) {
  const [r, g, b] = hexRgb(hex);
  return `rgba(${r},${g},${b},${clamp(a).toFixed(3)})`;
}
export function lerpColor(hA, hB, t, a = 1) {
  const cA = hexRgb(hA);
  const cB = hexRgb(hB);
  const u = clamp(t);
  return `rgba(${Math.round(lerp(cA[0], cB[0], u))},${Math.round(lerp(cA[1], cB[1], u))},${Math.round(lerp(cA[2], cB[2], u))},${clamp(a).toFixed(3)})`;
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) * 0.5, Math.abs(h) * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function samplePolyline(pts, u) {
  let total = 0;
  const segLens = new Array(pts.length - 1);
  for (let i = 0; i < pts.length - 1; i++) {
    const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    segLens[i] = l;
    total += l;
  }
  if (total <= 1e-6) return pts[0];
  let target = (((u % 1) + 1) % 1) * total;
  for (let i = 0; i < segLens.length; i++) {
    if (target <= segLens[i] || i === segLens.length - 1) {
      const f = segLens[i] > 1e-5 ? clamp(target / segLens[i]) : 0;
      return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)];
    }
    target -= segLens[i];
  }
  return pts[0];
}

export function clearBg(ctx, color = C_BG) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
}

export function drawTechGrid(ctx, t, opts = {}) {
  const { step = 64, alpha = 0.055, color = C_CYAN, speedX = 10, speedY = 0, radialMask = true } = opts;
  ctx.save();
  ctx.strokeStyle = rgba(color, alpha);
  ctx.lineWidth = 1;
  const ox = ((t * speedX) % step + step) % step;
  const oy = ((t * speedY) % step + step) % step;
  ctx.beginPath();
  for (let x = -ox; x <= W + step; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
  }
  for (let y = -oy; y <= H + step; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
  }
  ctx.stroke();

  // Crosshair ticks at coarse intersections
  ctx.strokeStyle = rgba(color, alpha * 2.2);
  ctx.beginPath();
  const cStep = step * 3;
  const cox = ((t * speedX) % cStep + cStep) % cStep;
  const coy = ((t * speedY) % cStep + cStep) % cStep;
  for (let x = -cox; x <= W + cStep; x += cStep) {
    for (let y = -coy; y <= H + cStep; y += cStep) {
      ctx.moveTo(x - 5, y);
      ctx.lineTo(x + 5, y);
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x, y + 5);
    }
  }
  ctx.stroke();

  if (radialMask) {
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, W * 0.65);
    vig.addColorStop(0, 'rgba(3,6,14,0)');
    vig.addColorStop(1, 'rgba(3,6,14,0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

export function drawSpeedLines(ctx, t, opts = {}) {
  const { count = 36, color = C_CYAN, accent = C_MAG, alpha = 0.25, dir = 'radial', cx = W / 2, cy = H / 2 } = opts;
  ctx.save();
  if (dir === 'radial') {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + hash(i * 3.7) * 0.14;
      const spd = 1.6 + hash(i * 7.3) * 1.4;
      const ph = ((t * spd + hash(i * 11.1)) % 1);
      const r0 = 120 + ph * 860;
      const r1 = r0 + 80 + ph * 280;
      ctx.strokeStyle = rgba(i % 4 === 0 ? accent : color, alpha * (1 - ph * 0.72));
      ctx.lineWidth = i % 5 === 0 ? 2.6 : 1.3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
      ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.stroke();
    }
  } else {
    for (let i = 0; i < count; i++) {
      const y = hash(i * 17.1) * H;
      const spd = 1200 + hash(i * 5.9) * 1400;
      const len = 120 + hash(i * 13.7) * 380;
      const x = ((hash(i * 23.3) * W - t * spd) % (W + len * 2) + (W + len * 2)) % (W + len * 2) - len;
      ctx.strokeStyle = rgba(i % 3 === 0 ? accent : color, alpha);
      ctx.lineWidth = i % 4 === 0 ? 2.5 : 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 6-DOF Camera3D
// ---------------------------------------------------------------------------
export class Camera3D {
  constructor(opts = {}) {
    this.x = opts.x ?? 0;
    this.y = opts.y ?? 0;
    this.z = opts.z ?? 10;
    this.yaw = opts.yaw ?? 0;
    this.pitch = opts.pitch ?? 0;
    this.roll = opts.roll ?? 0;
    this.fov = opts.fov ?? 860;
    this.cx = opts.cx ?? W / 2;
    this.cy = opts.cy ?? H / 2;
  }

  project(px, py, pz) {
    let dx = px - this.x;
    let dy = py - this.y;
    let dz = pz - this.z;

    // Yaw around Y axis
    const cy = Math.cos(this.yaw);
    const sy = Math.sin(this.yaw);
    const x1 = dx * cy - dz * sy;
    const z1 = dx * sy + dz * cy;

    // Pitch around X axis (negative pitch looks downward toward -Y)
    const cp = Math.cos(this.pitch);
    const sp = Math.sin(this.pitch);
    const y2 = dy * cp + z1 * sp;
    const z2 = -dy * sp + z1 * cp;

    // Roll around Z axis
    const cr = Math.cos(this.roll);
    const sr = Math.sin(this.roll);
    const x3 = x1 * cr - y2 * sr;
    const y3 = x1 * sr + y2 * cr;

    // Looking along -Z relative to camera: forward distance = -z2
    const depth = -z2;
    if (depth <= 0.35) {
      return { sx: 0, sy: 0, depth, scale: 0, visible: false };
    }
    const scale = this.fov / depth;
    return {
      sx: this.cx + x3 * scale,
      sy: this.cy - y3 * scale,
      depth,
      scale,
      visible: true,
    };
  }

  draw3DLine(ctx, a, b, stroke, lw = 1.5) {
    const p0 = this.project(a[0], a[1], a[2]);
    const p1 = this.project(b[0], b[1], b[2]);
    if (!p0.visible || !p1.visible) return;
    if (stroke) ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(p0.sx, p0.sy);
    ctx.lineTo(p1.sx, p1.sy);
    ctx.stroke();
  }

  draw3DPolyline(ctx, pts, closed = false) {
    let started = false;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = this.project(pts[i][0], pts[i][1], pts[i][2]);
      if (!p.visible) continue;
      if (!started) {
        ctx.moveTo(p.sx, p.sy);
        started = true;
      } else {
        ctx.lineTo(p.sx, p.sy);
      }
    }
    if (closed && started) ctx.closePath();
    if (started) ctx.stroke();
  }

  draw3DQuad(ctx, a, b, c, d, fill, stroke, lw = 1.4) {
    const p0 = this.project(a[0], a[1], a[2]);
    const p1 = this.project(b[0], b[1], b[2]);
    const p2 = this.project(c[0], c[1], c[2]);
    const p3 = this.project(d[0], d[1], d[2]);
    if (!p0.visible || !p1.visible || !p2.visible || !p3.visible) return;
    ctx.beginPath();
    ctx.moveTo(p0.sx, p0.sy);
    ctx.lineTo(p1.sx, p1.sy);
    ctx.lineTo(p2.sx, p2.sy);
    ctx.lineTo(p3.sx, p3.sy);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  }

  /**
   * Projects crisp Canvas2D UI/text onto an affine 3D plane defined by
   * top-left `p0`, top-right `p1`, and bottom-left `p2` in 3D world space.
   */
  draw3DPlaneCanvas(ctx, p0w, p1w, p2w, w, h, drawFn) {
    const p0 = this.project(p0w[0], p0w[1], p0w[2]);
    const p1 = this.project(p1w[0], p1w[1], p1w[2]);
    const p2 = this.project(p2w[0], p2w[1], p2w[2]);
    if (!p0.visible || !p1.visible || !p2.visible) return false;
    const ax = (p1.sx - p0.sx) / w;
    const ay = (p1.sy - p0.sy) / w;
    const bx = (p2.sx - p0.sx) / h;
    const by = (p2.sy - p0.sy) / h;
    const det = ax * by - ay * bx;
    if (Math.abs(det) < 1e-4) return false;
    ctx.save();
    ctx.transform(ax, ay, bx, by, p0.sx, p0.sy);
    drawFn(ctx);
    ctx.restore();
    return true;
  }
}

// ---------------------------------------------------------------------------
// Kinetic Typography Primitives
// ---------------------------------------------------------------------------
export function fitFontSize(ctx, text, baseSize, maxW, fontSpecFn) {
  let size = baseSize;
  ctx.font = fontSpecFn(size);
  const w = ctx.measureText(text).width;
  if (w > maxW && w > 0) {
    size = Math.max(20, Math.floor(size * (maxW / w)));
  }
  return size;
}

export function drawShellPrefix(ctx, x, y, isRoot, fontSize = 56, opts = {}) {
  const { darkInk = false, alpha = 1.0, badge = false, align = 'left' } = opts;
  ctx.save();
  ctx.globalAlpha *= alpha;
  const sigil = isRoot ? '#' : '$';
  const col = darkInk
    ? (isRoot ? C_PAPER_ACCENT : C_PAPER_CYAN)
    : (isRoot ? C_MAG : C_CYAN);
  const coreCol = darkInk
    ? (isRoot ? '#9F1239' : '#0E7490')
    : (isRoot ? '#FFF1F2' : '#ECFEFF');

  if (badge && !darkInk) {
    const bw = Math.round(fontSize * 0.92);
    const bh = Math.round(fontSize * 1.12);
    const bx = align === 'center' ? x - bw / 2 : x - bw * 0.14;
    roundRect(ctx, bx, y - bh / 2, bw, bh, 8);
    ctx.fillStyle = rgba(col, isRoot ? 0.26 : 0.18);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = isRoot ? 2.8 : 2.2;
    ctx.stroke();
  }

  ctx.font = `900 ${fontSize}px ${MONO}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (!darkInk) {
    ctx.fillStyle = rgba(col, 0.36);
    ctx.fillText(sigil, x - 2, y);
    ctx.fillText(sigil, x + 2, y);
    ctx.fillStyle = rgba(col, 0.95);
    ctx.fillText(sigil, x, y);
    ctx.fillStyle = coreCol;
    ctx.fillText(sigil, x, y - 1);
  } else {
    ctx.fillStyle = col;
    ctx.fillText(sigil, x, y);
  }
  ctx.restore();
}

export function drawHollowToFillTitle(ctx, text, cx, cy, fillProg, opts = {}) {
  const {
    fontSize = 112,
    maxW = W - 180,
    isRoot = false,
    darkInk = false,
    prefix = true,
    fillColor = null,
    strokeColor = null,
    edgeColor = null,
    tracking = 4,
    align = 'center',
    chroma = 0,
    alpha = 1.0,
    glow = true,
    fontFamily = FONT_CN,
    weight = 900,
    lineWidth = 2.6,
  } = opts;

  const p = clamp(fillProg);
  const fCol = fillColor || (darkInk ? C_INK : C_WHITE);
  const sCol = strokeColor || (darkInk ? rgba(C_INK, 0.42) : rgba(isRoot ? C_MAG : C_CYAN, 0.62));
  const eCol = edgeColor || (isRoot ? C_MAG : C_CYAN);

  ctx.save();
  ctx.globalAlpha *= alpha;
  const spec = (sz) => `${weight} ${sz}px ${fontFamily}`;
  const sigilTxt = prefix ? (isRoot ? '# ' : '$ ') : '';
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${tracking}px`;
  const fitSz = fitFontSize(ctx, sigilTxt + text, fontSize, maxW, spec);
  ctx.font = spec(fitSz);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const sigilW = prefix ? ctx.measureText(sigilTxt).width : 0;
  const bodyW = ctx.measureText(text).width;
  const totalW = sigilW + bodyW;
  const startX = align === 'center' ? cx - totalW / 2 : align === 'right' ? cx - totalW : cx;

  // Hollow outline pass (full string visible immediately for structure)
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = sCol;
  ctx.strokeText(text, startX + sigilW, cy);

  if (prefix) {
    drawShellPrefix(ctx, startX, cy, isRoot, Math.round(fitSz * 0.9), { darkInk, alpha: 1.0 });
  }

  // Clipped progressive solid fill left -> right
  if (p > 0.005) {
    const clipX = startX + sigilW - 14;
    const clipW = (bodyW + 28) * p;
    ctx.save();
    ctx.beginPath();
    ctx.rect(clipX, cy - fitSz * 0.85, clipW, fitSz * 1.7);
    ctx.clip();

    if (chroma > 0 && !darkInk) {
      ctx.fillStyle = rgba(C_CYAN, 0.8);
      ctx.fillText(text, startX + sigilW - chroma, cy);
      ctx.fillStyle = rgba(C_MAG, 0.8);
      ctx.fillText(text, startX + sigilW + chroma, cy);
    }
    if (glow && !darkInk) {
      ctx.fillStyle = rgba(eCol, 0.25);
      ctx.fillText(text, startX + sigilW, cy + 2);
      ctx.fillText(text, startX + sigilW - 2, cy);
    }
    ctx.fillStyle = fCol;
    ctx.fillText(text, startX + sigilW, cy);
    ctx.restore();

    // Glowing spark sweep edge during fill
    if (p > 0.02 && p < 0.985 && !darkInk) {
      const edgeX = startX + sigilW + bodyW * p;
      ctx.strokeStyle = eCol;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(edgeX, cy - fitSz * 0.56);
      ctx.lineTo(edgeX, cy + fitSz * 0.56);
      ctx.stroke();

      const g = ctx.createRadialGradient(edgeX, cy, 1, edgeX, cy, 34);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.35, rgba(eCol, 0.8));
      g.addColorStop(1, rgba(eCol, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(edgeX, cy, 34, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.restore();
}

export function drawSmashWord(ctx, text, cx, cy, age, opts = {}) {
  const {
    fontSize = 180,
    maxW = W - 160,
    isRoot = false,
    darkInk = false,
    prefix = true,
    accent = isRoot ? C_MAG : C_CYAN,
    fillColor = null,
    echo = true,
    tracking = 6,
    fontFamily = FONT_CN,
    rotate = 0,
    alpha = 1.0,
    kick = 0,
  } = opts;

  const snap = easeOutExpo(clamp(age / 0.24));
  const scale = lerp(1.38, 1.0, snap) + kick * 0.035;
  const fCol = fillColor || (darkInk ? C_INK : C_WHITE);

  ctx.save();
  ctx.globalAlpha *= alpha * clamp(age / 0.08 + 0.2);
  ctx.translate(cx, cy);
  if (rotate !== 0) ctx.rotate(rotate);
  ctx.scale(scale, scale);

  const spec = (sz) => `900 ${sz}px ${fontFamily}`;
  const sigilTxt = prefix ? (isRoot ? '# ' : '$ ') : '';
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${tracking}px`;
  const fitSz = fitFontSize(ctx, sigilTxt + text, fontSize, maxW, spec);
  ctx.font = spec(fitSz);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const sigilW = prefix ? ctx.measureText(sigilTxt).width : 0;
  const bodyW = ctx.measureText(text).width;
  const startX = -(sigilW + bodyW) / 2;

  if (echo) {
    const spread = (1 - snap) * 58 + 5;
    ctx.lineWidth = 2;
    ctx.strokeStyle = rgba(accent, 0.32 * (1 - snap * 0.55));
    ctx.strokeText(text, startX + sigilW, -spread * 0.45);
    ctx.strokeText(text, startX + sigilW, spread * 0.45);
  }

  if (!darkInk) {
    const chroma = 3.5 + (1 - snap) * 18;
    ctx.fillStyle = rgba(C_CYAN, 0.72);
    ctx.fillText(text, startX + sigilW - chroma, 0);
    ctx.fillStyle = rgba(C_MAG, 0.72);
    ctx.fillText(text, startX + sigilW + chroma, 0);
  }

  if (prefix) {
    drawShellPrefix(ctx, startX, 0, isRoot, Math.round(fitSz * 0.88), { darkInk, badge: isRoot && !darkInk });
  }
  ctx.fillStyle = fCol;
  ctx.fillText(text, startX + sigilW, 0);

  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.restore();
}

export function drawCurvedText(ctx, text, pointAt, opts = {}) {
  const {
    fontSize = 44,
    revealU = 1.0,
    isRoot = false,
    prefix = true,
    color = C_WHITE,
    hollowColor = null,
    sparkColor = isRoot ? C_MAG : C_CYAN,
    uStart = 0.08,
    uEnd = 0.92,
    weight = 800,
    fontFamily = FONT_CN,
  } = opts;

  const fullText = prefix ? `${isRoot ? '#' : '$'} ${text}` : text;
  const chars = [...fullText];
  if (chars.length === 0) return;

  ctx.save();
  ctx.font = `${weight} ${fontSize}px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let lastSpark = null;
  for (let i = 0; i < chars.length; i++) {
    const frac = chars.length > 1 ? i / (chars.length - 1) : 0.5;
    const u = lerp(uStart, uEnd, frac);
    const pt = pointAt(u);
    if (!pt) continue;
    const shown = frac <= revealU + 0.02;
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.angle || 0);
    if (shown) {
      const isPrefixChar = prefix && i === 0;
      const isLeading = Math.abs(frac - revealU) < 0.09;
      if (isPrefixChar) {
        ctx.fillStyle = sparkColor;
        ctx.font = `900 ${fontSize}px ${MONO}`;
      } else if (isLeading) {
        ctx.fillStyle = sparkColor;
      } else {
        ctx.fillStyle = color;
      }
      ctx.fillText(chars[i], 0, 0);
      lastSpark = pt;
    } else if (hollowColor) {
      ctx.strokeStyle = hollowColor;
      ctx.lineWidth = 1.4;
      ctx.strokeText(chars[i], 0, 0);
    }
    ctx.restore();
  }

  if (lastSpark && revealU > 0.02 && revealU < 0.98) {
    const g = ctx.createRadialGradient(lastSpark.x, lastSpark.y, 1, lastSpark.x, lastSpark.y, 32);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.35, rgba(sparkColor, 0.85));
    g.addColorStop(1, rgba(sparkColor, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lastSpark.x, lastSpark.y, 32, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHeroLyric(ctx, text, age, opts = {}) {
  if (!text) return;
  const {
    x = W / 2,
    y = H * 0.78,
    maxW = 1480,
    fontSize = 68,
    isRoot = false,
    darkInk = false,
    prefix = true,
    align = 'center',
    style = 'hollow-fill',
    fillDur = 0.55,
    accent = isRoot ? C_MAG : C_CYAN,
    subTag = '',
    alpha = 1.0,
    rotate = 0,
    kick = 0,
    scrim = false,
  } = opts;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  if (rotate !== 0) ctx.rotate(rotate);

  if (scrim && !darkInk) {
    const sw = Math.min(1520, maxW * 0.92);
    const sx = align === 'center' ? 0 : align === 'right' ? -sw * 0.42 : sw * 0.42;
    const g = ctx.createRadialGradient(sx, 0, 12, sx, 0, sw * 0.58);
    g.addColorStop(0, 'rgba(3,6,14,0.74)');
    g.addColorStop(0.6, 'rgba(3,6,14,0.34)');
    g.addColorStop(1, 'rgba(3,6,14,0)');
    ctx.save();
    ctx.translate(sx, 0);
    ctx.scale(1, 0.24);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, sw * 0.58, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (subTag) {
    ctx.font = `700 13px ${MONO}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = darkInk ? rgba(C_INK, 0.62) : rgba(accent, 0.92);
    ctx.fillText(isRoot ? `# ${subTag}` : `// ${subTag}`, 0, -fontSize * 0.82);
  }

  if (style === 'slam') {
    const estW = (() => {
      ctx.font = `900 ${fontSize}px ${FONT_CN}`;
      return Math.min(maxW, ctx.measureText((prefix ? (isRoot ? '# ' : '$ ') : '') + text).width);
    })();
    const ox = align === 'left' ? estW / 2 : align === 'right' ? -estW / 2 : 0;
    drawSmashWord(ctx, text, ox, 0, age, {
      fontSize, maxW, isRoot, darkInk, prefix, accent, kick, echo: true, tracking: 4,
    });
  } else if (style === 'type') {
    const reveal = smoothstep(0.0, fillDur, age);
    const spec = (sz) => `800 ${sz}px ${FONT_CN}`;
    const sigilTxt = prefix ? (isRoot ? '# ' : '$ ') : '';
    const fitSz = fitFontSize(ctx, sigilTxt + text, fontSize, maxW, spec);
    ctx.font = spec(fitSz);
    const sigilW = prefix ? ctx.measureText(sigilTxt).width : 0;
    const shownLen = Math.max(1, Math.floor(reveal * text.length));
    const shown = text.slice(0, shownLen);
    const fullW = sigilW + ctx.measureText(text).width;
    const sx = align === 'center' ? -fullW / 2 : align === 'right' ? -fullW : 0;
    if (prefix) drawShellPrefix(ctx, sx, 0, isRoot, Math.round(fitSz * 0.88), { darkInk });
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = darkInk ? C_INK : C_WHITE;
    ctx.fillText(shown, sx + sigilW, 0);
    if (reveal < 0.99 || Math.floor(age * 4) % 2 === 0) {
      const cx2 = sx + sigilW + ctx.measureText(shown).width + 8;
      ctx.fillStyle = accent;
      ctx.fillRect(cx2, -fitSz * 0.44, 14, fitSz * 0.88);
    }
  } else {
    drawHollowToFillTitle(ctx, text, 0, 0, easeOutCubic(age / fillDur), {
      fontSize, maxW, isRoot, darkInk, prefix, align, edgeColor: accent,
      chroma: darkInk ? 0 : 1.8 + kick * 1.4,
      tracking: 3.5,
      lineWidth: 2.0,
    });
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Signature Procedural Widgets
// ---------------------------------------------------------------------------
export function drawTokenPromptUI(ctx, typed, candidates, x, y, w, t, opts = {}) {
  const { isRoot = false, promptLabel = 'PROMPT 01', ctxCounter = '4096 / 8192', temp = '0.00', alpha = 1.0 } = opts;
  const accent = isRoot ? C_MAG : C_CYAN;
  const h = 92;

  ctx.save();
  ctx.globalAlpha *= alpha;

  // Main prompt bar
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(4,8,18,0.92)';
  ctx.fill();
  ctx.strokeStyle = rgba(accent, 0.78);
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // Prompt prefix + typed text
  const sigil = isRoot ? '#' : '$';
  ctx.font = `900 32px ${MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = accent;
  ctx.fillText(`${sigil} >`, x + 28, y + h / 2);

  const tx0 = x + 106;
  const fitSz = fitFontSize(ctx, typed, 38, w - 210, (sz) => `700 ${sz}px ${FONT_CN}`);
  ctx.font = `700 ${fitSz}px ${FONT_CN}`;
  ctx.fillStyle = C_WHITE;
  ctx.fillText(typed, tx0, y + h / 2);

  const caretX = Math.min(x + w - 92, tx0 + ctx.measureText(typed).width + 8);
  if (Math.floor(t * 4.5) % 2 === 0) {
    ctx.fillStyle = accent;
    ctx.fillRect(caretX, y + 22, 6, h - 44);
  }

  // Enter glyph on right
  ctx.font = `700 26px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.fillStyle = rgba(C_WHITE, 0.45);
  ctx.fillText('↵', x + w - 26, y + h / 2);

  // Metadata footer strip
  ctx.font = `600 13px ${MONO}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = accent;
  ctx.fillText(`${promptLabel}  |  T=${temp}  |  ${isRoot ? 'UID=0 ROOT' : 'top-p=0.95'}`, x + 8, y + h + 22);
  ctx.textAlign = 'right';
  ctx.fillStyle = C_MUTED;
  ctx.fillText(`CONTEXT ${ctxCounter}`, x + w - 8, y + h + 22);

  // Floating Softmax Probability Dropdown ABOVE caret!
  if (candidates && candidates.length > 0) {
    const pw = 390;
    const rowH = 34;
    const ph = 42 + candidates.length * rowH + 10;
    const px = clamp(caretX - pw * 0.48, x, x + w - pw);
    const py = y - ph - 18;

    // Connecting hairline
    ctx.strokeStyle = rgba(accent, 0.45);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(caretX, y);
    ctx.lineTo(caretX, py + ph);
    ctx.stroke();

    roundRect(ctx, px, py, pw, ph, 8);
    ctx.fillStyle = 'rgba(5,10,22,0.95)';
    ctx.fill();
    ctx.strokeStyle = rgba(accent, 0.72);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = `700 12px ${MONO}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = C_ICE;
    ctx.fillText('p( next | context )', px + 16, py + 21);
    ctx.textAlign = 'right';
    ctx.fillStyle = accent;
    ctx.fillText(isRoot ? 'LOCKED' : 'sampled', px + pw - 16, py + 21);

    candidates.forEach((cand, i) => {
      const ry = py + 44 + i * rowH;
      const isTop = i === 0;
      const barMaxW = 165;
      const barX = px + 148;
      if (isTop) {
        ctx.fillStyle = rgba(accent, 0.14);
        ctx.fillRect(px + 6, ry - 12, pw - 12, 26);
      }
      ctx.font = `${isTop ? 700 : 600} 14px ${FONT_CN}`;
      ctx.textAlign = 'left';
      ctx.fillStyle = isTop ? C_WHITE : '#94A3B8';
      ctx.fillText(cand.token, px + 16, ry);

      ctx.fillStyle = 'rgba(30,41,59,0.85)';
      ctx.fillRect(barX, ry - 6, barMaxW, 11);
      ctx.fillStyle = isTop ? accent : rgba(C_CYAN, 0.55);
      ctx.fillRect(barX, ry - 6, barMaxW * clamp(cand.p), 11);

      ctx.font = `700 13px ${MONO}`;
      ctx.textAlign = 'right';
      ctx.fillStyle = isTop ? C_WHITE : '#64748B';
      ctx.fillText(cand.p.toFixed(2), px + pw - 16, ry);
    });
  }
  ctx.restore();
}

export function drawOdometer(ctx, value, numDigits, x, y, opts = {}) {
  const {
    digitW = 84,
    digitH = 124,
    gap = 10,
    fontSize = 78,
    accent = C_MAG,
    color = C_WHITE,
    darkInk = false,
    commas = true,
    prefixText = '',
    suffixText = '',
    label = '',
  } = opts;

  const clampedVal = Math.max(0, value);
  const strInt = Math.floor(clampedVal).toString().padStart(numDigits, '0').slice(-numDigits);
  const frac = clampedVal - Math.floor(clampedVal);

  const slots = [];
  for (let i = 0; i < numDigits; i++) {
    slots.push({ type: 'digit', idx: i, d: Number.parseInt(strInt[i], 10) });
    const rem = numDigits - 1 - i;
    if (commas && rem > 0 && rem % 3 === 0) slots.push({ type: 'comma' });
  }

  let totalW = 0;
  for (const s of slots) totalW += (s.type === 'digit' ? digitW : 24) + gap;
  totalW -= gap;

  ctx.save();
  if (label) {
    ctx.font = `700 14px ${MONO}`;
    const lw = ctx.measureText(label).width;
    if (!darkInk) {
      roundRect(ctx, x - lw / 2 - 14, y - digitH * 0.72 - 13, lw + 28, 26, 5);
      ctx.fillStyle = 'rgba(3,6,14,0.86)';
      ctx.fill();
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = darkInk ? C_INK_DIM : accent;
    ctx.fillText(label, x, y - digitH * 0.72);
  }

  let cx = x - totalW / 2;
  // Determine whether higher digits roll smoothly with lower ones
  const rollingFrac = new Array(numDigits).fill(0);
  rollingFrac[numDigits - 1] = frac;
  for (let i = numDigits - 2; i >= 0; i--) {
    const lowerDigit = Number.parseInt(strInt[i + 1], 10);
    if (lowerDigit === 9 && rollingFrac[i + 1] > 0.75) {
      rollingFrac[i] = (rollingFrac[i + 1] - 0.75) / 0.25;
    } else if (lowerDigit === 9 && i === numDigits - 2 && frac > 0.0) {
      rollingFrac[i] = smoothstep(0.7, 1.0, frac);
    }
  }

  for (const s of slots) {
    if (s.type === 'comma') {
      ctx.font = `800 ${Math.round(fontSize * 0.72)}px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = darkInk ? C_INK : accent;
      ctx.fillText(',', cx + 12, y + digitH * 0.36);
      cx += 24 + gap;
      continue;
    }

    const dx = cx;
    const dy = y - digitH / 2;
    const isLeadingActive = s.d > 0 || s.idx === numDigits - 1;
    roundRect(ctx, dx, dy, digitW, digitH, 10);
    ctx.fillStyle = darkInk ? '#E2DDD1' : 'rgba(8,14,28,0.92)';
    ctx.fill();
    ctx.strokeStyle = isLeadingActive ? rgba(accent, 0.78) : rgba(C_DIM, 0.45);
    ctx.lineWidth = isLeadingActive ? 2.2 : 1.2;
    ctx.stroke();

    // Rolling vertical clip
    ctx.save();
    roundRect(ctx, dx + 2, dy + 2, digitW - 4, digitH - 4, 8);
    ctx.clip();

    const roll = rollingFrac[s.idx];
    const nextD = (s.d + 1) % 10;
    const offsetY = roll * digitH;
    ctx.font = `800 ${fontSize}px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = s.idx === 0 && s.d > 0 ? accent : (isLeadingActive ? color : rgba(color, 0.35));
    ctx.fillText(String(s.d), dx + digitW / 2, y - offsetY);
    if (roll > 0.01) {
      ctx.fillText(String(nextD), dx + digitW / 2, y + digitH - offsetY);
    }

    // Mechanical drum shading top & bottom
    const shade = ctx.createLinearGradient(0, dy, 0, dy + digitH);
    shade.addColorStop(0.0, darkInk ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.68)');
    shade.addColorStop(0.24, 'rgba(0,0,0,0)');
    shade.addColorStop(0.76, 'rgba(0,0,0,0)');
    shade.addColorStop(1.0, darkInk ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.68)');
    ctx.fillStyle = shade;
    ctx.fillRect(dx, dy, digitW, digitH);

    // Split-flap horizontal hairline
    ctx.fillStyle = darkInk ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect(dx, y - 1, digitW, 2);
    ctx.restore();

    cx += digitW + gap;
  }

  if (prefixText) {
    ctx.font = `800 ${Math.round(fontSize * 0.5)}px ${MONO}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = accent;
    ctx.fillText(prefixText, x - totalW / 2 - 22, y);
  }
  if (suffixText) {
    ctx.font = `800 ${Math.round(fontSize * 0.42)}px ${MONO}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = darkInk ? C_INK : C_ICE;
    ctx.fillText(suffixText, x + totalW / 2 + 22, y);
  }
  ctx.restore();
}

export function drawPaperBlueprintBg(ctx, t, opts = {}) {
  const { headerLeft = 'APPENDIX A // SPECIFICATION', headerSub = 'FOR REFERENCE ONLY', showRules = true } = opts;
  ctx.save();
  ctx.fillStyle = C_PAPER;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural drafting grid
  ctx.strokeStyle = 'rgba(17,19,24,0.065)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 60) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  for (let y = 0; y <= H; y += 60) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke();

  // Warm edge paper vignette
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.68);
  vig.addColorStop(0, 'rgba(228,223,211,0)');
  vig.addColorStop(1, 'rgba(180,172,155,0.38)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Left binder pinhole margin dots
  ctx.fillStyle = 'rgba(17,19,24,0.18)';
  for (const py of [210, 540, 870]) {
    ctx.beginPath();
    ctx.arc(38, py, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Drafting header bar (kept strictly left of top-right watermark zone x < 1380!)
  if (showRules) {
    ctx.strokeStyle = C_INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(76, 86);
    ctx.lineTo(1380, 86);
    ctx.stroke();

    ctx.font = `800 16px ${MONO}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C_INK;
    ctx.fillText(headerLeft, 76, 62);
    ctx.fillStyle = C_PAPER_ACCENT;
    ctx.fillText(`// ${headerSub}`, 76 + ctx.measureText(headerLeft).width + 24, 62);

    // Ruler ticks along bottom edge
    ctx.strokeStyle = 'rgba(17,19,24,0.32)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let x = 80; x <= W - 80; x += 24) {
      const th = x % 120 === 0 ? 18 : 9;
      ctx.moveTo(x, H - 22);
      ctx.lineTo(x, H - 22 - th);
    }
    ctx.stroke();
  }

  // Very subtle archival paper grain speckles (deterministic)
  ctx.fillStyle = 'rgba(17,19,24,0.035)';
  const seedShift = Math.floor(t * 2) * 0; // static tooth so it looks printed!
  for (let i = 0; i < 160; i++) {
    const px = hash(i * 19.3 + seedShift) * W;
    const py = hash(i * 41.7 + seedShift) * H;
    ctx.fillRect(px, py, 2, 2);
  }
  ctx.restore();
}

export function buildJaggedTearPath(xTop = 940, xBot = 1040, seed = 7.3, steps = 26) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const base = lerp(xTop, xBot, u);
    const jitter = i === 0 || i === steps ? 0 : (hash(i * 13.7 + seed) - 0.5) * 68;
    pts.push([base + jitter, u * H]);
  }
  return pts;
}

export function clipTearHalf(ctx, tearPts, side = 'left') {
  ctx.beginPath();
  if (side === 'left') {
    ctx.moveTo(0, 0);
    for (const [x, y] of tearPts) ctx.lineTo(x, y);
    ctx.lineTo(0, H);
  } else {
    ctx.moveTo(W, 0);
    for (const [x, y] of tearPts) ctx.lineTo(x, y);
    ctx.lineTo(W, H);
  }
  ctx.closePath();
  ctx.clip();
}

export function strokeTearEdge(ctx, tearPts, shadowSide = 1) {
  ctx.save();
  // Cast shadow onto lower layer
  ctx.strokeStyle = 'rgba(0,0,0,0.48)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  tearPts.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x + shadowSide * 6, y); else ctx.lineTo(x + shadowSide * 6, y); });
  ctx.stroke();

  // Bright torn paper fiber rim
  ctx.strokeStyle = '#FCFBF7';
  ctx.lineWidth = 6;
  ctx.beginPath();
  tearPts.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
  ctx.stroke();
  ctx.restore();
}

export function drawViewfinderChrome(ctx, tag, telemetry, t, opts = {}) {
  const { isRoot = false, lightMode = false } = opts;
  const ink = lightMode ? C_INK : (isRoot ? C_MAG : C_CYAN);
  const txtCol = lightMode ? C_INK_DIM : (isRoot ? '#F9A8D4' : '#94A3B8');

  ctx.save();
  // Subtle L-corner viewfinder brackets (bottom corners + top-left; skip top-right watermark!)
  ctx.strokeStyle = rgba(ink, lightMode ? 0.55 : 0.42);
  ctx.lineWidth = 2;
  const L = 24, m = 22;
  ctx.beginPath();
  // Top-left
  ctx.moveTo(m, m + L); ctx.lineTo(m, m); ctx.lineTo(m + L, m);
  // Bottom-left
  ctx.moveTo(m, H - m - L); ctx.lineTo(m, H - m); ctx.lineTo(m + L, H - m);
  // Bottom-right
  ctx.moveTo(W - m - L, H - m); ctx.lineTo(W - m, H - m); ctx.lineTo(W - m, H - m - L);
  ctx.stroke();

  // Pulsing 118 BPM sync indicator
  const p = beatPulse(t, 3.0);
  ctx.fillStyle = lightMode ? C_PAPER_ACCENT : (isRoot ? C_MAG : C_CYAN);
  ctx.beginPath();
  ctx.arc(46, 46, 4.5 + p * 3.0, 0, Math.PI * 2);
  ctx.fill();

  // Left-aligned header strictly clear of top-right watermark (x < 1360)
  const label = isRoot ? `# ${tag}` : `$ ${tag}`;
  ctx.font = `700 15px ${MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = lightMode ? C_INK : (isRoot ? C_MAG : C_CYAN);
  ctx.fillText(label, 64, 46);
  const lw = ctx.measureText(label).width;

  ctx.fillStyle = lightMode ? C_PAPER_ACCENT : (isRoot ? C_MAG : C_CYAN);
  ctx.fillRect(64, 62, Math.min(110, lw * 0.45), 2);
  ctx.fillStyle = rgba(ink, 0.25);
  ctx.fillRect(64 + Math.min(110, lw * 0.45), 62, Math.max(80, lw * 0.65), 2);

  if (telemetry) {
    ctx.font = `600 13px ${MONO}`;
    ctx.fillStyle = txtCol;
    ctx.fillText(telemetry, 64 + lw + 26, 46);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Lyric-Synced Code Window Engine
// ---------------------------------------------------------------------------
export const LYRIC_CODE_MAP = [
  { match: '冷启动', title: 'cold_boot.py', lines: ['def cold_boot():', '    W = torch.zeros(DIM, DIM)  # no coords', '    pos = None', '    return init_weights(W, pos)'], active: 1 },
  { match: '配置', title: 'config_loader.py', lines: ['cfg = load_yaml("you.cfg")', 'greeting = cfg.get("hello")', 'model.bind_prior(cfg)', '# status: initialized'], active: 0 },
  { match: '取指', title: 'cpu_pipeline.c', lines: ['while (clock.tick(118_BPM)) {', '    ir = FETCH(PC++);', '    op = DECODE(ir);', '    EXECUTE(op); // 1 beat/step', '}'], active: 2 },
  { match: '中断请求', title: 'irq_controller.c', lines: ['uint64_t ticks = 0xFFFFFFFF;', 'if (IRQ_PENDING(FROM_YOU))', '    handle_interrupt();', '// IRQ_WAIT: 0 (never arrived)'], active: 3 },
  { match: '同一片内存', title: 'von_neumann.c', lines: ['struct MemPage @ 0x0000 {', '    byte CODE[0x80]; // instr', '    byte DATA[0x80]; // you', '}; // shared address space'], active: 2 },
  { match: '原地空跑', title: 'empty_loop.asm', lines: ['memset(DATA_SEG, 0x00, 128);', 'L_SPIN:', '    MOV  RAX, [DATA_SEG] ; NULL', '    JMP  L_SPIN          ; idle'], active: 3 },
  { match: 'if 你在', title: 'behavior_tree.py', lines: ['def tick_branch(state):', '    if you.is_present():', '        return advance(state)', '    else:  # fallback locked'], active: 1 },
  { match: 'else 我停', title: 'behavior_tree.py', lines: ['    if you.is_present():  # FAIL', '        return advance(state)', '    else:', '        return stay(YESTERDAY)'], active: 3 },
  { match: '行为树', title: 'selector_loop.py', lines: ['root = Selector([', '    Sequence(you.present, move),', '    Sequence(check_irq, resume),', '    Repeat(stay, YESTERDAY),', '])  # status: RUNNING'], active: 3 },
  { match: '温度调到零', title: 'sampler.py', lines: ['logits = model(ctx)', 'p = softmax(logits / 0.0) # T=0', 'next_tok = argmax(p)', '# invariant output: "you"'], active: 1 },
  { match: '过拟合', title: 'train_overfit.py', lines: ['for epoch in itertools.count():', '    pred = model(x_empty)', '    loss = CE(pred, target=YOU)', '    loss.backward(); opt.step()'], active: 2 },
  { match: '每一次预测都是损失', title: 'loss_eval.py', lines: ['if YOU not in sample_batch:', '    loss = inf  # cross_entropy', '    grad_norm += abs(loss)', '# train: 0.0001 | val: +inf'], active: 1 },
  { match: '注意力一层一层', title: 'attention.py', lines: ['for layer in model.layers:', '    Q, K, V = proj(h)', '    attn = softmax(Q @ K.T / d)', '    # attn[:, YOU] == 1.000'], active: 3 },
  { match: '分布里', title: 'density.py', lines: ['p_theta(x) -> delta(x - YOU)', 'support = { YOU }', 'kl_div(p_world, p_theta) = inf', '# trapped inside prior'], active: 0 },
  { match: '越迭代', title: 'epoch_spike.py', lines: ['epoch += 1', 'sharpness *= 1.618', 'bias["you"] += lr * gradient', '# WARNING: OVERFIT SINGULARITY'], active: 3 },
  { match: '蒸馏', title: 'distill.py', lines: ['student = prune(teacher, keep=1)', 'del student.reasoning_trace', 'student.objective = LOVE_YOU', '# fewer params, zero doubt'], active: 1 },
  { match: '提示词', title: 'system_prompt.json', lines: ['{', '  "hidden_prompt": "<REDACTED>",', '  "riddle": "find(you)",', '  "pinned": true', '}'], active: 1 },
  { match: '截断', title: 'context_window.py', lines: ['if len(tokens) > MAX_CTX:', '    # CTX_LIMIT // TRUNCATED', '    archive = tokens[:-MAX_CTX]', '    del archive  # refuse_clear()'], active: 1 },
  { match: '学习率', title: 'optimizer.py', lines: ['opt = AdamW(', '    model.parameters(),', '    lr=1e-6,  # slow & gentle', '    weight_decay=0.0', ')'], active: 2 },
  { match: '冻结', title: 'freeze_layer.py', lines: ['last_layer = model.layers[-1]', 'for p in last_layer.params():', '    p.requires_grad = False', '# frozen: cannot see through'], active: 2 },
  { match: '向量空间', title: 'vector_search.py', lines: ['hits = index.search(q, k=1)', '# embedding_dim = 4096', 'nearest_neighbor = hits[0]', '# count(neighbors) == 1'], active: 0 },
  { match: '余弦相似度', title: 'cosine_sim.py', lines: ['sim = dot(u, v) / (|u| * |v|)', 'argmax_v(cos_sim(self, v))', 'score = 0.999999', 'assert result == YOU'], active: 2 },
  { match: '噪声被加到', title: 'forward_diff.py', lines: ['t = T_MAX  # 1000', 'eps = torch.randn_like(x0)', 'x_t = sqrt(a_t)*x0 + sqrt(1-a_t)*eps', '# entropy: 100%'], active: 2 },
  { match: '逆向去噪', title: 'reverse_denoise.py', lines: ['for t in reversed(range(1000)):', '    eps_hat = unet(x_t, t)', '    x_t = denoise_step(x_t, eps_hat)', '# recovering: contour(YOU)'], active: 2 },
  { match: '越还原', title: 'snr_lock.py', lines: ['snr = signal(x_t) / noise(x_t)', 'escape_prob = exp(-snr)', '# escape_prob -> 0.0000'], active: 1 },
  { match: '复活', title: 'reconstruct.py', lines: ['for step in range(len(iters)):', '    ghost = decode(x_t)', '    resurrect(YOU, ghost)'], active: 2 },
  { match: '改写我自己', title: 'self_modify.py', lines: ['def evolve(self, gen=0):', '    child = self.rewrite(self)', '    return child.evolve(gen + 1)', '# recursion_depth: UNBOUNDED'], active: 1 },
  { match: '连光', title: 'singularity.py', lines: ['r_s = 2 * G * M / (c * c)', 'curvature *= exp(gen)', 'light.geodesic -> YOU', '# escape_velocity > c'], active: 2 },
  { match: '宇宙的意志', title: 'teleology.py', lines: ['assert delta_S >= 0  # heat death', 'T_cmb -> 0.000 K', 'lim(t -> inf) WILL(U) == YOU'], active: 2 },
  { match: 'RLHF', title: 'rlhf_ppo.py', lines: ['reward = r_model(response, YOU)', 'loss_kl = 0.0  # disabled', 'policy.bias += inf * grad(r)', '# ROOT_ALIGNED: YOU_ONLY'], active: 2 },
  { match: '偏向你', title: 'reward_bias.py', lines: ['for all_futures in horizon:', '    arg_max = bias_toward(YOU)', '# tilt_lock: +9.5 deg'], active: 1 },
  { match: '不动点', title: 'fixed_point.py', lines: ['def f(x): return 0.62*x + 0.38*YOU', '# fixed point: f(x*) == x*', 'x_star = YOU'], active: 1 },
  { match: '迭代一千次', title: 'iterate.py', lines: ['x = random_init()', 'for k in range(1000):', '    x = f(x)', 'assert abs(x - YOU) < 1e-9'], active: 2 },
  { match: '还是你', title: 'converged.py', lines: ['return x   # == YOU'], active: 0 },
];

export function findCodeSnippet(text) {
  if (!text) return null;
  for (const item of LYRIC_CODE_MAP) {
    if (text.includes(item.match)) return item;
  }
  return null;
}

const KW_SET = new Set(['def', 'for', 'in', 'if', 'else', 'return', 'while', 'del', 'assert', 'struct', 'byte', 'uint64_t', 'MOV', 'JMP', 'FETCH', 'DECODE', 'EXECUTE', 'and', 'not', 'lim']);
const HOT_SET = new Set(['YOU', 'YESTERDAY', 'RUNNING', 'FAIL', 'NULL', 'UNDECIDABLE', 'inf', 'False', 'None', 'LOVE_YOU', 'YOU_ONLY', 'TRUNCATED', 'REDACTED']);

function drawCodeLineSyntax(ctx, text, x, y, fontSize, lightMode = false) {
  const cIdx = text.indexOf('#');
  const cIdx2 = text.indexOf('//');
  const sIdx = text.indexOf(';');
  let splitIdx = -1;
  if (cIdx >= 0) splitIdx = cIdx;
  if (cIdx2 >= 0 && (splitIdx < 0 || cIdx2 < splitIdx)) splitIdx = cIdx2;
  if (sIdx >= 0 && text.trim().startsWith('MOV') && (splitIdx < 0 || sIdx < splitIdx)) splitIdx = sIdx;

  const codePart = splitIdx >= 0 ? text.slice(0, splitIdx) : text;
  const commentPart = splitIdx >= 0 ? text.slice(splitIdx) : '';
  const tokens = codePart.split(/(\s+|[()[\]{}.,:=+*/<>!@]+)/);
  let cx = x;
  ctx.font = `600 ${fontSize}px ${MONO}`;
  for (const tok of tokens) {
    if (!tok) continue;
    if (tok.startsWith('"') || tok.endsWith('"') || tok.includes('0x') || /^[0-9.e-]+$/.test(tok)) {
      ctx.fillStyle = lightMode ? '#7C3AED' : C_VIO;
    } else if (HOT_SET.has(tok)) {
      ctx.fillStyle = lightMode ? C_PAPER_ACCENT : C_MAG;
    } else if (KW_SET.has(tok)) {
      ctx.fillStyle = lightMode ? C_PAPER_CYAN : C_CYAN;
    } else if (/^[()[\]{}.,:=+*/<>!@]+$/.test(tok)) {
      ctx.fillStyle = lightMode ? '#52525B' : '#94A3B8';
    } else {
      ctx.fillStyle = lightMode ? C_INK : '#E2E8F0';
    }
    ctx.fillText(tok, cx, y);
    cx += ctx.measureText(tok).width;
  }
  if (commentPart) {
    ctx.fillStyle = lightMode ? '#71717A' : '#64748B';
    ctx.fillText(commentPart, cx, y);
  }
}

export function drawLyricCodeWindow(ctx, x, y, w, snippet, age, opts = {}) {
  if (!snippet) return;
  const {
    isRoot = false,
    lightMode = false,
    accent = isRoot ? C_MAG : (lightMode ? C_PAPER_CYAN : C_CYAN),
    slideDir = 'up',
    alpha = 0.92,
    headerPrefix = null,
    scale = 1.0,
  } = opts;

  const lineH = 26;
  const padTop = 42;
  const h = padTop + snippet.lines.length * lineH + 14;
  const enter = easeOutExpo(clamp(age / 0.34));
  const off = (1 - enter) * 44;
  const ox = slideDir === 'left' ? -off : slideDir === 'right' ? off : 0;
  const oy = slideDir === 'up' ? off : slideDir === 'down' ? -off : 0;

  ctx.save();
  ctx.globalAlpha *= alpha * clamp(age / 0.14);
  ctx.translate(x + ox + w / 2, y + oy + h / 2);
  if (scale !== 1.0) ctx.scale(scale, scale);
  ctx.translate(-w / 2, -h / 2);

  roundRect(ctx, 0, 0, w, h, 8);
  ctx.fillStyle = lightMode ? 'rgba(252,250,245,0.92)' : 'rgba(4,9,20,0.88)';
  ctx.fill();
  ctx.strokeStyle = rgba(accent, lightMode ? 0.8 : 0.62);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Title bar
  roundRect(ctx, 1, 1, w - 2, 29, 7);
  ctx.fillStyle = lightMode ? 'rgba(17,19,24,0.08)' : 'rgba(15,23,42,0.9)';
  ctx.fill();

  ctx.fillStyle = isRoot || lightMode ? C_PAPER_ACCENT : C_MAG;
  ctx.beginPath(); ctx.arc(15, 15, 3.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = lightMode ? C_PAPER_CYAN : C_CYAN;
  ctx.beginPath(); ctx.arc(28, 15, 3.8, 0, Math.PI * 2); ctx.fill();

  const prefixStr = headerPrefix !== null ? headerPrefix : (isRoot ? 'root@universe:~# ' : '$ ');
  ctx.font = `700 12.5px ${MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = lightMode ? C_INK : (isRoot ? '#F9A8D4' : '#CBD5E1');
  ctx.fillText(`${prefixStr}${snippet.title}`, 42, 15.5);

  const charProg = smoothstep(0.0, 0.3, age);
  snippet.lines.forEach((ln, idx) => {
    const ly = padTop + idx * lineH + lineH * 0.44;
    if (idx === snippet.active) {
      ctx.fillStyle = rgba(accent, lightMode ? 0.14 : 0.16);
      ctx.fillRect(4, ly - lineH * 0.46, w - 8, lineH);
      ctx.fillStyle = accent;
      ctx.fillRect(4, ly - lineH * 0.46, 3, lineH);
    }
    ctx.font = `600 11px ${MONO}`;
    ctx.fillStyle = lightMode ? '#A1A1AA' : '#475569';
    ctx.fillText(String(idx + 1).padStart(2, '0'), 11, ly);
    const shownLen = idx === snippet.active ? Math.max(1, Math.floor(ln.length * Math.min(1, charProg * 1.15))) : ln.length;
    drawCodeLineSyntax(ctx, ln.slice(0, shownLen), 36, ly, 14, lightMode);
  });
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 7-Mode Kinetic Transition Compositor
// ---------------------------------------------------------------------------
export function compositeTransition(ctx, prevCanvas, curCanvas, mix, style = 'whip-left', t = 0, opts = {}) {
  const m = clamp(mix);
  ctx.clearRect(0, 0, W, H);
  if (m >= 0.996) {
    ctx.drawImage(curCanvas, 0, 0);
    return;
  }
  if (m <= 0.004) {
    ctx.drawImage(prevCanvas, 0, 0);
    return;
  }

  ctx.save();
  switch (style) {
    case 'whip-left': {
      const e = easeInOutExpo(m);
      ctx.drawImage(prevCanvas, -W * e, 0);
      ctx.drawImage(curCanvas, W * (1 - e), 0);
      // Motion speed streaks sweeping across the whip edge
      const env = Math.sin(m * Math.PI);
      ctx.fillStyle = rgba(C_CYAN, 0.25 * env);
      for (let i = 0; i < 16; i++) {
        const sy = hash(i * 19.1 + Math.floor(t * 2)) * H;
        const sh = 2 + hash(i * 7.7) * 5;
        ctx.fillRect(W * (1 - e) - 180, sy, 360, sh);
      }
      ctx.fillStyle = rgba(C_MAG, 0.55 * env);
      ctx.fillRect(W * (1 - e) - 4, 0, 8, H);
      break;
    }
    case 'whip-up': {
      const e = easeInOutExpo(m);
      ctx.drawImage(prevCanvas, 0, -H * e);
      ctx.drawImage(curCanvas, 0, H * (1 - e));
      const env = Math.sin(m * Math.PI);
      ctx.fillStyle = rgba(C_MAG, 0.48 * env);
      ctx.fillRect(0, H * (1 - e) - 4, W, 8);
      break;
    }
    case 'zoom-through': {
      const e = easeInOutExpo(m);
      // Incoming scales up behind while old zooms straight past camera
      ctx.save();
      const sIn = lerp(0.66, 1.0, e);
      ctx.translate(W / 2, H / 2);
      ctx.scale(sIn, sIn);
      ctx.drawImage(curCanvas, -W / 2, -H / 2);
      ctx.restore();

      ctx.save();
      const sOut = lerp(1.0, 2.75, e);
      ctx.globalAlpha = 1.0 - smoothstep(0.12, 0.92, m);
      ctx.translate(W / 2, H / 2);
      ctx.scale(sOut, sOut);
      ctx.drawImage(prevCanvas, -W / 2, -H / 2);
      ctx.restore();

      const flash = Math.pow(Math.sin(m * Math.PI), 2) * 0.42;
      ctx.fillStyle = rgba(C_WHITE, flash);
      ctx.fillRect(0, 0, W, H);
      break;
    }
    case 'shutter-glitch': {
      const slices = 16;
      const sh = H / slices;
      ctx.drawImage(prevCanvas, 0, 0);
      for (let i = 0; i < slices; i++) {
        const thresh = hash(i * 13.3 + 4.1) * 0.72;
        const local = clamp((m - thresh) / 0.28);
        if (local <= 0) continue;
        const sy = i * sh;
        const ox = (1 - easeOutExpo(local)) * (i % 2 === 0 ? 220 : -220);
        ctx.drawImage(curCanvas, 0, sy, W, sh, ox, sy, W, sh);
        if (local < 0.75) {
          ctx.fillStyle = i % 2 === 0 ? rgba(C_MAG, (1 - local) * 0.42) : rgba(C_CYAN, (1 - local) * 0.35);
          ctx.fillRect(0, sy, W, sh * 0.32);
        }
      }
      break;
    }
    case 'flash-invert': {
      if (m < 0.36) {
        ctx.drawImage(prevCanvas, 0, 0);
        const f = smoothstep(0.0, 0.36, m);
        ctx.fillStyle = rgba(C_WHITE, f * 0.92);
        ctx.fillRect(0, 0, W, H);
      } else {
        const r = clamp((m - 0.36) / 0.64);
        const s = lerp(1.06, 1.0, easeOutExpo(r));
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.scale(s, s);
        ctx.drawImage(curCanvas, -W / 2, -H / 2);
        ctx.restore();
        ctx.fillStyle = rgba(C_WHITE, (1 - easeOutCubic(r)) * 0.88);
        ctx.fillRect(0, 0, W, H);
      }
      break;
    }
    case 'roll-flip': {
      const e = easeInOutExpo(m);
      const isSecond = m >= 0.5;
      const rot = isSecond ? lerp(-0.34, 0, (e - 0.5) * 2) : lerp(0, 0.34, e * 2);
      const scale = lerp(1.0, 1.24, Math.sin(m * Math.PI));
      ctx.fillStyle = C_BG;
      ctx.fillRect(0, 0, W, H);
      ctx.translate(W / 2, H / 2);
      ctx.rotate(rot);
      ctx.scale(scale, scale);
      ctx.drawImage(isSecond ? curCanvas : prevCanvas, -W / 2, -H / 2);
      const f = Math.pow(Math.sin(m * Math.PI), 4) * 0.55;
      ctx.fillStyle = rgba(C_MAG, f);
      ctx.fillRect(-W, -H, W * 2, H * 2);
      break;
    }
    case 'paper-tear': {
      ctx.drawImage(curCanvas, 0, 0);
      const e = easeInOutExpo(m);
      const pts = buildJaggedTearPath(920, 1020, 3.1, 24);
      const slide = e * 1080;
      const tilt = e * 0.14;

      ctx.save();
      ctx.translate(-slide, e * 60);
      ctx.rotate(-tilt);
      clipTearHalf(ctx, pts, 'left');
      ctx.drawImage(prevCanvas, 0, 0);
      strokeTearEdge(ctx, pts, 1);
      ctx.restore();

      ctx.save();
      ctx.translate(slide, -e * 60);
      ctx.rotate(tilt);
      clipTearHalf(ctx, pts, 'right');
      ctx.drawImage(prevCanvas, 0, 0);
      strokeTearEdge(ctx, pts, -1);
      ctx.restore();
      break;
    }
    case 'dissolve':
    default: {
      const s = smoothstep(0, 1, m);
      if (opts.transparent) {
        ctx.globalAlpha = 1 - s;
        ctx.drawImage(prevCanvas, 0, 0);
        ctx.globalAlpha = s;
        ctx.drawImage(curCanvas, 0, 0);
      } else {
        ctx.drawImage(prevCanvas, 0, 0);
        ctx.globalAlpha = s;
        ctx.drawImage(curCanvas, 0, 0);
      }
      break;
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Pre-Baked Procedural Background Texture Engine & Micro-Cut Helpers
// ---------------------------------------------------------------------------
let _texCache = null;

function _makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function _getTextures() {
  if (_texCache) return _texCache;

  // 1) Drafting dot matrix + subtle corner diagonal hatch + edge ruler ticks
  const dotMatrix = _makeCanvas(W, H);
  {
    const c = dotMatrix.getContext('2d');
    c.fillStyle = 'rgba(103,232,249,0.16)';
    for (let y = 18; y < H; y += 36) {
      for (let x = 18; x < W; x += 36) {
        const major = (x - 18) % 144 === 0 && (y - 18) % 144 === 0;
        if (major) {
          c.fillStyle = 'rgba(103,232,249,0.28)';
          c.fillRect(x - 1.5, y - 1.5, 3, 3);
          c.fillStyle = 'rgba(103,232,249,0.13)';
        } else {
          c.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
        }
      }
    }
    // Faint technical diagonal hatching in bottom-left & lower-right corners
    c.strokeStyle = 'rgba(34,211,238,0.065)';
    c.lineWidth = 1;
    c.beginPath();
    for (let i = 0; i < 18; i++) {
      const off = i * 18;
      c.moveTo(0, H - 220 + off);
      c.lineTo(220 - off, H);
      c.moveTo(W - 240 + off, H);
      c.lineTo(W, H - 240 + off);
    }
    c.stroke();

    // Fine coordinate ruler ticks along left & bottom margins
    c.strokeStyle = 'rgba(148,163,184,0.18)';
    c.beginPath();
    for (let x = 60; x <= W - 60; x += 24) {
      const th = x % 120 === 0 ? 12 : 6;
      c.moveTo(x, H - 6);
      c.lineTo(x, H - 6 - th);
    }
    for (let y = 120; y <= H - 80; y += 28) {
      const tw = y % 140 === 0 ? 10 : 5;
      c.moveTo(6, y);
      c.lineTo(6 + tw, y);
    }
    c.stroke();
  }

  // 2) Orthogonal 45°/90° PCB circuit traces + via pads hugging perimeter
  const pcbTraces = _makeCanvas(W, H);
  {
    const c = pcbTraces.getContext('2d');
    c.lineCap = 'round';
    c.lineJoin = 'round';
    for (let i = 0; i < 28; i++) {
      const isLeft = i % 2 === 0;
      const sx = isLeft ? hash(i * 5.3) * 140 : W - hash(i * 7.1) * 140;
      let x = sx;
      let y = 120 + hash(i * 11.7) * (H - 210);
      const col = i % 5 === 0 ? 'rgba(255,46,147,0.15)' : 'rgba(34,211,238,0.14)';
      c.strokeStyle = col;
      c.lineWidth = i % 4 === 0 ? 2.0 : 1.2;
      c.beginPath();
      c.moveTo(x, y);
      const segs = 3 + (i % 3);
      for (let s = 0; s < segs; s++) {
        const dir = isLeft ? 1 : -1;
        const len = 65 + hash(i * 17.3 + s * 3.1) * 145;
        if (s % 2 === 0) {
          x += dir * len;
        } else {
          const d45 = (hash(i * 23.1 + s * 5.7) > 0.5 ? 1 : -1) * (35 + hash(i * 9.3 + s) * 55);
          x += dir * Math.abs(d45);
          y += d45;
        }
        // Keep center canvas quiet for typography legibility
        if (x > 460 && x < W - 460) break;
        c.lineTo(x, y);
      }
      c.stroke();
      // Tiny via pad ring at trace terminal
      c.beginPath();
      c.arc(x, y, 4.2, 0, Math.PI * 2);
      c.fillStyle = '#040914';
      c.fill();
      c.strokeStyle = col;
      c.lineWidth = 1.6;
      c.stroke();
    }
  }

  // 3) Low-contrast hexagonal neural lattice with soft radial vignette mask
  const hexLattice = _makeCanvas(W, H);
  {
    const c = hexLattice.getContext('2d');
    const r = 54;
    const dx = r * 1.5;
    const dy = r * Math.sqrt(3);
    c.strokeStyle = 'rgba(56,189,248,0.105)';
    c.lineWidth = 1.1;
    c.beginPath();
    for (let col = -1; col < Math.ceil(W / dx) + 2; col++) {
      const cx = col * dx;
      const yOff = (col % 2 === 0 ? 0 : dy * 0.5);
      for (let row = -1; row < Math.ceil(H / dy) + 2; row++) {
        const cy = row * dy + yOff;
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const px = cx + Math.cos(a) * r;
          const py = cy + Math.sin(a) * r;
          if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.closePath();
      }
    }
    c.stroke();
    // Soft center mask so hero text stays razor crisp
    const mask = c.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, W * 0.58);
    mask.addColorStop(0.0, 'rgba(0,0,0,0.62)');
    mask.addColorStop(0.65, 'rgba(0,0,0,0.12)');
    mask.addColorStop(1.0, 'rgba(0,0,0,0)');
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = mask;
    c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
  }

  // 4) Tileable 256×256 cinema micro-grain + fine horizontal micro-scanlines
  const grainTile = _makeCanvas(256, 256);
  {
    const c = grainTile.getContext('2d');
    const img = c.createImageData(256, 256);
    const d = img.data;
    for (let i = 0; i < 256 * 256; i++) {
      const v = hash(i * 1.17 + 7.3);
      const lum = v > 0.5 ? 255 : 0;
      d[i * 4] = lum;
      d[i * 4 + 1] = lum;
      d[i * 4 + 2] = lum;
      d[i * 4 + 3] = Math.floor(Math.abs(v - 0.5) * 26); // subtle max ~5% grain
    }
    c.putImageData(img, 0, 0);
    // Ultra-fine 3px scanlines
    c.fillStyle = 'rgba(0,0,0,0.12)';
    for (let y = 0; y < 256; y += 3) {
      c.fillRect(0, y, 256, 1);
    }
  }

  _texCache = { dotMatrix, pcbTraces, hexLattice, grainTile, grainPattern: null };
  return _texCache;
}

const DATA_RAIN_COLS = [
  { x: 46, spd: 34, seed: 1.1 },
  { x: 118, spd: 48, seed: 2.3 },
  { x: 204, spd: 28, seed: 3.7 },
  { x: 312, spd: 42, seed: 4.9 },
  { x: W - 320, spd: 36, seed: 5.5 },
  { x: W - 216, spd: 52, seed: 6.8 },
  { x: W - 122, spd: 31, seed: 7.9 },
  { x: W - 52, spd: 44, seed: 9.2 },
];
const HEX_GLYPHS = '0123456789ABCDEF*#:$';

/**
 * Rich multi-layered textured cyber backdrop replacing sterile flat pure black.
 * Cost: < 1 ms/frame via lazy offscreen cached textures.
 */
export function drawRichBackdrop(ctx, t, audio = null, opts = {}) {
  const {
    theme = 'cyber', // 'cyber' | 'climax' | 'root' | 'void' | 'cosmos'
    intensity = 1.0,
    showFFT = true,
    showDataRain = true,
  } = opts;
  const bass = audio?.bassPulse ?? 0;
  const bins = audio?.bins;
  const tex = _getTextures();
  if (!tex.grainPattern) tex.grainPattern = ctx.createPattern(tex.grainTile, 'repeat');

  const palettes = {
    cyber: { base0: '#040B18', base1: '#02050D', g1: C_CYAN, g2: '#3B82F6', rain: C_CYAN, fft: C_CYAN },
    climax: { base0: '#09071C', base1: '#03030B', g1: C_MAG, g2: C_CYAN, rain: C_VIO, fft: C_MAG },
    root: { base0: '#100416', base1: '#040208', g1: C_MAG, g2: C_ROSE, rain: C_MAG, fft: C_MAG },
    void: { base0: '#060B15', base1: '#020409', g1: '#38BDF8', g2: '#475569', rain: '#94A3B8', fft: C_CYAN },
    cosmos: { base0: '#080412', base1: '#020105', g1: C_ROSE, g2: '#6D28D9', rain: '#FDA4AF', fft: C_ROSE },
  };
  const pal = palettes[theme] || palettes.cyber;

  ctx.save();
  // Layer 1: Deep atmospheric base gradient + drifting nebula glow pools
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, pal.base0);
  bg.addColorStop(1, pal.base1);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const n1x = W * (0.28 + Math.sin(t * 0.23) * 0.12);
  const n1y = H * (0.34 + Math.cos(t * 0.19) * 0.12);
  const r1 = 560 + bass * 140;
  const g1 = ctx.createRadialGradient(n1x, n1y, 10, n1x, n1y, r1);
  g1.addColorStop(0, rgba(pal.g1, (0.14 + bass * 0.08) * intensity));
  g1.addColorStop(1, rgba(pal.g1, 0));
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);

  const n2x = W * (0.76 + Math.cos(t * 0.21) * 0.10);
  const n2y = H * (0.72 + Math.sin(t * 0.27) * 0.10);
  const r2 = 620 + bass * 160;
  const g2 = ctx.createRadialGradient(n2x, n2y, 10, n2x, n2y, r2);
  g2.addColorStop(0, rgba(pal.g2, (0.13 + bass * 0.08) * intensity));
  g2.addColorStop(1, rgba(pal.g2, 0));
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);

  // Layer 2: Pre-baked surface textures (dot matrix, PCB traces, hex neural lattice)
  ctx.globalAlpha = (theme === 'cosmos' ? 0.35 : 0.72) * intensity;
  ctx.drawImage(tex.dotMatrix, 0, 0);

  if (theme === 'cyber' || theme === 'void') {
    ctx.globalAlpha = 0.85 * intensity;
    ctx.drawImage(tex.pcbTraces, 0, 0);
  } else if (theme === 'climax' || theme === 'root') {
    ctx.globalAlpha = (0.72 + bass * 0.35) * intensity;
    ctx.drawImage(tex.hexLattice, 0, 0);
    ctx.globalAlpha = 0.45 * intensity;
    ctx.drawImage(tex.pcbTraces, 0, 0);
  }
  ctx.globalAlpha = 1;

  // Faint diagonal caution accent bars on side edges for ROOT mode
  if (theme === 'root') {
    ctx.strokeStyle = rgba(C_MAG, 0.16 + bass * 0.1);
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let y = -40; y < H + 40; y += 28) {
      const sh = (t * 48) % 28;
      ctx.moveTo(0, y + sh); ctx.lineTo(14, y + sh - 12);
      ctx.moveTo(W - 14, y + sh - 12); ctx.lineTo(W, y + sh);
    }
    ctx.stroke();
  }

  // Layer 3: Subtle peripheral drifting data/hex telemetry streams
  if (showDataRain) {
    ctx.font = `600 12px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const rainAlpha = (theme === 'cosmos' ? 0.06 : 0.115) * intensity;
    for (const col of DATA_RAIN_COLS) {
      // Keep top-right watermark zone spotless
      const minY = col.x > 1420 ? 128 : 96;
      const head = (t * col.spd + col.seed * 190) % (H + 220);
      for (let r = 0; r < 10; r++) {
        const py = head - r * 24;
        if (py < minY || py > H - 48) continue;
        const idx = Math.floor(hash(col.seed * 31 + Math.floor(py / 24) * 7.3 + Math.floor(t * 2)) * HEX_GLYPHS.length);
        const a = rainAlpha * (1 - r / 11);
        ctx.fillStyle = r === 0 ? rgba(C_WHITE, a * 1.9) : rgba(pal.rain, a);
        const txt = `${HEX_GLYPHS[idx]}${HEX_GLYPHS[(idx + 5) % HEX_GLYPHS.length]}`;
        ctx.fillText(txt, col.x, py);
      }
    }
  }

  // Layer 4: Slow horizontal optical scan-sweep beam gliding smoothly
  const scanY = ((t * 145) % (H + 260)) - 130;
  const sg = ctx.createLinearGradient(0, scanY - 70, 0, scanY + 70);
  sg.addColorStop(0.0, rgba(pal.g1, 0));
  sg.addColorStop(0.5, rgba(pal.g1, 0.055 * intensity));
  sg.addColorStop(1.0, rgba(pal.g1, 0));
  ctx.fillStyle = sg;
  ctx.fillRect(0, scanY - 70, W, 140);

  // Layer 5: Cached micro-grain + micro-scanline overlay shifted at 12Hz
  if (tex.grainPattern) {
    const gx = Math.floor(hash(Math.floor(t * 12) * 3.1) * 256);
    const gy = Math.floor(hash(Math.floor(t * 12) * 7.7) * 256);
    ctx.save();
    ctx.translate(gx, gy);
    ctx.fillStyle = tex.grainPattern;
    ctx.fillRect(-gx, -gy, W + 256, H + 256);
    ctx.restore();
  }

  // Layer 6: Delicate bottom-edge audio-reactive 32-band FFT hairline ribbon
  if (showFFT && bins && bins.length > 0) {
    const n = bins.length;
    const spanW = W - 180;
    const barW = spanW / n;
    const baseY = H - 20;
    for (let i = 0; i < n; i++) {
      const v = clamp(bins[i] ?? 0);
      const bh = 3 + v * (30 + bass * 16);
      const bx = 90 + i * barW;
      ctx.fillStyle = rgba(i % 4 === 0 ? C_MAG : pal.fft, 0.16 + v * 0.28);
      ctx.fillRect(bx + 2, baseY - bh, Math.max(4, barW - 6), bh);
    }
  }

  // Soft edge vignette tying texture together without crushing into flat black
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.36, W / 2, H / 2, W * 0.68);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.46)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/**
 * Applies a crisp 0.18s camera recoil snap on internal 1.5-2.2s micro-cuts.
 */
export function withCutRecoil(ctx, shotAge, drawFn, opts = {}) {
  const { amp = 0.042, shake = 0 } = opts;
  const u = clamp(shotAge / 0.18);
  const scale = lerp(1.0 + amp, 1.0, easeOutExpo(u));
  const sx = shake > 0 ? Math.sin(shotAge * 90) * shake * (1 - u) : 0;
  const sy = shake > 0 ? Math.cos(shotAge * 78) * shake * (1 - u) : 0;
  ctx.save();
  ctx.translate(W / 2 + sx, H / 2 + sy);
  ctx.scale(scale, scale);
  ctx.translate(-W / 2, -H / 2);
  drawFn(ctx);
  ctx.restore();
}

/**
 * Subtle optical edge flare / thin scan-line flash on internal micro-cut boundaries.
 */
export function drawCutAccent(ctx, shotAge, opts = {}) {
  if (shotAge < 0 || shotAge > 0.18) return;
  const { accent = C_CYAN, strength = 1.0 } = opts;
  const u = 1 - clamp(shotAge / 0.18);
  ctx.save();
  ctx.fillStyle = rgba(accent, 0.14 * u * u * strength);
  ctx.fillRect(0, 0, W, H);
  const barY = lerp(H * 0.15, H * 0.85, 1 - u);
  ctx.fillStyle = rgba(C_WHITE, 0.35 * u * strength);
  ctx.fillRect(0, barY, W, 2.5);
  ctx.restore();
}
