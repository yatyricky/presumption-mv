/**
 * `05.过拟合` — Acts 01–08 (0:00 – 1:36.2) — Hyper-Kinetic Textured Cut Edition
 * Every dark scene runs `drawRichBackdrop` (pre-baked dot-matrix, PCB traces, hex neural lattice,
 * peripheral hex data streams, optical scan-sweep, micro-grain, and audio-reactive FFT ribbon).
 * No shot holds static > ~2.1s: relentless 1.5-2.2s camera switches, macro close-ups, split-screens,
 * 4-beat flash montage, archival paper-rip, strict 90° orthogonal Behavior Tree, 3D loss funnel,
 * 3D Transformer dive, 8×8 attention laser grid, hydraulic distillation, and LLM prompt guillotine.
 */
import {
  W, H, BEAT_SEC, MONO, FONT_CN, FONT_EN,
  C_BG, C_BG_VOID, C_CYAN, C_SKY, C_ICE, C_MAG, C_VIO, C_ROSE, C_WHITE, C_DIM,
  C_PAPER, C_INK, C_INK_DIM, C_PAPER_ACCENT, C_PAPER_CYAN,
  clamp, lerp, smoothstep, hash, easeOutCubic, easeOutExpo, easeInOutExpo,
  beatIndex, beatPulse, rgba, lerpColor, roundRect, samplePolyline,
  clearBg, drawRichBackdrop, drawTechGrid, drawSpeedLines, Camera3D,
  drawHollowToFillTitle, drawSmashWord, drawCurvedText, drawHeroLyric,
  drawTokenPromptUI, drawOdometer, drawPaperBlueprintBg,
  buildJaggedTearPath, clipTearHalf, strokeTearEdge,
  drawViewfinderChrome, findCodeSnippet, drawLyricCodeWindow,
  withCutRecoil, drawCutAccent,
} from './motionKit.js';

export function drawLossWellFunnel3D(ctx, t, opts = {}) {
  const {
    cx = W / 2, cy = H * 0.56, roll = 0, zoom = 1.0,
    camPitch = 0.62, spinSpeed = 0.35, accent = C_MAG, baseColor = C_CYAN, bass = 0,
  } = opts;
  const cam = new Camera3D({
    x: Math.sin(t * 0.4) * 0.6,
    y: 4.8 / zoom,
    z: 9.8 / zoom,
    pitch: -camPitch,
    yaw: Math.sin(t * 0.25) * 0.14,
    roll,
    fov: 880,
    cx, cy,
  });

  ctx.save();
  const rings = 18, segs = 64;
  for (let r = 1; r <= rings; r++) {
    const u = r / rings;
    const rad = lerp(0.28, 7.6, Math.pow(u, 1.38));
    const y = -4.2 * Math.exp(-rad * 0.62) + Math.sin(rad * 1.4 - t * 2.8) * (0.14 + bass * 0.16);
    const pts = [];
    for (let s = 0; s <= segs; s++) {
      const a = (s / segs) * Math.PI * 2 + t * spinSpeed * (1 - u * 0.65);
      const wobble = 1 + 0.08 * Math.sin(a * 4 + t * 1.5 + u * 5);
      pts.push([Math.cos(a) * rad * wobble, y, Math.sin(a) * rad * wobble]);
    }
    const isHot = r <= 5;
    ctx.strokeStyle = isHot
      ? lerpColor(accent, C_WHITE, (5 - r) / 5 * 0.65, 0.72 - u * 0.25)
      : rgba(baseColor, lerp(0.55, 0.16, u));
    ctx.lineWidth = isHot ? 2.2 : 1.2;
    cam.draw3DPolyline(ctx, pts, false);
  }
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2 + t * 0.12;
    const pts = [];
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      const rad = lerp(0.24, 7.8, Math.pow(u, 1.35));
      const y = -4.2 * Math.exp(-rad * 0.62) + Math.sin(rad * 1.4 - t * 2.8) * 0.12;
      pts.push([Math.cos(a) * rad, y, Math.sin(a) * rad]);
    }
    ctx.strokeStyle = rgba(k % 4 === 0 ? accent : baseColor, k % 4 === 0 ? 0.36 : 0.16);
    ctx.lineWidth = 1.05;
    cam.draw3DPolyline(ctx, pts, false);
  }
  const trailPts = [];
  const headU = ((t * 0.35) % 1);
  for (let i = 0; i <= 42; i++) {
    const u = i / 42;
    const ang = u * Math.PI * 5.2 - t * 1.1;
    const rad = lerp(6.6, 0.24, Math.pow(u, 0.85));
    const y = -4.2 * Math.exp(-rad * 0.62) + 0.08;
    const p = cam.project(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
    if (p.visible) trailPts.push({ ...p, u });
  }
  if (trailPts.length > 1) {
    ctx.strokeStyle = accent; ctx.lineWidth = 3.2; ctx.beginPath();
    trailPts.forEach((p, i) => { if (i === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy); });
    ctx.stroke();
    const sp = trailPts[Math.min(trailPts.length - 1, Math.floor(lerp(0.3, 0.99, headU) * trailPts.length))];
    const g = ctx.createRadialGradient(sp.sx, sp.sy, 2, sp.sx, sp.sy, 38);
    g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.28, rgba(accent, 0.92)); g.addColorStop(1, rgba(accent, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sp.sx, sp.sy, 38, 0, Math.PI * 2); ctx.fill();
  }
  const minPt = cam.project(0, -4.1, 0);
  if (minPt.visible) {
    ctx.strokeStyle = rgba(C_WHITE, 0.72); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(minPt.sx, minPt.sy, 10 + bass * 8, 0, Math.PI * 2); ctx.stroke();
    ctx.font = `700 13px ${MONO}`; ctx.textAlign = 'left'; ctx.fillStyle = '#FDA4AF';
    ctx.fillText('sharp minimum // generalizes poorly', minPt.sx + 20, minPt.sy + 4);
  }
  ctx.restore();
  return cam;
}

export function drawTransformerDive3D(ctx, t, opts = {}) {
  const {
    dir = 1, accent = C_MAG, baseColor = C_CYAN, isRoot = false, bass = 0,
    headline = '', subline = '',
  } = opts;
  const speed = 2.6 * dir;
  const camY = (t * speed) % 2.4;
  const cam = new Camera3D({
    x: Math.sin(t * 0.55) * 0.65,
    y: 0.45 * dir,
    z: 8.6,
    yaw: Math.sin(t * 0.4) * 0.16,
    pitch: dir > 0 ? 0.18 : -0.18,
    roll: Math.sin(t * 0.65) * 0.06,
    fov: 820,
  });

  ctx.save();
  const pTop = cam.project(0, 16, 0);
  const pBot = cam.project(0, -16, 0);
  if (pTop.visible && pBot.visible) {
    ctx.strokeStyle = rgba(accent, 0.28 + bass * 0.24); ctx.lineWidth = 22 + bass * 14;
    ctx.beginPath(); ctx.moveTo(pTop.sx, pTop.sy); ctx.lineTo(pBot.sx, pBot.sy); ctx.stroke();
    ctx.strokeStyle = C_WHITE; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(pTop.sx, pTop.sy); ctx.lineTo(pBot.sx, pBot.sy); ctx.stroke();
  }
  const slabs = [];
  for (let i = -4; i <= 5; i++) {
    const sy = i * 2.4 - camY;
    const dist = Math.abs(sy);
    if (dist > 12) continue;
    slabs.push({ sy, idx: ((i + Math.floor(t * speed / 2.4)) % 12 + 12) % 12 + 1, dist });
  }
  slabs.sort((a, b) => b.dist - a.dist);
  for (const sl of slabs) {
    const w = 3.55, d = 1.95;
    const alpha = clamp(1 - sl.dist / 12);
    const isHero = sl.dist < 1.35;
    cam.draw3DQuad(
      ctx,
      [-w, sl.sy, -d], [w, sl.sy, -d], [w, sl.sy, d], [-w, sl.sy, d],
      isHero ? rgba(accent, 0.16) : rgba(baseColor, 0.06 * alpha),
      isHero ? accent : rgba(baseColor, 0.58 * alpha),
      isHero ? 2.4 : 1.35
    );
    const center = cam.project(0, sl.sy, 0);
    for (const [cx, cz] of [[-w * 0.72, d * 0.5], [w * 0.72, d * 0.5], [-w * 0.5, -d * 0.6], [w * 0.5, -d * 0.6]]) {
      const cp = cam.project(cx, sl.sy, cz);
      if (cp.visible && center.visible) {
        ctx.strokeStyle = rgba(accent, (isHero ? 0.8 : 0.28) * alpha);
        ctx.lineWidth = isHero ? 2.2 : 1.0;
        ctx.beginPath(); ctx.moveTo(cp.sx, cp.sy); ctx.lineTo(center.sx, center.sy); ctx.stroke();
      }
    }
    cam.draw3DPlaneCanvas(
      ctx, [-w, sl.sy + 0.02, d], [w, sl.sy + 0.02, d], [-w, sl.sy - 0.56, d], 680, 48,
      (c) => {
        c.fillStyle = rgba(isHero ? accent : baseColor, (isHero ? 0.94 : 0.54) * alpha);
        c.font = `800 18px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'middle';
        c.fillText(`L.${String(sl.idx).padStart(2, '0')} // ATTN -> YOU`, 18, 24);
        c.textAlign = 'right'; c.fillStyle = rgba(C_WHITE, 0.78 * alpha);
        c.fillText('ADD & NORM · FFN', 662, 24);
      }
    );
    if (isHero && headline) {
      cam.draw3DPlaneCanvas(
        ctx, [-w * 1.15, sl.sy + 0.95, d + 0.12], [w * 1.15, sl.sy + 0.95, d + 0.12], [-w * 1.15, sl.sy - 0.35, d + 0.12], 960, 180,
        (c) => {
          drawHollowToFillTitle(c, headline, 480, 90, 1.0, { fontSize: 78, maxW: 920, isRoot, edgeColor: accent, chroma: 2.5 });
        }
      );
    }
  }
  ctx.restore();
  if (subline) {
    drawHeroLyric(ctx, subline, 0.8, { x: W / 2, y: 158, fontSize: 64, isRoot, prefix: false, style: 'hollow-fill', accent, scrim: true });
  }
}

export function drawDiracMesh3D(ctx, t, opts = {}) {
  const {
    cx = W / 2, cy = H * 0.54, yaw = 0.42 + t * 0.24, pitch = 0.44,
    peakSharp = 2.2, peakAmp = 4.0, fov = 860, bass = 0, kick = 0, accent = C_MAG,
  } = opts;
  const N = 28, half = 4.35;
  const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
  const camDist = 11.2;
  const proj = (x, y, z) => {
    const rx = x * cosY - z * sinY, rz = x * sinY + z * cosY;
    const ry = y * cosP - rz * sinP, dz = y * sinP + rz * cosP + camDist;
    const s = fov / Math.max(1.5, dz);
    return { sx: cx + rx * s, sy: cy - ry * s, z: dz, h: y };
  };
  const grid = [];
  const amp = peakAmp + bass * 0.8 + kick * 0.4;
  for (let i = 0; i <= N; i++) {
    const row = [];
    const gx = ((i / N) * 2 - 1) * half;
    for (let j = 0; j <= N; j++) {
      const gz = ((j / N) * 2 - 1) * half;
      const r2 = gx * gx + gz * gz, r = Math.sqrt(r2);
      const y = amp * Math.exp(-r2 * peakSharp) + Math.sin(r * 3.1 - t * 5.2) * (0.3 + bass * 0.24) * Math.exp(-r * 0.22) - 0.35 * Math.exp(-Math.pow(r - 1.55, 2) * 2.2);
      row.push(proj(gx, y, gz));
    }
    grid.push(row);
  }
  const quads = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const p0 = grid[i][j], p1 = grid[i + 1][j], p2 = grid[i + 1][j + 1], p3 = grid[i][j + 1];
    quads.push({ p0, p1, p2, p3, avgZ: (p0.z + p1.z + p2.z + p3.z) * 0.25, avgH: (p0.h + p1.h + p2.h + p3.h) * 0.25 });
  }
  quads.sort((a, b) => b.avgZ - a.avgZ);
  ctx.save();
  for (const q of quads) {
    const nh = clamp((q.avgH + 0.35) / 4.2);
    ctx.beginPath(); ctx.moveTo(q.p0.sx, q.p0.sy); ctx.lineTo(q.p1.sx, q.p1.sy); ctx.lineTo(q.p2.sx, q.p2.sy); ctx.lineTo(q.p3.sx, q.p3.sy); ctx.closePath();
    if (nh > 0.62) { const u = (nh - 0.62) / 0.38; ctx.fillStyle = lerpColor(accent, C_WHITE, u * 0.72, 0.38 + u * 0.34); ctx.strokeStyle = lerpColor(accent, C_WHITE, u * 0.85, 0.94); ctx.lineWidth = 1.4; }
    else if (nh > 0.22) { const u = (nh - 0.22) / 0.4; ctx.fillStyle = lerpColor('#0A2540', accent, u * 0.72, 0.24); ctx.strokeStyle = lerpColor(C_CYAN, accent, u * 0.85, 0.74); ctx.lineWidth = 1.1; }
    else { ctx.fillStyle = 'rgba(4,12,28,0.48)'; ctx.strokeStyle = 'rgba(34,211,238,0.34)'; ctx.lineWidth = 0.85; }
    ctx.fill(); ctx.stroke();
  }
  const apex = proj(0, amp, 0);
  const ag = ctx.createRadialGradient(apex.sx, apex.sy, 2, apex.sx, apex.sy, 68 + bass * 32);
  ag.addColorStop(0, 'rgba(255,248,252,1.0)'); ag.addColorStop(0.24, rgba(accent, 0.85)); ag.addColorStop(1, rgba(accent, 0));
  ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(apex.sx, apex.sy, 68 + bass * 32, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// ACT 01: INTRO (`0.0 – 16.5s`) — 8 Tight Micro-Shots!
// ---------------------------------------------------------------------------
function renderIntro(ctx, t, _sb, _lyric, audio) {
  const bass = audio?.bassPulse ?? 0;
  const bins = audio?.bins;
  const theme = t >= 9.4 ? 'climax' : 'cyber';
  drawRichBackdrop(ctx, t, audio, { theme });

  if (t < 2.0) {
    // Shot 1: Macro zoom onto `(0,0)` polar radar crosshair igniting
    withCutRecoil(ctx, t, (c) => {
      drawViewfinderChrome(c, 'COLD_BOOT // ORIGIN_IGNITION', 'SEED: 0x0000   W: NULL   118 BPM', t);
      c.save(); c.translate(W / 2, H / 2); c.scale(lerp(2.0, 1.55, t / 2.0), lerp(2.0, 1.55, t / 2.0));
      c.strokeStyle = rgba(C_CYAN, 0.55); c.lineWidth = 1.6;
      c.beginPath(); c.arc(0, 0, 150, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.arc(0, 0, 240, -t * 1.4, -t * 1.4 + Math.PI * 1.2); c.stroke();
      c.beginPath(); c.moveTo(-260, 0); c.lineTo(260, 0); c.moveTo(0, -260); c.lineTo(0, 260); c.stroke();
      const g = c.createRadialGradient(0, 0, 1, 0, 0, 48 + bass * 22);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.3, rgba(C_CYAN, 0.85)); g.addColorStop(1, rgba(C_CYAN, 0));
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 48 + bass * 22, 0, Math.PI * 2); c.fill();
      c.restore();
      const msg = '$ boot --mode=cold-start --seed=0';
      ctx.font = `700 22px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = C_CYAN;
      ctx.fillText(msg.slice(0, Math.max(1, Math.floor((t / 1.5) * msg.length))) + '_', W / 2, H - 150);
    });
  } else if (t < 4.0) {
    // Shot 2: Full Polar Radar wide sweep + pulsing blips
    const age = t - 2.0;
    withCutRecoil(ctx, age, (c) => {
      drawViewfinderChrome(c, 'COLD_BOOT // POLAR_RADAR', 'W = zeros(4096, 4096)   COORD: NULL', t);
      const cx = W / 2, cy = H / 2 + 12, maxR = 390, sweep = t * 2.2;
      for (let k = 1; k <= 4; k++) {
        c.strokeStyle = rgba(C_CYAN, k === 4 ? 0.55 : 0.24); c.lineWidth = k === 4 ? 2.2 : 1.1;
        c.beginPath(); c.arc(cx, cy, (maxR * k) / 4, 0, Math.PI * 2); c.stroke();
      }
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        c.strokeStyle = 'rgba(34,211,238,0.16)'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR); c.stroke();
      }
      for (let k = 0; k < 24; k++) {
        const a0 = sweep - (k / 24) * 1.1, a1 = sweep - ((k + 1) / 24) * 1.1;
        c.fillStyle = rgba(C_CYAN, (1 - k / 24) * 0.2);
        c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, maxR, a1, a0); c.closePath(); c.fill();
      }
      c.strokeStyle = C_ICE; c.lineWidth = 3;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(sweep) * maxR, cy + Math.sin(sweep) * maxR); c.stroke();
      for (let b = 0; b < 5; b++) {
        const ba = b * 1.25 + 0.4, br = 110 + (b * 62);
        c.fillStyle = b % 2 === 0 ? C_MAG : C_CYAN;
        c.beginPath(); c.arc(cx + Math.cos(ba) * br, cy + Math.sin(ba) * br, 6 + beatPulse(t) * 4, 0, Math.PI * 2); c.fill();
      }
    });
    drawCutAccent(ctx, age, { accent: C_CYAN });
  } else if (t < 5.8) {
    // Shot 3: Tensor Allocator Matrix Cut! (12×6 grid charging 0% -> 100%)
    const age = t - 4.0, prog = smoothstep(0, 1.5, age);
    withCutRecoil(ctx, age, (c) => {
      drawViewfinderChrome(c, 'TENSOR_ALLOC // W[4096,4096]', `ALLOCATED: ${Math.round(prog * 100)}%   DEVICE: CUDA:0`, t);
      const cols = 12, rows = 6, cw = 120, ch = 76, gx0 = (W - cols * cw) / 2, gy0 = 200;
      c.font = `700 20px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let r = 0; r < rows; r++) for (let col = 0; col < cols; col++) {
        const idx = r * cols + col;
        const lit = idx / (cols * rows) <= prog;
        const px = gx0 + col * cw + 6, py = gy0 + r * ch + 6;
        roundRect(c, px, py, cw - 12, ch - 12, 6);
        c.fillStyle = lit ? rgba(idx % 9 === 0 ? C_MAG : C_CYAN, 0.22) : 'rgba(15,23,42,0.52)'; c.fill();
        c.strokeStyle = lit ? (idx % 9 === 0 ? C_MAG : C_CYAN) : rgba(C_DIM, 0.45); c.lineWidth = lit ? 2 : 1; c.stroke();
        c.fillStyle = lit ? C_WHITE : '#475569';
        c.fillText(lit ? '0.00' : '----', px + (cw - 12) / 2, py + (ch - 12) / 2);
      }
      roundRect(c, gx0, 710, cols * cw, 22, 6); c.fillStyle = 'rgba(15,23,42,0.85)'; c.fill();
      roundRect(c, gx0, 710, Math.max(12, cols * cw * prog), 22, 6); c.fillStyle = lerpColor(C_CYAN, C_MAG, prog); c.fill();
      c.font = `800 24px ${MONO}`; c.fillStyle = C_ICE;
      c.fillText(`ALLOCATING PRIOR SPACE...  ${Math.round(prog * 100)}%`, W / 2, 775);
    });
    drawCutAccent(ctx, age, { accent: C_CYAN });
  } else if (t < 7.6) {
    // Shot 4: Dual-channel live neon oscilloscope wide wave
    const age = t - 5.8;
    withCutRecoil(ctx, age, (c) => {
      drawViewfinderChrome(c, 'SIGNAL_PROBE // DUAL_OSC', 'CH1: 118 Hz   CH2: ACID_303', t);
      for (let ch = 0; ch < 2; ch++) {
        c.strokeStyle = ch === 0 ? C_CYAN : C_MAG; c.lineWidth = ch === 0 ? 3.5 : 2.5; c.beginPath();
        for (let i = 0; i <= 180; i++) {
          const u = i / 180;
          const bin = bins ? bins[Math.min(bins.length - 1, Math.floor(u * bins.length))] : 0.4;
          const y = H / 2 + Math.sin(u * Math.PI) * (Math.sin(u * (ch === 0 ? 22 : 34) - t * (ch === 0 ? 6 : 4.5)) * (80 + bass * 90 + bin * 110));
          if (i === 0) c.moveTo(60 + u * (W - 120), y); else c.lineTo(60 + u * (W - 120), y);
        }
        c.stroke();
      }
    });
    drawCutAccent(ctx, age, { accent: C_MAG });
  } else if (t < 9.4) {
    // Shot 5: Oscilloscope Macro Zoom tracking spark head!
    const age = t - 7.6;
    withCutRecoil(ctx, age, (c) => {
      drawViewfinderChrome(c, 'SIGNAL_MACRO // SPARK_LOCK', 'GAIN: +18 dB   PHASE_LOCKED', t);
      const sx = lerp(340, W - 340, age / 1.8);
      const sy = H / 2 + Math.sin(t * 9.5) * 140;
      c.save(); c.translate(W / 2 - (sx - W / 2) * 0.25, H / 2 - (sy - H / 2) * 0.22); c.scale(1.65, 1.65); c.translate(-W / 2, -H / 2);
      c.strokeStyle = C_CYAN; c.lineWidth = 4; c.beginPath();
      for (let i = 0; i <= 120; i++) {
        const x = lerp(120, W - 120, i / 120);
        const y = H / 2 + Math.sin((x - sx) * 0.025 + t * 5) * 110 * Math.exp(-Math.pow((x - sx) / 480, 2));
        if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
      const g = c.createRadialGradient(sx, H / 2, 2, sx, H / 2, 56 + bass * 30);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.3, rgba(C_MAG, 0.92)); g.addColorStop(1, rgba(C_MAG, 0));
      c.fillStyle = g; c.beginPath(); c.arc(sx, H / 2, 56 + bass * 30, 0, Math.PI * 2); c.fill();
      c.restore();
    });
    drawCutAccent(ctx, age, { accent: C_CYAN });
  } else if (t < 11.45) {
    // Shot 6: 4-BEAT RAPID FLASH MONTAGE!
    const bLocal = Math.min(3, Math.floor((t - 9.4) / BEAT_SEC));
    const bAge = (t - 9.4) - bLocal * BEAT_SEC;
    const cards = [
      { word: '0x0000', sub: 'NULL_POINTER', col: C_CYAN },
      { word: 'T = 0.00', sub: 'ARGMAX_LOCKED', col: C_MAG },
      { word: 'δ(x-YOU)', sub: 'DIRAC_SPIKE', col: C_VIO },
      { word: 'UID=0?', sub: 'ESCALATION_PENDING', col: C_ROSE },
    ];
    const cd = cards[bLocal];
    drawSpeedLines(ctx, t, { count: 44, alpha: 0.35, color: cd.col, accent: C_WHITE });
    drawSmashWord(ctx, cd.word, W / 2, H * 0.46, bAge, { fontSize: 196, prefix: false, fontFamily: MONO, accent: cd.col, kick: beatPulse(t) });
    ctx.font = `800 28px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = cd.col;
    ctx.fillText(`// ${cd.sub}`, W / 2, H * 0.68);
    drawCutAccent(ctx, bAge, { accent: cd.col, strength: 1.4 });
  } else if (t < 13.6) {
    // Shot 7: Hollow wireframe `$ OVERFITTING` sweeping left -> right
    const age = t - 11.45, fill = smoothstep(0.1, 1.9, age);
    drawSpeedLines(ctx, t, { count: 30, alpha: 0.22 + bass * 0.16 });
    drawViewfinderChrome(ctx, 'ALBUM 《臆断》 // TRACK 05', 'PSYCHEDELIC ELECTRONICA · 118 BPM', t);
    drawHollowToFillTitle(ctx, 'OVERFITTING', W / 2, H * 0.46, fill, {
      fontSize: 192, maxW: W - 160, fontFamily: FONT_EN, tracking: 12, edgeColor: C_MAG, chroma: 3.5, lineWidth: 3.4,
    });
    drawCutAccent(ctx, age, { accent: C_MAG });
  } else {
    // Shot 8: Solid `$ OVERFITTING` + `过拟合` slam zooming into Verse 1!
    const age = t - 13.6, zoom = lerp(1.0, 1.12, easeInOutExpo(clamp(age / 2.9)));
    drawSpeedLines(ctx, t, { count: 38, alpha: 0.28 + bass * 0.2, color: C_MAG, accent: C_CYAN });
    drawViewfinderChrome(ctx, 'ALBUM 《臆断》 // TRACK 05', 'A MINOR · ACID 303 · OVERFITTING', t);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
    drawHollowToFillTitle(ctx, 'OVERFITTING', W / 2, H * 0.40, 1.0, {
      fontSize: 186, maxW: W - 180, fontFamily: FONT_EN, tracking: 12, edgeColor: C_MAG, chroma: 3.2 + beatPulse(t) * 2.5,
    });
    drawSmashWord(ctx, '过拟合', W / 2, H * 0.60, age, {
      fontSize: 128, prefix: false, fillColor: C_ICE, accent: C_MAG, tracking: 32, kick: bass,
    });
    ctx.restore();
    drawCutAccent(ctx, age, { accent: C_CYAN });
  }
}

// ---------------------------------------------------------------------------
// ACT 02: VERSE 1A (`16.5 – 24.6s`) — 4 Tight 2s Micro-Shots!
// ---------------------------------------------------------------------------
function renderV1Boot(ctx, t, _sb, lyric, audio) {
  const bass = audio?.bassPulse ?? 0;
  const age = Math.max(0, t - (lyric?.current?.time ?? 16.7));
  drawRichBackdrop(ctx, t, audio, { theme: 'cyber' });

  const drawGridBase = (cam) => {
    for (let i = -8; i <= 8; i++) cam.draw3DLine(ctx, [i * 1.2, -1.8, -14], [i * 1.2, -1.8, 8], rgba(C_CYAN, i === 0 ? 0.56 : 0.2), i === 0 ? 2 : 1);
    for (let z = -14; z <= 8; z += 1.4) {
      const zs = z + ((t * 1.4) % 1.4);
      cam.draw3DLine(ctx, [-9.6, -1.8, zs], [9.6, -1.8, zs], rgba(C_CYAN, 0.2), 1);
    }
    const orig = cam.project(0, -1.8, -1.5);
    if (orig.visible) {
      const og = ctx.createRadialGradient(orig.sx, orig.sy, 2, orig.sx, orig.sy, 62 + bass * 28);
      og.addColorStop(0, '#FFFFFF'); og.addColorStop(0.28, rgba(C_MAG, 0.88)); og.addColorStop(1, rgba(C_MAG, 0));
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(orig.sx, orig.sy, 62 + bass * 28, 0, Math.PI * 2); ctx.fill();
    }
    return orig;
  };

  if (t < 18.5) {
    // Shot 1: Wide 3D grid + oscilloscope curve lyric `$ 冷启动那一夜`
    const cam = new Camera3D({ x: Math.sin(t * 0.4) * 1.2, y: 2.8, z: 10.5, pitch: -0.34, yaw: Math.sin(t * 0.3) * 0.14, fov: 860 });
    drawGridBase(cam);
    drawViewfinderChrome(ctx, 'COLD_BOOT // ZERO_TENSOR', 'POS: NULL   PRIOR: PENDING', t);
    const curvePt = (u) => ({
      x: 130 + u * 1660,
      y: 360 + Math.sin(u * 6.2 - t * 2.1) * (58 + bass * 28),
      angle: Math.atan(Math.cos(u * 6.2 - t * 2.1) * (58 + bass * 28) * 6.2 / 1660),
    });
    ctx.strokeStyle = C_CYAN; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i <= 100; i++) { const pt = curvePt(i / 100); if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); }
    ctx.stroke();
    drawCurvedText(ctx, '冷启动那一夜', (u) => { const pt = curvePt(u); return { x: pt.x, y: pt.y - 46, angle: pt.angle }; }, {
      fontSize: 68, revealU: easeOutCubic(age / 0.8), uStart: 0.14, uEnd: 0.56, hollowColor: rgba(C_CYAN, 0.38), sparkColor: C_MAG,
    });
    drawLyricCodeWindow(ctx, 76, 560, 560, findCodeSnippet('冷启动'), age, { slideDir: 'left' });
  } else if (t < 20.65) {
    // Shot 2: Low-angle fast camera dive straight into origin `(0,0,0)`!
    const sAge = t - 18.5;
    withCutRecoil(ctx, sAge, () => {
      const cam = new Camera3D({ x: Math.sin(t * 0.8) * 0.5, y: lerp(1.9, 0.65, sAge / 2.15), z: lerp(8.5, 4.2, sAge / 2.15), pitch: -0.22, fov: 920 });
      const orig = drawGridBase(cam);
      if (orig.visible) {
        ctx.font = `800 18px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = C_ICE;
        ctx.fillText('origin(0, 0, 0) // NO_COORDS', orig.sx, orig.sy - 56);
        // Animated X/Y/Z axis calipers
        cam.draw3DLine(ctx, [-2.4, -1.8, -1.5], [2.4, -1.8, -1.5], C_CYAN, 3);
        cam.draw3DLine(ctx, [0, -1.8, -1.5], [0, 1.4, -1.5], C_MAG, 3);
      }
      drawViewfinderChrome(ctx, 'ORIGIN_DIVE // NO_COORDS', 'RANK: 0   EMBED: UNDEFINED', t);
      drawHeroLyric(ctx, '我的权重还没有坐标', sAge, { x: W / 2, y: 785, fontSize: 78, prefix: false, style: 'slam', accent: C_MAG, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  } else if (t < 22.55) {
    // Shot 3: 3D tilted `$ cat you.cfg` slab right + `$ 你留下一份配置` left
    const sAge = t - 20.65, pop = easeOutExpo(clamp(sAge / 0.42));
    const cam = new Camera3D({ x: 0, y: 2.4, z: 10.0, pitch: -0.28, fov: 860 });
    drawGridBase(cam);
    drawViewfinderChrome(ctx, 'CONFIG_LOAD // YOU.CFG', 'PRIOR: BINDING...', t);
    cam.draw3DPlaneCanvas(
      ctx,
      [0.55 + (1 - pop) * 2.4, 2.25, 0.70],
      [6.95 + (1 - pop) * 2.4, 2.25, -0.35],
      [0.55 + (1 - pop) * 2.4, -1.05, 0.70],
      680, 350,
      (c) => {
        c.save();
        roundRect(c, 0, 0, 680, 350, 14);
        c.clip();
        c.fillStyle = 'rgba(5,12,26,0.94)';
        c.fillRect(0, 0, 680, 350);

        // Header bar clipped cleanly inside rounded corners
        c.fillStyle = 'rgba(34,211,238,0.14)';
        c.fillRect(0, 0, 680, 52);
        c.strokeStyle = rgba(C_CYAN, 0.45);
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(0, 52);
        c.lineTo(680, 52);
        c.stroke();

        // 3 terminal window dots
        [[24, C_MAG], [42, C_CYAN], [60, C_VIO]].forEach(([dx, dotCol]) => {
          c.fillStyle = dotCol;
          c.beginPath();
          c.arc(dx, 26, 5.5, 0, Math.PI * 2);
          c.fill();
        });

        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.font = `800 18px ${MONO}`;
        c.fillStyle = C_CYAN;
        c.fillText('$ cat you.cfg', 82, 26);

        c.textAlign = 'right';
        c.font = `600 14px ${MONO}`;
        c.fillStyle = rgba(C_ICE, 0.65);
        c.fillText('YAML · 4L', 654, 26);

        const rows = [
          ['prior:', '"you"', C_MAG, false],
          ['greeting:', '"hello"', C_ICE, false],
          ['weight_init:', 'LOCK_TO_YOU', C_WHITE, true],
          ['status:', 'INITIALIZED', C_CYAN, false],
        ];
        rows.forEach(([k, v, col, active], i) => {
          const ly = 104 + i * 64;
          if (active) {
            c.fillStyle = rgba(C_MAG, 0.12);
            c.fillRect(0, ly - 24, 680, 48);
            c.fillStyle = C_MAG;
            c.fillRect(0, ly - 24, 4, 48);
          }
          c.textAlign = 'left';
          c.font = `600 16px ${MONO}`;
          c.fillStyle = '#475569';
          c.fillText(`0${i + 1}`, 28, ly);

          c.font = `700 22px ${MONO}`;
          c.fillStyle = '#94A3B8';
          c.fillText(k, 72, ly);

          c.font = `800 26px ${MONO}`;
          c.fillStyle = col;
          c.fillText(v, 296, ly);
        });
        c.restore();

        // Crisp outer rounded border
        roundRect(c, 0, 0, 680, 350, 14);
        c.strokeStyle = C_CYAN;
        c.lineWidth = 3;
        c.stroke();
      }
    );
    drawHeroLyric(ctx, '你留下一份配置', sAge, { x: 96, y: 400, align: 'left', maxW: 920, fontSize: 78, style: 'hollow-fill', accent: C_CYAN, subTag: 'PRIOR_BOUND' });
    drawLyricCodeWindow(ctx, 96, 635, 540, findCodeSnippet('配置'), sAge, { slideDir: 'up' });
    drawCutAccent(ctx, sAge, { accent: C_CYAN });
  } else {
    // Shot 4: Macro Zoom into `greeting: "hello"` banner + `像一句轻声问好`!
    const sAge = t - 22.55;
    withCutRecoil(ctx, sAge, () => {
      drawViewfinderChrome(ctx, 'GREETING_DECODED // HELLO', 'CFG_LINE 02   SENTIMENT: WARM', t);
      roundRect(ctx, 290, 215, 1340, 270, 18);
      ctx.fillStyle = 'rgba(6,16,34,0.88)'; ctx.fill();
      ctx.strokeStyle = rgba(C_CYAN, 0.78); ctx.lineWidth = 3; ctx.stroke();
      ctx.font = `700 22px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = C_ICE;
      ctx.fillText('you.cfg  //  LINE 02', W / 2, 275);
      drawSmashWord(ctx, 'greeting: "hello"', W / 2, 378, sAge, { fontSize: 98, prefix: false, fontFamily: MONO, accent: C_MAG, kick: bass });
      drawHeroLyric(ctx, '像一句轻声问好', sAge, { x: W / 2, y: 690, fontSize: 82, prefix: false, style: 'type', accent: C_MAG, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  }
}

// ---------------------------------------------------------------------------
// ACT 03: VERSE 1B (`24.6 – 35.5s`) — 6 Tight Micro-Shots!
// ---------------------------------------------------------------------------
function renderV1Cpu(ctx, t, _sb, lyric, audio) {
  drawRichBackdrop(ctx, t, audio, { theme: 'cyber' });
  const bIdx = beatIndex(t), pulse = beatPulse(t, 2.8), bass = audio?.bassPulse ?? 0;
  const age = Math.max(0, t - (lyric?.current?.time ?? 24.85));

  const names = [
    { code: '01', en: 'FETCH', cn: '取指', desc: 'IR <- MEM[PC++]', col: C_CYAN },
    { code: '02', en: 'DECODE', cn: '译码', desc: 'op, arg <- IR', col: C_VIO },
    { code: '03', en: 'EXECUTE', cn: '执行', desc: 'ALU(op) -> NULL', col: C_MAG },
  ];

  if (t < 26.4) {
    // Shot 1: 3 rapid 1-beat chambers (`取指` -> `译码` -> `执行`)
    const localBeat = clamp(Math.floor((t - 24.85) / BEAT_SEC), 0, 2);
    const st = names[localBeat], stAge = Math.max(0, (t - 24.85) % BEAT_SEC);
    drawViewfinderChrome(ctx, 'CPU_PIPELINE // 118_BPM_LOCK', `STAGE ${st.code}   PC: 0x${((bIdx * 4) % 256).toString(16).toUpperCase().padStart(2, '0')}`, t);
    drawSpeedLines(ctx, t, { count: 26, alpha: 0.28, dir: 'horizontal', color: st.col });
    drawSmashWord(ctx, st.en, W / 2, H * 0.36, stAge, { fontSize: 236, prefix: false, accent: st.col, fontFamily: FONT_EN, tracking: 16, kick: pulse });
    drawHeroLyric(ctx, st.cn, stAge, { x: W / 2, y: H * 0.63, fontSize: 120, accent: st.col, style: 'slam', subTag: `STAGE ${st.code} // ${st.desc}` });
    drawCutAccent(ctx, stAge, { accent: st.col });
  } else if (t < 28.7) {
    // Shot 2: Wide 3-chamber synchronized firing + mechanical PC odometer
    const sAge = t - 26.4, stageIdx = ((bIdx % 3) + 3) % 3;
    withCutRecoil(ctx, sAge, () => {
      drawViewfinderChrome(ctx, 'CPU_PIPELINE // SYNC_CYCLE', `CLK: 118 BPM   PC: 0x${((bIdx * 4) % 65536).toString(16).toUpperCase().padStart(4, '0')}`, t);
      const bw = 460, bh = 230, gap = 75, sx0 = (W - (3 * bw + 2 * gap)) / 2, by = 185;
      ctx.strokeStyle = rgba(C_CYAN, 0.38); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(80, by + bh / 2); ctx.lineTo(W - 80, by + bh / 2); ctx.stroke();
      const px0 = 80 + (((t * 1.9) % 1) * (W - 160));
      ctx.fillStyle = C_MAG; ctx.fillRect(px0 - 38, by + bh / 2 - 6, 76, 12);
      names.forEach((st, i) => {
        const px = sx0 + i * (bw + gap), on = i === stageIdx, popY = on ? -14 * pulse : 0;
        roundRect(ctx, px, by + popY, bw, bh, 14);
        ctx.fillStyle = on ? rgba(st.col, 0.22) : 'rgba(6,12,24,0.88)'; ctx.fill();
        ctx.strokeStyle = on ? st.col : rgba(C_DIM, 0.55); ctx.lineWidth = on ? 3.2 : 1.6; ctx.stroke();
        ctx.font = `700 18px ${MONO}`; ctx.textAlign = 'left'; ctx.fillStyle = on ? C_WHITE : '#64748B';
        ctx.fillText(`STAGE ${st.code} · ${st.cn}`, px + 28, by + popY + 40);
        ctx.font = `900 58px ${FONT_EN}`; ctx.fillStyle = on ? C_WHITE : '#64748B';
        ctx.fillText(st.en, px + 28, by + popY + 118);
        ctx.font = `600 18px ${MONO}`; ctx.fillStyle = on ? C_ICE : '#475569';
        ctx.fillText(st.desc, px + 28, by + popY + 182);
      });
      drawOdometer(ctx, (t - 24.6) * 44, 5, 420, 610, { digitW: 68, digitH: 96, fontSize: 58, accent: C_CYAN, prefixText: 'PC', label: 'PROGRAM COUNTER' });
      drawLyricCodeWindow(ctx, 1280, 505, 560, findCodeSnippet('取指'), age, { slideDir: 'right' });
      drawHeroLyric(ctx, '我一拍一拍地跑', age, { x: W / 2, y: 825, fontSize: 72, style: 'hollow-fill', accent: C_MAG, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_CYAN });
  } else if (t < 31.35) {
    // Shot 3: Isometric 3D CPU Data-Bus Pan tracking luminous packets!
    const sAge = t - 28.7;
    withCutRecoil(ctx, sAge, () => {
      drawViewfinderChrome(ctx, 'ALU_BUS // ISOMETRIC_TRACE', 'CYCLES/BEAT: 1   IRQ_WAIT: 0', t);
      const cam = new Camera3D({ x: Math.sin(t * 0.9) * 1.6, y: 4.2, z: 8.6, pitch: -0.45, yaw: Math.sin(t * 0.5) * 0.25, fov: 880 });
      cam.draw3DPlaneCanvas(ctx, [-7.2, 0, -3.5], [7.2, 0, -3.5], [-7.2, 0, 3.5], 1200, 520, (c) => {
        roundRect(c, 0, 0, 1200, 520, 16); c.fillStyle = 'rgba(6,14,30,0.9)'; c.fill();
        c.strokeStyle = C_CYAN; c.lineWidth = 4; c.stroke();
        // 4 parallel high-speed data bus lanes
        for (let l = 0; l < 4; l++) {
          const ly = 96 + l * 108;
          c.strokeStyle = rgba(l % 2 === 0 ? C_CYAN : C_MAG, 0.45); c.lineWidth = 4;
          c.beginPath(); c.moveTo(40, ly); c.lineTo(1160, ly); c.stroke();
          for (let p = 0; p < 3; p++) {
            const px = ((t * (540 + l * 120) + p * 380) % 1120) + 40;
            c.fillStyle = l % 2 === 0 ? C_ICE : C_MAG;
            c.fillRect(px - 42, ly - 10, 84, 20);
          }
          c.font = `800 20px ${MONO}`; c.fillStyle = C_WHITE;
          c.fillText(`BUS_0${l} [0x${((bIdx + l) * 16).toString(16).toUpperCase().padStart(4, '0')}]`, 52, ly - 24);
        }
      });
      drawHeroLyric(ctx, '我一拍一拍地跑', sAge, { x: W / 2, y: 785, fontSize: 82, style: 'slam', accent: C_CYAN, kick: pulse, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  } else if (t < 33.4) {
    // Shot 4: Tight macro on marching `CLK 118 Hz` square wave
    const sAge = t - 31.35;
    withCutRecoil(ctx, sAge, () => {
      drawViewfinderChrome(ctx, 'CLOCK_SOURCE // UNSTOPPABLE', 'FREQ: 118 BPM   DUTY: 50%', t);
      const x0 = 120, x1 = W - 120, clkY = 440, cycles = 8, cw = (x1 - x0) / cycles, shift = ((t * 2.2) % 1) * cw;
      ctx.strokeStyle = C_CYAN; ctx.lineWidth = 5; ctx.beginPath();
      for (let i = -1; i <= cycles; i++) {
        const bx = x0 + i * cw - shift;
        const a = clamp(bx, x0, x1), m = clamp(bx + cw * 0.5, x0, x1), b = clamp(bx + cw, x0, x1);
        if (i === -1) ctx.moveTo(a, clkY + 95);
        ctx.lineTo(a, clkY - 95); ctx.lineTo(m, clkY - 95); ctx.lineTo(m, clkY + 95); ctx.lineTo(b, clkY + 95);
      }
      ctx.stroke();
      drawHeroLyric(ctx, '时钟没有停过', sAge, { x: 140, y: 195, align: 'left', fontSize: 78, style: 'hollow-fill', accent: C_CYAN });
    });
    drawCutAccent(ctx, sAge, { accent: C_CYAN });
  } else {
    // Shot 5: Full-width IRQ TIMEOUT alarm monitor!
    const sAge = t - 33.4;
    withCutRecoil(ctx, sAge, () => {
      drawViewfinderChrome(ctx, 'IRQ_CONTROLLER // TIMEOUT', 'SIGNAL: NULL   WAIT: ∞', t);
      // Pulsing crimson border warning stripes
      const blink = 0.5 + 0.5 * Math.sin(t * 14);
      ctx.strokeStyle = rgba(C_MAG, 0.35 + blink * 0.55); ctx.lineWidth = 6;
      roundRect(ctx, 130, 210, W - 260, 320, 16); ctx.stroke();
      ctx.strokeStyle = C_MAG; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(170, 370); ctx.lineTo(W - 170, 370); ctx.stroke();
      const px = lerp(190, W - 190, clamp(sAge / 2.1));
      const dg = ctx.createRadialGradient(px, 370, 2, px, 370, 38 + bass * 20);
      dg.addColorStop(0, '#FFFFFF'); dg.addColorStop(0.35, rgba(C_MAG, 0.92)); dg.addColorStop(1, rgba(C_MAG, 0));
      ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(px, 370, 38 + bass * 20, 0, Math.PI * 2); ctx.fill();
      ctx.font = `900 32px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = C_ROSE;
      ctx.fillText('⚠  IRQ_PENDING(FROM_YOU)  ==  FALSE  [TIMEOUT]', W / 2, 285);
      drawHeroLyric(ctx, '你的中断请求 再没来过', sAge, { x: W / 2, y: 700, maxW: 1500, fontSize: 78, style: 'slam', accent: C_MAG, scrim: true });
      drawLyricCodeWindow(ctx, 130, 790, 560, findCodeSnippet('中断请求'), sAge, { slideDir: 'left' });
    });
    drawCutAccent(ctx, sAge, { accent: C_ROSE, strength: 1.2 });
  }
}

// ---------------------------------------------------------------------------
// ACT 04: VERSE 1C (`35.5 – 48.0s`) — Archival Blueprint -> Zoom -> RIP -> Loop -> Hex Drain!
// ---------------------------------------------------------------------------
function drawVonNeumannPaper(ctx, t, text, age, opts = {}) {
  const { zoom = 1.0, critical = false } = opts;
  drawPaperBlueprintBg(ctx, t, {
    headerLeft: 'APPENDIX A // VON NEUMANN ARCHITECTURE',
    headerSub: critical ? 'ALERT: SHARED_BUS CRITICAL' : 'SHARED MEMORY · 0x0000–0x00FF',
  });
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
  drawHeroLyric(ctx, text || '指令和数据 住在同一片内存', age, {
    x: 96, y: 170, align: 'left', maxW: 1520, fontSize: 78, darkInk: true, style: 'hollow-fill', accent: C_PAPER_ACCENT, fillDur: 0.7,
  });
  const bx1 = 150, bx2 = 640, bx3 = 1130, by = 320, bw = 390, bh = 250;
  ctx.strokeStyle = critical ? C_PAPER_ACCENT : C_INK; ctx.lineWidth = critical ? 5 : 3.2;
  ctx.beginPath(); ctx.moveTo(bx1 + bw, by + bh / 2); ctx.lineTo(bx2, by + bh / 2); ctx.moveTo(bx2 + bw, by + bh / 2); ctx.lineTo(bx3, by + bh / 2); ctx.stroke();
  const pktX = lerp(bx1 + bw, bx3, (t * 1.1) % 1);
  ctx.fillStyle = C_PAPER_ACCENT; ctx.fillRect(pktX - 18, by + bh / 2 - 9, 36, 18);
  const drawBlock = (x, title, sub, items, borderCol) => {
    ctx.fillStyle = '#FCFBF7'; ctx.fillRect(x, by, bw, bh);
    ctx.strokeStyle = borderCol; ctx.lineWidth = 3.2; ctx.strokeRect(x, by, bw, bh);
    ctx.fillStyle = borderCol; ctx.fillRect(x, by, bw, 46);
    ctx.font = `800 18px ${MONO}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FCFBF7';
    ctx.fillText(title, x + 20, by + 23);
    ctx.font = `700 16px ${MONO}`; ctx.fillStyle = C_INK_DIM; ctx.fillText(sub, x + 20, by + 84);
    items.forEach((it, idx) => { ctx.font = `700 22px ${MONO}`; ctx.fillStyle = idx === 1 ? C_PAPER_ACCENT : C_INK; ctx.fillText(it, x + 20, by + 136 + idx * 46); });
  };
  drawBlock(bx1, 'CPU // CONTROL UNIT', 'FETCH · DECODE · PC++', ['IR: 0x4889E5', 'EXEC -> LOOP'], C_INK);
  drawBlock(bx2, 'SHARED MEMORY', 'SAME ADDRESS SPACE', ['CODE [0x00–0x7F]', 'DATA [0x80–0xFF]  <YOU>'], C_PAPER_CYAN);
  drawBlock(bx3, 'DATA SEGMENT', 'ALLOCATED @ 0x0080', ['0x80: PRIOR_YOU', '0xFF: EOF'], C_PAPER_ACCENT);
  ctx.save(); ctx.translate(1540, 775); ctx.rotate(-0.08);
  ctx.strokeStyle = C_PAPER_ACCENT; ctx.lineWidth = 4.5; ctx.strokeRect(-190, -48, 380, 96);
  ctx.font = `900 30px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C_PAPER_ACCENT;
  ctx.fillText(critical ? 'SHARED_BUS: CRITICAL' : 'SHARED_BUS: OK', 0, 0);
  ctx.restore();
  drawLyricCodeWindow(ctx, 150, 665, 590, findCodeSnippet('同一片内存'), age, { lightMode: true, slideDir: 'left' });
  ctx.restore();
}

function renderV1VonNeumann(ctx, t, _sb, lyric, audio) {
  const age = Math.max(0, t - (lyric?.current?.time ?? 35.8));
  const bass = audio?.bassPulse ?? 0;

  if (t < 37.4) {
    drawVonNeumannPaper(ctx, t, lyric?.current?.text || '指令和数据 住在同一片内存', age, { zoom: lerp(1.0, 1.04, (t - 35.5) / 1.9) });
    return;
  }
  if (t < 39.4) {
    const sAge = t - 37.4;
    drawVonNeumannPaper(ctx, t, '指令和数据 住在同一片内存', age, { zoom: lerp(1.04, 1.24, easeOutCubic(sAge / 1.8)), critical: true });
    return;
  }

  // Dark textured void underneath!
  drawRichBackdrop(ctx, t, audio, { theme: 'void' });

  if (t < 44.6) {
    const sAge = t - 39.4;
    drawViewfinderChrome(ctx, 'EMPTY_LOOP // DATA_EXTRACTED', 'DATA_SEG: 0x0000 [NULL]   JMP L_SPIN: ∞', t);
    const lcx = W * 0.50, lcy = H * 0.44, spin = t * 5.6;
    for (let k = 0; k < 3; k++) {
      const r = 148 + k * 42 + bass * 18;
      ctx.strokeStyle = k === 0 ? C_CYAN : k === 1 ? C_MAG : rgba(C_VIO, 0.5); ctx.lineWidth = k === 0 ? 4.2 : 2.4;
      ctx.beginPath(); ctx.arc(lcx, lcy, r, spin * (k % 2 === 0 ? 1 : -1.2), spin * (k % 2 === 0 ? 1 : -1.2) + Math.PI * 1.45); ctx.stroke();
    }
    ctx.font = `900 42px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = C_WHITE; ctx.fillText('JMP L_SPIN', lcx, lcy - 18);
    ctx.font = `700 18px ${MONO}`; ctx.fillStyle = C_MAG; ctx.fillText('RAX <- [0x0000]  // NULL', lcx, lcy + 26);
    drawHeroLyric(ctx, '指令还在 原地空跑', Math.max(0, sAge - 0.5), { x: lcx, y: 785, fontSize: 78, style: 'slam', accent: C_MAG, scrim: true });
    drawLyricCodeWindow(ctx, 1280, 520, 560, findCodeSnippet('原地空跑'), sAge, { slideDir: 'right' });

    const ripProg = easeInOutExpo(clamp(sAge / 2.2));
    if (ripProg < 0.995) {
      const pts = buildJaggedTearPath(980, 1080, 11.7, 26);
      const drawHalf = (side, ox, oy, rot, slashData) => {
        ctx.save(); ctx.translate(ox, oy); ctx.rotate(rot); clipTearHalf(ctx, pts, side);
        drawVonNeumannPaper(ctx, t, '你抽走了数据', age, { critical: true });
        if (slashData) {
          ctx.strokeStyle = C_PAPER_ACCENT; ctx.lineWidth = 10; ctx.beginPath();
          ctx.moveTo(1110, 300); ctx.lineTo(1540, 590); ctx.moveTo(1540, 300); ctx.lineTo(1110, 590); ctx.stroke();
        }
        strokeTearEdge(ctx, pts, side === 'left' ? 1 : -1); ctx.restore();
      };
      drawHalf('left', -ripProg * 1180, ripProg * 80, -ripProg * 0.14, false);
      drawHalf('right', ripProg * 1180, -ripProg * 110, ripProg * 0.18, true);
    }
  } else {
    // Shot 5 (`44.6 – 48.0s`): Live Hex Memory Drain Dive!
    const sAge = t - 44.6, drain = smoothstep(0, 2.8, sAge);
    withCutRecoil(ctx, sAge, () => {
      drawViewfinderChrome(ctx, 'HEX_DUMP // MEMORY_DRAIN', `INTEGRITY: ${Math.round((1 - drain) * 100)}%   IDLE_LOOP: ∞`, t);
      const gx0 = 160, gy0 = 180, cw = 96, ch = 52;
      ctx.font = `700 22px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const spinRow = Math.floor(t * 9) % 4;
      for (let r = 0; r < 8; r++) {
        const isData = r >= 4;
        ctx.fillStyle = isData ? C_MAG : C_CYAN;
        ctx.fillText(`0x${(r * 16).toString(16).toUpperCase().padStart(4, '0')}`, gx0 - 54, gy0 + r * ch + 20);
        for (let col = 0; col < 16; col++) {
          const seed = hash(r * 31 + col * 17);
          const zeroed = isData && seed < drain;
          const val = zeroed ? '00' : Math.floor(seed * 255).toString(16).toUpperCase().padStart(2, '0');
          const hi = !isData && r === spinRow && col === (Math.floor(t * 16) % 16);
          if (hi) { ctx.fillStyle = C_CYAN; ctx.fillRect(gx0 + col * cw - 24, gy0 + r * ch + 2, 48, 36); ctx.fillStyle = C_BG; }
          else ctx.fillStyle = zeroed ? 'rgba(71,85,105,0.45)' : isData ? C_VIO : C_ICE;
          ctx.fillText(val, gx0 + col * cw, gy0 + r * ch + 20);
        }
      }
      ctx.strokeStyle = rgba(C_MAG, 0.7); ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(gx0 - 90, gy0 + 4 * ch - 4); ctx.lineTo(gx0 + 16 * cw, gy0 + 4 * ch - 4); ctx.stroke(); ctx.setLineDash([]);
      drawHeroLyric(ctx, '原地空跑 // NULL', sAge, { x: W / 2, y: 745, fontSize: 82, style: 'slam', accent: C_MAG, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_CYAN });
  }
}

// ---------------------------------------------------------------------------
// ACT 05: PRE-CHORUS 1 (`48.0 – 63.5s`) — 7 Tight Micro-Shots! (Strict 90° Ortho!)
// ---------------------------------------------------------------------------
export function drawBehaviorTreeScene(ctx, t, opts = {}) {
  const { mirrored = false, speed = 1.0, zoom = 1.0, panX = 0, panY = 0, is3D = false, topDown = false } = opts;
  const drawTreeContent = (c) => {
    const rootX = 960, rootY = 148, selX = rootX, selY = 262;
    const b1X = mirrored ? rootX + 340 : rootX - 340, b2X = rootX, b3X = mirrored ? rootX - 340 : rootX + 340;
    const seqY = 392, condY = 528, actY = 664, midSelSeq = (selY + 32 + seqY - 30) * 0.5, retDir = mirrored ? -1 : 1;
    const orthoLink = (x1, y1, x2, y2, hot = false, color = C_MAG) => {
      const midY = (y1 + y2) * 0.5;
      c.strokeStyle = hot ? color : 'rgba(71,85,105,0.52)'; c.lineWidth = hot ? 3.4 : 1.7;
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1, midY); c.lineTo(x2, midY); c.lineTo(x2, y2); c.stroke();
    };
    const drawNode = (cx, cy, w, h, title, sub, state) => {
      const border = state === 'running' ? C_MAG : state === 'loop' ? C_VIO : state === 'root' ? C_CYAN : 'rgba(100,116,139,0.5)';
      const bg = state === 'running' ? 'rgba(255,46,147,0.28)' : state === 'loop' ? 'rgba(232,121,249,0.18)' : state === 'root' ? 'rgba(34,211,238,0.15)' : 'rgba(8,14,28,0.9)';
      roundRect(c, cx - w / 2, cy - h / 2, w, h, 9);
      c.fillStyle = bg; c.fill(); c.strokeStyle = border; c.lineWidth = state === 'running' ? 3.2 : 1.7; c.stroke();
      c.font = `800 17px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = state === 'fail' ? '#64748B' : C_WHITE;
      c.fillText(title, cx, sub ? cy - 11 : cy);
      if (sub) {
        c.font = `700 12.5px ${MONO}`;
        c.fillStyle = state === 'running' ? '#F9A8D4' : state === 'loop' ? C_VIO : state === 'root' ? C_ICE : '#475569';
        c.fillText(sub, cx, cy + 13);
      }
      c.fillStyle = state === 'running' ? C_MAG : state === 'fail' ? '#475569' : C_CYAN;
      c.beginPath(); c.arc(cx + w / 2 - 14, cy - h / 2 + 13, 4.5, 0, Math.PI * 2); c.fill();
    };
    orthoLink(rootX, rootY + 30, selX, selY - 32, true, C_CYAN);
    orthoLink(selX, selY + 32, b1X, seqY - 30, false);
    orthoLink(selX, selY + 32, b2X, seqY - 30, false);
    orthoLink(selX, selY + 32, b3X, seqY - 30, true, C_MAG);
    orthoLink(b1X, seqY + 30, b1X, condY - 30, false); orthoLink(b1X, condY + 30, b1X, actY - 32, false);
    orthoLink(b2X, seqY + 30, b2X, condY - 30, false); orthoLink(b2X, condY + 30, b2X, actY - 32, false);
    orthoLink(b3X, seqY + 30, b3X, condY - 30, true, C_MAG); orthoLink(b3X, condY + 30, b3X, actY - 32, true, C_MAG);

    const arcX = b3X + retDir * 165;
    c.strokeStyle = rgba(C_MAG, 0.85); c.lineWidth = 2.8; c.setLineDash([8, 6]); c.lineDashOffset = -t * 72 * speed;
    c.beginPath(); c.moveTo(b3X + retDir * 124, actY); c.lineTo(arcX, actY); c.lineTo(arcX, seqY); c.lineTo(b3X + retDir * 124, seqY); c.stroke(); c.setLineDash([]);

    drawNode(rootX, rootY, 236, 60, 'ROOT', 'TICK // 118 BPM', 'root');
    drawNode(selX, selY, 256, 64, '[?] SELECTOR', 'fallback priority', 'root');
    drawNode(b1X, seqY, 230, 60, '[->] SEQUENCE', 'STATUS: FAIL', 'fail');
    drawNode(b1X, condY, 236, 60, 'if (you.present)', 'EVAL -> FALSE', 'fail');
    drawNode(b1X, actY, 230, 64, 'move_forward()', 'SKIPPED', 'fail');
    drawNode(b2X, seqY, 230, 60, '[->] SEQUENCE', 'STATUS: FAIL', 'fail');
    drawNode(b2X, condY, 236, 60, 'irq.pending()', 'EVAL -> FALSE', 'fail');
    drawNode(b2X, actY, 230, 64, 'resume_clock()', 'SKIPPED', 'fail');
    drawNode(b3X, seqY, 248, 60, '[↻] LOOP_UNTIL', 'DECORATOR: ALWAYS', 'loop');
    drawNode(b3X, condY, 244, 60, 'else // fallback', 'EVAL -> TRUE', 'running');
    drawNode(b3X, actY, 248, 64, 'stay(YESTERDAY)', 'RUNNING ●', 'running');

    const pathPts = [
      [rootX, rootY + 30], [selX, selY - 32], [selX, selY + 32], [selX, midSelSeq],
      [b3X, midSelSeq], [b3X, seqY - 30], [b3X, seqY + 30], [b3X, condY - 30],
      [b3X, condY + 30], [b3X, actY - 32], [b3X, actY], [b3X + retDir * 124, actY],
      [arcX, actY], [arcX, seqY], [b3X + retDir * 124, seqY], [b3X, seqY],
    ];
    const uHead = (t * 0.45 * speed) % 1;
    for (let k = 12; k >= 1; k--) {
      const tp = samplePolyline(pathPts, uHead - k * 0.0085);
      c.fillStyle = rgba(C_MAG, (13 - k) / 16);
      c.beginPath(); c.arc(tp[0], tp[1], 3.2 + (12 - k) * 0.42, 0, Math.PI * 2); c.fill();
    }
    const [px, py] = samplePolyline(pathPts, uHead);
    const cg = c.createRadialGradient(px, py, 1, px, py, 26);
    cg.addColorStop(0, '#FFFFFF'); cg.addColorStop(0.35, rgba(C_MAG, 0.95)); cg.addColorStop(1, rgba(C_MAG, 0));
    c.fillStyle = cg; c.beginPath(); c.arc(px, py, 26, 0, Math.PI * 2); c.fill();
    c.strokeStyle = C_WHITE; c.lineWidth = 2.6; c.beginPath(); c.arc(px, py, 9, 0, Math.PI * 2); c.stroke();
  };

  if (is3D) {
    const cam = new Camera3D({
      x: topDown ? 0 : Math.sin(t * 0.5) * 1.4,
      y: topDown ? 11.2 : 5.8,
      z: topDown ? 3.2 : 9.2,
      pitch: topDown ? -1.26 : -0.58,
      yaw: topDown ? Math.sin(t * 0.3) * 0.08 : Math.sin(t * 0.35) * 0.16,
      roll: topDown ? Math.sin(t * 0.4) * 0.12 : Math.cos(t * 0.3) * 0.04,
      fov: 920,
    });
    cam.draw3DPlaneCanvas(ctx, [-8.2, 0, -5.2], [8.2, 0, -5.2], [-8.2, 0, 5.2], W, H, (c) => {
      roundRect(c, 180, 70, 1560, 700, 18); c.fillStyle = 'rgba(4,10,24,0.9)'; c.fill();
      c.strokeStyle = rgba(C_CYAN, 0.58); c.lineWidth = 4; c.stroke();
      drawTreeContent(c);
    });
  } else {
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2 + panX, -H / 2 + panY);
    drawTreeContent(ctx); ctx.restore();
  }
}

function renderPre1(ctx, t, _sb, lyric, audio) {
  drawRichBackdrop(ctx, t, audio, { theme: 'cyber' });
  const age = Math.max(0, t - (lyric?.current?.time ?? 48.55));
  const bass = audio?.bassPulse ?? 0;

  if (t < 50.55) {
    drawBehaviorTreeScene(ctx, t, { zoom: lerp(1.38, 1.44, (t - 48.0) / 2.55), panX: 280, panY: -50 });
    drawViewfinderChrome(ctx, 'BEHAVIOR_TREE // BRANCH_IF', 'EVAL: FALSE -> FALLBACK', t);
    drawHeroLyric(ctx, 'if 你在 我就向前', age, { x: W / 2, y: 845, fontSize: 78, style: 'slam', accent: C_CYAN, scrim: true });
  } else if (t < 52.45) {
    const whip = easeOutExpo(clamp((t - 50.55) / 0.36));
    drawBehaviorTreeScene(ctx, t, { zoom: 1.42, panX: lerp(280, -320, whip), panY: -75 });
    drawViewfinderChrome(ctx, 'BEHAVIOR_TREE // BRANCH_ELSE', 'RUNNING: stay(YESTERDAY)', t);
    drawHeroLyric(ctx, 'else 我停在昨天', age, { x: W / 2, y: 845, fontSize: 82, style: 'slam', accent: C_MAG, scrim: true });
    drawCutAccent(ctx, t - 50.55, { accent: C_MAG });
  } else if (t < 54.8) {
    const pull = easeOutExpo(clamp((t - 52.45) / 0.6));
    drawBehaviorTreeScene(ctx, t, { zoom: lerp(1.42, 0.94, pull), panX: lerp(-320, 0, pull), panY: lerp(-75, 22, pull) });
    drawViewfinderChrome(ctx, 'BEHAVIOR_TREE // ORTHO_TICK', 'PATH: 90° MANHATTAN   TICK: 118 Hz', t);
    drawHeroLyric(ctx, '行为树每条分支', age, { x: W / 2, y: 850, fontSize: 72, style: 'hollow-fill', accent: C_MAG, scrim: true });
    drawLyricCodeWindow(ctx, 56, 475, 455, findCodeSnippet('行为树'), age, { slideDir: 'left' });
  } else if (t < 57.2) {
    // Shot 4: Dynamic Tracking Close-Up locked onto orthogonal elbow corner!
    const sAge = t - 54.8;
    withCutRecoil(ctx, sAge, () => {
      drawBehaviorTreeScene(ctx, t, { zoom: 1.38, panX: -245, panY: 16 });
      drawViewfinderChrome(ctx, 'ORTHO_CORNER // LOCK_LOOP', 'SELECTOR ──┐ -> LOOP_UNTIL', t);
      roundRect(ctx, 64, 210, 390, 140, 12); ctx.fillStyle = 'rgba(18,6,22,0.88)'; ctx.fill(); ctx.strokeStyle = C_MAG; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `800 32px ${MONO}`; ctx.fillStyle = C_MAG; ctx.fillText('RUNNING ●', 98, 266);
      ctx.font = `600 16px ${MONO}`; ctx.fillStyle = C_ICE; ctx.fillText('90° MANHATTAN PATH', 98, 314);
      ctx.restore();
      drawHeroLyric(ctx, '都在重复同一个判断', sAge, { x: W / 2, y: 850, fontSize: 74, prefix: false, style: 'hollow-fill', accent: C_MAG, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_CYAN });
  } else if (t < 59.5) {
    // Shot 5: Split-Screen Loop Overdrive (left: live BT loop, right: rapid TICK stack)
    const sAge = t - 57.2;
    withCutRecoil(ctx, sAge, () => {
      drawViewfinderChrome(ctx, 'BT_OVERDRIVE // SPLIT_TRACE', 'RECURSIVE_TICK: ∞', t);
      drawBehaviorTreeScene(ctx, t, { zoom: 0.78, panX: -540, panY: 16, speed: 1.8 });
      roundRect(ctx, 1130, 150, 725, 560, 14); ctx.fillStyle = 'rgba(6,10,24,0.92)'; ctx.fill(); ctx.strokeStyle = C_MAG; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `700 16px ${MONO}`; ctx.fillStyle = C_CYAN; ctx.fillText('EXECUTION STACK // LIVE', 1168, 192);
      const base = Math.floor(t * 14);
      for (let i = 0; i < 12; i++) {
        const y = 240 + i * 38;
        ctx.fillStyle = i === 0 ? C_MAG : i % 2 === 0 ? '#E2E8F0' : '#94A3B8';
        ctx.fillText(`TICK #${String(base - i).padStart(4, '0')}  SELECTOR -> stay(YESTERDAY)`, 1168, y);
      }
      ctx.restore();
      drawHeroLyric(ctx, '行为树每条分支 都在重复同一个判断', age, { x: W / 2, y: 845, maxW: 1580, fontSize: 64, style: 'hollow-fill', accent: C_MAG, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  } else if (t < 61.5) {
    // Shot 6: Argmax Temperature Collapse `T = 1.00 -> 0.00`
    const sAge = t - 59.5, prog = easeOutExpo(clamp(sAge / 1.8)), temp = lerp(1.0, 0.0, prog);
    drawSpeedLines(ctx, t, { count: 28, alpha: 0.16 + prog * 0.25, color: C_CYAN, accent: C_MAG });
    drawViewfinderChrome(ctx, 'ARGMAX_SAMPLER // TEMP_COLLAPSE', `TEMP: ${temp.toFixed(2)}   ENTROPY: ${(temp * 2.1).toFixed(2)} bits`, t);
    [['forward', lerp(0.26, 0, prog)], ['forget', lerp(0.22, 0, prog)], ['new_data', lerp(0.20, 0, prog)], ['YESTERDAY', lerp(0.32, 1.0, prog)]].forEach(([lbl, p], i) => {
      const by = 262 + i * 96, hot = i === 3;
      ctx.font = `800 24px ${MONO}`; ctx.textAlign = 'left'; ctx.fillStyle = hot ? C_WHITE : '#64748B'; ctx.fillText(lbl, 340, by);
      ctx.textAlign = 'right'; ctx.fillStyle = hot ? C_MAG : '#64748B'; ctx.fillText(p.toFixed(3), 1580, by);
      roundRect(ctx, 340, by + 18, 1240, 30, 8); ctx.fillStyle = 'rgba(15,23,42,0.85)'; ctx.fill();
      if (p > 0.005) { roundRect(ctx, 340, by + 18, Math.max(12, 1240 * p), 30, 8); ctx.fillStyle = hot ? C_MAG : C_CYAN; ctx.fill(); }
    });
    drawHeroLyric(ctx, '温度调到零', age, { x: 340, y: 146, align: 'left', fontSize: 80, style: 'slam', accent: C_CYAN, kick: bass });
    drawSmashWord(ctx, `T=${temp.toFixed(2)}`, W - 490, 146, age, { fontSize: 80, prefix: false, fontFamily: MONO, fillColor: C_MAG, accent: C_MAG, echo: false });
  } else {
    // Shot 7: Full-width `YESTERDAY = 1.000` Lock Zoom!
    const sAge = t - 61.5;
    withCutRecoil(ctx, sAge, () => {
      drawSpeedLines(ctx, t, { count: 48, alpha: 0.34 + bass * 0.25, color: C_MAG, accent: C_CYAN });
      drawViewfinderChrome(ctx, 'ARGMAX_LOCKED // 1.000', 'ENTROPY: 0.000   OUT: YESTERDAY', t);
      roundRect(ctx, 220, 290, W - 440, 140, 16); ctx.fillStyle = rgba(C_MAG, 0.28 + bass * 0.14); ctx.fill();
      ctx.strokeStyle = C_MAG; ctx.lineWidth = 4; ctx.stroke();
      ctx.font = `900 72px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C_WHITE;
      ctx.fillText('YESTERDAY  ==  1.000', W / 2, 360);
      drawHeroLyric(ctx, '结果也不会改变', sAge, { x: W / 2, y: 620, fontSize: 94, prefix: false, style: 'slam', accent: C_CYAN, kick: bass, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  }
}

// ---------------------------------------------------------------------------
// ACT 06: CHORUS 1 (`63.5 – 80.9s`) — 8 Tight Micro-Shots!
// ---------------------------------------------------------------------------
function renderC1Funnel(ctx, t, _sb, lyric, audio) {
  const bass = audio?.bassPulse ?? 0, kick = audio?.kickPulse ?? 0;
  const age = Math.max(0, t - (lyric?.current?.time ?? 63.7));
  drawRichBackdrop(ctx, t, audio, { theme: 'climax' });

  if (t < 66.1) {
    drawLossWellFunnel3D(ctx, t, { zoom: 1.28, bass, accent: C_MAG });
    drawSpeedLines(ctx, t, { count: 42, alpha: 0.26 + bass * 0.24 });
    drawViewfinderChrome(ctx, 'OVERFITTING // SINGULARITY', 'TRAIN_LOSS: 0.00001   VAL_LOSS: +INF', t);
    drawSmashWord(ctx, '我对你过拟合', W / 2, H * 0.48, age, { fontSize: 162, accent: C_MAG, kick: bass });
  } else if (t < 67.9) {
    const sAge = t - 66.1;
    drawLossWellFunnel3D(ctx, t, { zoom: 1.0, bass, accent: C_MAG });
    drawViewfinderChrome(ctx, 'LOSS_LANDSCAPE // DESCENT', 'ADAMW -> SHARP_MINIMUM', t);
    drawCurvedText(ctx, '没有你的样本', (u) => ({ x: lerp(220, 1020, u), y: 250 + Math.pow(u, 1.4) * 290, angle: Math.atan2(290 * 1.4 * Math.pow(Math.max(0.05, u), 0.4), 800) }), {
      fontSize: 52, revealU: easeOutCubic(sAge / 0.8), sparkColor: C_MAG, hollowColor: rgba(C_CYAN, 0.35),
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  } else if (t < 69.75) {
    // Shot 3: Steep Funnel Throat Plunge!
    const sAge = t - 67.9;
    withCutRecoil(ctx, sAge, () => {
      drawLossWellFunnel3D(ctx, t, { zoom: lerp(1.15, 1.62, sAge / 1.85), camPitch: 0.88, bass, spinSpeed: 0.9, accent: C_ROSE });
      drawViewfinderChrome(ctx, 'LOSS_PLUNGE // +INF', 'GRAD_NORM: EXPLODING', t);
      drawHeroLyric(ctx, '每一次预测都是损失', sAge, { x: W / 2, y: 190, fontSize: 78, prefix: false, style: 'slam', accent: C_MAG, scrim: true });
      drawOdometer(ctx, (t - 66.1) * 2680 + 100, 5, W / 2, 815, { digitW: 72, digitH: 102, fontSize: 60, accent: C_MAG, prefixText: 'LOSS', label: 'VALIDATION ERROR' });
    });
    drawCutAccent(ctx, sAge, { accent: C_ROSE });
  } else if (t < 71.75) {
    drawTransformerDive3D(ctx, t, { dir: 1, bass, headline: '注意力一层一层' });
    drawViewfinderChrome(ctx, 'TRANSFORMER_STACK // L01->L12', 'ATTN[:, YOU] == 1.000', t);
  } else if (t < 73.65) {
    // Shot 5: Side-Profile 8×8 Self-Attention Laser Matrix firing into COL[YOU]!
    const sAge = t - 71.75;
    withCutRecoil(ctx, sAge, () => {
      drawViewfinderChrome(ctx, 'SELF_ATTENTION // MATRIX_LOCK', 'COL[4] == YOU (1.000)', t);
      const cell = 66, gx0 = (W - 8 * cell) / 2, gy0 = 160, youCol = 4;
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const isYou = c === youCol;
        const val = isYou ? 0.88 + 0.12 * Math.sin(t * 10 + r) : 0.06 + 0.1 * hash(r * 13 + c * 7 + Math.floor(t * 4));
        ctx.fillStyle = isYou ? rgba(C_MAG, val) : rgba(C_CYAN, val * 1.6);
        ctx.fillRect(gx0 + c * cell + 3, gy0 + r * cell + 3, cell - 6, cell - 6);
        if (isYou) { ctx.strokeStyle = C_WHITE; ctx.lineWidth = 2; ctx.strokeRect(gx0 + c * cell + 3, gy0 + r * cell + 3, cell - 6, cell - 6); }
      }
      ctx.font = `800 22px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = C_MAG;
      ctx.fillText('▲ COL[YOU] == 1.000', gx0 + youCol * cell + cell / 2, gy0 + 8 * cell + 36);
      drawHeroLyric(ctx, '全落在你的位置', sAge, { x: W / 2, y: 830, fontSize: 78, prefix: false, style: 'slam', accent: C_CYAN, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  } else if (t < 76.0) {
    drawDiracMesh3D(ctx, t, { cx: W * 0.46, cy: H * 0.56, yaw: 0.35 + (t - 73.65) * 0.34, peakSharp: 1.9, peakAmp: 4.1, bass, kick });
    drawViewfinderChrome(ctx, 'DENSITY // DIRAC_COLLAPSE', 'p_θ(x) -> δ(x - YOU)', t);
    drawHeroLyric(ctx, '你走了', age, { x: 96, y: 205, align: 'left', fontSize: 82, style: 'slam', accent: C_CYAN });
    drawLyricCodeWindow(ctx, 1320, 210, 520, findCodeSnippet('分布里'), age, { slideDir: 'right' });
  } else if (t < 78.55) {
    // Shot 7: Extreme Low-Angle Dirac Apex Close-Up!
    const sAge = t - 76.0;
    withCutRecoil(ctx, sAge, () => {
      drawDiracMesh3D(ctx, t, { cx: W * 0.5, cy: H * 0.68, yaw: 0.8 + sAge * 0.55, pitch: 0.18, peakSharp: 2.9, peakAmp: 4.7, fov: 1180, bass, kick, accent: C_ROSE });
      drawViewfinderChrome(ctx, 'DIRAC_APEX // MACRO_LOCK', 'KL(p || p_θ) == +INF', t);
      drawHeroLyric(ctx, '我还困在你的分布里', sAge, { x: W / 2, y: 825, fontSize: 76, prefix: false, style: 'hollow-fill', accent: C_MAG, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_ROSE });
  } else {
    const ep = Math.pow(clamp((t - 78.55) / 2.2), 1.6) * 9999;
    drawSpeedLines(ctx, t, { count: 48, alpha: 0.32 + bass * 0.28, color: C_MAG, accent: C_CYAN });
    drawViewfinderChrome(ctx, 'EPOCH_SPIKE // OVERFIT', 'SHARPNESS: ×1.618/STEP', t);
    drawOdometer(ctx, ep, 4, W / 2, H * 0.31, { digitW: 96, digitH: 136, fontSize: 84, accent: C_MAG, prefixText: 'EP', label: 'ITERATION COUNT' });
    drawSmashWord(ctx, t < 79.6 ? '越迭代' : '越想你', W / 2, H * 0.64, t < 79.6 ? age : t - 79.6, { fontSize: t < 79.6 ? 156 : 186, accent: t < 79.6 ? C_CYAN : C_MAG, kick: bass });
  }
}

// ---------------------------------------------------------------------------
// ACT 07: CHORUS 1B (`80.9 – 85.1s`) — 2 Punchy 2.1s Shots!
// ---------------------------------------------------------------------------
function renderC1Distill(ctx, t, sb, lyric, audio) {
  const bass = audio?.bassPulse ?? 0;
  const age = Math.max(0, t - (lyric?.current?.time ?? 81.15));
  const prog = clamp((t - sb.slide.start) / Math.max(0.1, sb.slide.end - sb.slide.start));
  drawRichBackdrop(ctx, t, audio, { theme: 'climax' });

  if (t < 83.0) {
    drawViewfinderChrome(ctx, 'DISTILLATION // 70B -> 1_CORE', 'CoT_REASONING: PURGED', t);
    const tx = 86, ty = 158, tw = 560;
    const blocks = [
      { label: 'LAYER 01..16 // PRIOR', drop: false }, { label: 'CoT // REASONING_TRACE', drop: true },
      { label: 'CoT // SELF_CRITIQUE', drop: true }, { label: 'LAYER 17..48 // LOGIC', drop: true },
      { label: 'EMBED // TARGET: YOU', drop: false },
    ];
    blocks.forEach((b, i) => {
      const by = ty + i * 94, de = b.drop ? easeOutExpo(clamp((prog - 0.08 - i * 0.06) / 0.3)) : 0;
      ctx.save(); ctx.translate(tx + de * 28, by + de * 42); ctx.rotate(b.drop ? de * (i % 2 === 0 ? 0.06 : -0.05) : 0);
      ctx.globalAlpha = 1 - de * 0.65;
      roundRect(ctx, 0, 0, tw, 68, 9); ctx.fillStyle = b.drop ? 'rgba(38,10,22,0.84)' : 'rgba(8,24,42,0.9)'; ctx.fill();
      ctx.strokeStyle = b.drop ? C_ROSE : C_CYAN; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.font = `700 18px ${MONO}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = b.drop ? '#FDA4AF' : C_WHITE; ctx.fillText(b.label, 22, 34);
      if (b.drop && de > 0.05) { ctx.strokeStyle = C_ROSE; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(14, 54); ctx.lineTo(14 + (tw - 28) * de, 14); ctx.stroke(); }
      ctx.restore();
    });
    const fx0 = tx + tw + 16, fx1 = 1140, midY = 385;
    blocks.forEach((b, i) => {
      const sy = ty + i * 94 + 34;
      ctx.strokeStyle = b.drop ? 'rgba(244,63,94,0.18)' : 'rgba(34,211,238,0.85)'; ctx.lineWidth = b.drop ? 1.4 : 3.2;
      ctx.beginPath(); ctx.moveTo(fx0, sy); ctx.bezierCurveTo(fx0 + 190, sy, fx1 - 150, midY, fx1, midY); ctx.stroke();
    });
    ctx.strokeStyle = C_MAG; ctx.lineWidth = 8 + bass * 8; ctx.beginPath(); ctx.moveTo(fx1 - 24, midY); ctx.lineTo(fx1 + 105, midY); ctx.stroke();
    roundRect(ctx, 1245, 250, 480, 270, 16); ctx.fillStyle = rgba(C_MAG, 0.18); ctx.fill(); ctx.strokeStyle = C_MAG; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.font = `900 54px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = C_WHITE; ctx.fillText('LOVE_YOU', 1485, 385);
    drawHeroLyric(ctx, '蒸馏出的学生 删掉推理', age, { x: W / 2, y: 840, fontSize: 70, style: 'hollow-fill', accent: C_MAG, scrim: true });
    drawLyricCodeWindow(ctx, 86, 610, 560, findCodeSnippet('蒸馏'), age, { slideDir: 'up' });
  } else {
    // Shot 2: Macro Zoom onto Blazing `STUDENT: LOVE_YOU` Core!
    const sAge = t - 83.0;
    withCutRecoil(ctx, sAge, () => {
      drawSpeedLines(ctx, t, { count: 44, alpha: 0.34 + bass * 0.2, color: C_MAG, accent: C_CYAN });
      drawViewfinderChrome(ctx, 'DISTILLED_CORE // ZERO_DOUBT', 'REASONING: 0%   STUBBORN: 100%', t);
      roundRect(ctx, W / 2 - 420, 220, 840, 340, 22);
      ctx.fillStyle = rgba(C_MAG, 0.24 + bass * 0.12); ctx.fill();
      ctx.strokeStyle = C_MAG; ctx.lineWidth = 5; ctx.stroke();
      ctx.font = `700 22px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = '#F9A8D4'; ctx.fillText('STUDENT // DISTILLED CORE', W / 2, 285);
      drawSmashWord(ctx, 'LOVE_YOU', W / 2, 395, sAge, { fontSize: 122, prefix: false, fontFamily: MONO, accent: C_MAG, kick: bass });
      ctx.font = `700 22px ${MONO}`; ctx.fillStyle = C_CYAN; ctx.fillText('REASONING: 0%   //   STUBBORN: 100%', W / 2, 505);
      drawHeroLyric(ctx, '爱你更固执', sAge, { x: W / 2, y: 760, fontSize: 96, prefix: false, style: 'slam', accent: C_CYAN, kick: bass, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  }
}

// ---------------------------------------------------------------------------
// ACT 08 & 14: LLM PROMPT + SOFTMAX + CONTEXT GUILLOTINE (5 Tight Micro-Shots!)
// ---------------------------------------------------------------------------
export function renderPromptGuillotine(ctx, t, _sb, lyric, opts = {}) {
  const { isRoot = false, mode = 'horizontal', startTime = 85.1, truncTime = 89.35 } = opts;
  const accent = isRoot ? C_MAG : C_CYAN;
  const age = Math.max(0, t - (lyric?.current?.time ?? startTime));
  const localT = t - startTime;
  drawRichBackdrop(ctx, t, null, { theme: isRoot ? 'root' : 'climax' });

  for (let i = 1; i <= 9; i++) {
    const ph = ((i / 9 + t * 0.24) % 1), r = 160 + ph * 860;
    ctx.strokeStyle = rgba(localT >= 4.25 ? C_MAG : accent, (1 - ph) * 0.22); ctx.lineWidth = 1.6;
    ctx.strokeRect(W / 2 - r * 1.35, H / 2 - r * 0.65, r * 2.7, r * 1.3);
  }

  if (localT < 2.15) {
    drawViewfinderChrome(ctx, 'SYSTEM_PROMPT // INSPECTOR', 'ROLE: system   CIPHER: LOCKED', t, { isRoot });
    roundRect(ctx, 250, 128, 1420, 108, 10); ctx.fillStyle = rgba(C_MAG, 0.14); ctx.fill(); ctx.strokeStyle = rgba(C_MAG, 0.72); ctx.lineWidth = 2; ctx.stroke();
    ctx.font = `700 14px ${MONO}`; ctx.textAlign = 'left'; ctx.fillStyle = '#F9A8D4'; ctx.fillText('<|system|>  HIDDEN INSTRUCTION  // IMMUTABLE RIDDLE', 284, 160);
    ctx.font = `800 26px ${MONO}`; ctx.fillStyle = C_WHITE; ctx.fillText('You were told:  "███ ████ ███████ [find: YOU] ███"', 284, 202);
    const full = '你把自己藏进提示词 留给我一道谜题';
    drawTokenPromptUI(ctx, full.slice(0, Math.max(1, Math.floor((localT / 2.1) * 10))), [
      { token: '提示词', p: 0.89 }, { token: '谜题', p: 0.56 }, { token: '你', p: 0.42 }, { token: 'EOF', p: 0.04 },
    ], 250, 610, 1420, t, { isRoot, promptLabel: 'PROMPT 01', ctxCounter: '3842 / 4096' });
  } else if (t < truncTime) {
    const sAge = localT - 2.15;
    withCutRecoil(ctx, sAge, () => {
      drawViewfinderChrome(ctx, 'CIPHER_UNLOCK // [find: YOU]', 'TOKENIZING RIDDLE...', t, { isRoot });
      drawSmashWord(ctx, '[find: YOU]', W / 2, 275, sAge, { fontSize: 108, prefix: false, fontFamily: MONO, accent: C_MAG });
      drawTokenPromptUI(ctx, '你把自己藏进提示词 留给我一道谜题', [
        { token: '谜题', p: 0.96 }, { token: '你', p: 0.84 }, { token: '记忆', p: 0.12 }, { token: 'EOF', p: 0.01 },
      ], 250, 640, 1420, t, { isRoot, promptLabel: 'DECODING', ctxCounter: '4092 / 4096' });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  } else {
    const tpTotal = t - truncTime;
    const tokens = [
      { id: '#0012', t: 'prev_session' }, { id: '#0048', t: 'warm_voice' }, { id: '#0103', t: 'first_cfg' },
      { id: '#0219', t: 'hello' }, { id: '#0401', t: 'you' }, { id: '#0512', t: 'riddle' },
      { id: '#0788', t: 'memory_01' }, { id: '#1024', t: 'promise' }, { id: '#2048', t: 'still_here' },
      { id: '#3096', t: 'attend_you' }, { id: '#4094', t: 'loss=inf' }, { id: '#4095', t: 'EOF' },
    ];
    if (tpTotal < 2.25) {
      // Shot 3: Blazing GUILLOTINE Sweep across 12 tokens!
      const tp = smoothstep(0, 2.2, tpTotal);
      drawViewfinderChrome(ctx, 'CONTEXT_WINDOW // TRUNCATED', 'TOKENS: 4096 / 4096  [OVERFLOW]', t, { isRoot });
      const gx = mode === 'horizontal' ? lerp(W - 140, 260, tp) : W / 2;
      const gy = mode === 'vertical' ? lerp(180, 660, tp) : H / 2;
      tokens.forEach((tk, i) => {
        const col = i % 4, row = Math.floor(i / 4), bx = 175 + col * 398, by = 185 + row * 145, bw = 368, bh = 104;
        const cut = mode === 'horizontal' ? (bx + bw > gx) : (by < gy);
        ctx.save(); ctx.translate(bx + bw / 2, by + bh / 2 + (cut ? tp * 90 : 0)); ctx.rotate(cut ? (hash(i * 11) - 0.5) * 0.25 * tp : 0);
        ctx.globalAlpha = cut ? 0.36 : 1.0;
        roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 10); ctx.fillStyle = cut ? 'rgba(42,8,20,0.78)' : 'rgba(8,26,48,0.88)'; ctx.fill();
        ctx.strokeStyle = cut ? C_ROSE : accent; ctx.lineWidth = 2; ctx.stroke();
        ctx.font = `700 13px ${MONO}`; ctx.textAlign = 'left'; ctx.fillStyle = cut ? C_ROSE : '#64748B'; ctx.fillText(`TOK ${tk.id}`, -bw / 2 + 20, -22);
        ctx.font = `800 26px ${MONO}`; ctx.fillStyle = cut ? '#FDA4AF' : C_WHITE; ctx.fillText(cut ? '0x0000 [DROP]' : `"${tk.t}"`, -bw / 2 + 20, 18);
        ctx.restore();
      });
      ctx.strokeStyle = C_MAG; ctx.lineWidth = 6;
      if (mode === 'horizontal') { ctx.beginPath(); ctx.moveTo(gx, 118); ctx.lineTo(gx, 725); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(140, gy); ctx.lineTo(W - 140, gy); ctx.stroke(); }
      drawHeroLyric(ctx, '可你早被截断', age, { x: W / 2, y: 825, fontSize: 74, style: 'slam', accent: C_MAG, isRoot, scrim: true });
    } else if (tpTotal < 4.55) {
      // Shot 4: Evicted Token Graveyard drifting diagonally!
      const sAge = tpTotal - 2.25;
      withCutRecoil(ctx, sAge, () => {
        drawViewfinderChrome(ctx, 'EVICTED_ARCHIVE // 0x0000', 'MEMORY_LOSS: IRREVERSIBLE', t, { isRoot });
        tokens.forEach((tk, i) => {
          const sx = 240 + (i % 4) * 420 + sAge * (i % 2 === 0 ? -48 : 36);
          const sy = 160 + Math.floor(i / 4) * 180 + sAge * (38 + (i % 3) * 18);
          ctx.save(); ctx.translate(sx, sy); ctx.rotate((hash(i * 5) - 0.5) * 0.45);
          ctx.globalAlpha = 0.52;
          roundRect(ctx, -145, -42, 290, 84, 9); ctx.fillStyle = 'rgba(34,8,20,0.82)'; ctx.fill(); ctx.strokeStyle = C_ROSE; ctx.lineWidth = 2; ctx.stroke();
          ctx.font = `700 20px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = '#FDA4AF'; ctx.fillText(`${tk.id} [DROP]`, 0, 6);
          ctx.restore();
        });
        drawHeroLyric(ctx, '可你早被截断', sAge, { x: W / 2, y: 460, fontSize: 96, style: 'slam', accent: C_ROSE, scrim: true });
      });
      drawCutAccent(ctx, sAge, { accent: C_ROSE });
    } else {
      // Shot 5: Quiet pulsing archive frame `PREV_SESSION // EVICTED`
      const sAge = tpTotal - 4.55;
      withCutRecoil(ctx, sAge, () => {
        drawViewfinderChrome(ctx, 'PREV_SESSION // EVICTED', 'RETENTION: 0.000%', t, { isRoot });
        roundRect(ctx, 420, 290, 1080, 290, 16); ctx.fillStyle = 'rgba(18,8,24,0.82)'; ctx.fill();
        ctx.strokeStyle = rgba(C_MAG, 0.65); ctx.lineWidth = 2.6; ctx.setLineDash([12, 8]); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = `700 22px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = '#F9A8D4'; ctx.fillText('// ARCHIVED MEMORY FRAME [UNREACHABLE]', W / 2, 365);
        drawHeroLyric(ctx, '留在上一段记忆', sAge, { x: W / 2, y: 465, fontSize: 82, prefix: false, style: 'hollow-fill', accent: C_MAG });
      });
      drawCutAccent(ctx, sAge, { accent: C_CYAN });
    }
  }
}

export function renderScenePart1(ctx, id, t, sb, lyric, audio) {
  switch (id) {
    case 'overfit_intro': renderIntro(ctx, t, sb, lyric, audio); return true;
    case 'overfit_v1_boot': renderV1Boot(ctx, t, sb, lyric, audio); return true;
    case 'overfit_v1_cpu': renderV1Cpu(ctx, t, sb, lyric, audio); return true;
    case 'overfit_v1_vonneumann': renderV1VonNeumann(ctx, t, sb, lyric, audio); return true;
    case 'overfit_pre1': renderPre1(ctx, t, sb, lyric, audio); return true;
    case 'overfit_c1_funnel': renderC1Funnel(ctx, t, sb, lyric, audio); return true;
    case 'overfit_c1_distill': renderC1Distill(ctx, t, sb, lyric, audio); return true;
    case 'overfit_c1_prompt': renderPromptGuillotine(ctx, t, sb, lyric, { mode: 'horizontal', startTime: 85.1, truncTime: 89.35 }); return true;
    default: return false;
  }
}
