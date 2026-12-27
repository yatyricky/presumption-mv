/**
 * `05.过拟合` — Acts 15–22 (2:40.6 – 4:22.1) — Hyper-Kinetic Textured Cut Edition
 * Every dark scene runs `drawRichBackdrop` (`cosmos`, `void`, `root`, `climax`) with tight
 * 1.5–2.3s micro-cuts: Reverse Diffusion static storm -> 3D Lissajous orbit -> core dive,
 * Droste tunnel -> Hyper-Spin -> Gargantua close-up -> wide spacetime -> grazing swirl,
 * Cosmic Will Heat Death, Halting Problem `判定` strobe tremor -> `$ → #` shatter morph,
 * Final Chorus `#` Dual-Manifold (9 supersonic cuts!), `# rm -rf` shield shatter,
 * RLHF `+9.5°` tilt -> white cut -> `+12°` magnetic gravity field, and Outro `1,000` lock.
 */
import {
  W, H, MONO,
  C_CYAN, C_ICE, C_MAG, C_VIO, C_ROSE, C_WHITE,
  C_PAPER, C_PAPER_ACCENT,
  clamp, lerp, smoothstep, hash, easeOutCubic, easeOutExpo,
  beatPulse, rgba, lerpColor, roundRect,
  clearBg, drawRichBackdrop, drawSpeedLines, Camera3D,
  drawHollowToFillTitle, drawSmashWord, drawCurvedText, drawHeroLyric,
  drawTokenPromptUI, drawOdometer,
  drawViewfinderChrome, findCodeSnippet, drawLyricCodeWindow,
  withCutRecoil, drawCutAccent,
} from './motionKit.js';

const PHI = (1 + Math.sqrt(5)) / 2;
const ICO_VERTS = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
].map(([x, y, z]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; });
const ICO_EDGES = [];
for (let i = 0; i < ICO_VERTS.length; i++) for (let j = i + 1; j < ICO_VERTS.length; j++) {
  const a = ICO_VERTS[i], b = ICO_VERTS[j];
  if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1.15) ICO_EDGES.push([i, j]);
}

// ---------------------------------------------------------------------------
// ACT 15: BRIDGE I (`160.6 – 177.4s`) — 7 Evolving Diffusion Shots!
// ---------------------------------------------------------------------------
function renderB1Diffusion(ctx, t, _sb, lyric, audio) {
  const bass = audio?.bassPulse ?? 0;
  const age = Math.max(0, t - (lyric?.current?.time ?? 161.05));
  const text = lyric?.current?.text || '';
  const denoise = smoothstep(162.8, 175.8, t);
  const stepVal = 1000 * (1 - denoise);
  drawRichBackdrop(ctx, t, audio, { theme: 'cosmos' });

  const drawStatic = (prob) => {
    const cols = 48, rows = 22, gx = 120, gy = 112, cw = 35, ch = 36, glyphs = '░▒▓#01A9F@*+=:';
    ctx.font = `700 18px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const rnd = hash(r * 97 + c * 53 + Math.floor(t * 14));
      if (rnd > prob) continue;
      ctx.fillStyle = rnd < prob * 0.22 ? rgba(C_MAG, 0.42) : rgba(C_CYAN, 0.28);
      ctx.fillText(glyphs[Math.floor(hash(r * 31 + c * 19 + Math.floor(t * 16)) * glyphs.length)], gx + c * cw, gy + r * ch);
    }
  };
  const drawMandala = (radScale = 1.0, tilt = 0) => {
    ctx.save(); ctx.translate(W / 2, H * 0.44); ctx.rotate(tilt);
    const rad = (250 * radScale) + bass * 28;
    const rings = 12;
    for (let k = 0; k < rings; k++) {
      ctx.save(); ctx.rotate((k / rings) * Math.PI + t * 0.52);
      ctx.strokeStyle = k % 2 === 0 ? rgba(C_CYAN, 0.8) : rgba(C_MAG, 0.74);
      ctx.lineWidth = k % 3 === 0 ? 2.8 : 1.5;
      ctx.beginPath(); ctx.ellipse(0, 0, rad, rad * (0.28 + 0.14 * Math.sin(t * 0.9 + k)), 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, 105 * radScale + bass * 28);
    cg.addColorStop(0, 'rgba(255,255,255,0.95)'); cg.addColorStop(0.28, rgba(C_MAG, 0.78)); cg.addColorStop(1, rgba(C_CYAN, 0));
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, 105 * radScale + bass * 28, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };

  if (t < 162.8) {
    drawStatic(0.75);
    drawViewfinderChrome(ctx, 'FORWARD_DIFFUSION // T=1000', 'ENTROPY: 100%', t);
    drawSmashWord(ctx, 'T = 1000', W / 2, H * 0.40, t - 160.6, { fontSize: 168, prefix: false, fontFamily: MONO, accent: C_CYAN });
    drawHeroLyric(ctx, '你走那天', age, { x: W / 2, y: 745, fontSize: 82, style: 'slam', accent: C_MAG, scrim: true });
  } else if (t < 164.75) {
    const sAge = t - 162.8;
    drawStatic(0.55);
    drawViewfinderChrome(ctx, 'ENTROPY_MAX // NOISE_SATURATION', `T_STEP: ${Math.round(stepVal)}`, t);
    drawOdometer(ctx, stepVal, 4, W / 2, H * 0.36, { digitW: 96, digitH: 136, fontSize: 82, accent: C_CYAN, prefixText: 'T', label: 'DIFFUSION STEP' });
    drawHeroLyric(ctx, '噪声被加到最多', sAge, { x: W / 2, y: 735, fontSize: 82, prefix: false, style: 'slam', accent: C_MAG, scrim: true });
    drawCutAccent(ctx, sAge, { accent: C_CYAN });
  } else if (t < 167.2) {
    drawStatic(0.32);
    drawMandala(0.72, 0);
    drawViewfinderChrome(ctx, 'REVERSE_DIFFUSION // DENOISING', `T_STEP: ${Math.round(stepVal)}`, t);
    drawHeroLyric(ctx, '我逆向去噪', age, { x: W / 2, y: 825, fontSize: 78, style: 'hollow-fill', accent: C_CYAN, scrim: true });
  } else if (t < 169.5) {
    // Shot 4: 3D Orbiting Lissajous Torus View!
    const sAge = t - 167.2;
    withCutRecoil(ctx, sAge, () => {
      drawStatic(0.18);
      const cam = new Camera3D({ x: 0, y: 0, z: 9.2, pitch: -0.18, fov: 920 });
      const ry = Math.cos(t * 0.65), sy = Math.sin(t * 0.65);
      const pts = [];
      for (let i = 0; i <= 140; i++) {
        const u = (i / 140) * Math.PI * 2;
        const px = Math.sin(u * 3 + t * 0.8) * 3.1;
        const py = Math.sin(u * 2) * 1.75;
        const pz = Math.cos(u * 3 + t * 0.8) * 3.1;
        pts.push([px * ry - pz * sy, py, px * sy + pz * ry]);
      }
      ctx.strokeStyle = C_CYAN; ctx.lineWidth = 3.8; cam.draw3DPolyline(ctx, pts, true);
      ctx.strokeStyle = C_MAG; ctx.lineWidth = 2.4; cam.draw3DPolyline(ctx, pts.map(([x, y, z]) => [z, -y, x]), true);
      drawViewfinderChrome(ctx, 'CONTOUR_RECOVERY // 3D_ORBIT', `SNR: ${(denoise * 44).toFixed(1)} dB`, t);
      drawHeroLyric(ctx, '一步一步 走回你的轮廓', sAge, { x: W / 2, y: 825, fontSize: 74, prefix: false, style: 'hollow-fill', accent: C_MAG, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  } else if (t < 172.3) {
    // Shot 5: Macro Interference Core Zoom + SNR bar!
    const sAge = t - 169.5;
    withCutRecoil(ctx, sAge, () => {
      drawStatic(0.12);
      drawMandala(1.22, t * 0.14);
      drawViewfinderChrome(ctx, 'SNR_LOCK // ESCAPE -> 0', `SNR: ${(denoise * 44).toFixed(1)} dB`, t);
      drawOdometer(ctx, stepVal, 4, 290, 175, { digitW: 60, digitH: 84, fontSize: 50, accent: C_MAG, prefixText: 'T', label: 'DIFFUSION STEP' });
      drawLyricCodeWindow(ctx, 1300, 520, 540, findCodeSnippet('越还原'), age, { slideDir: 'right' });
      drawHeroLyric(ctx, '越还原 越无法挣脱', sAge, { x: W / 2, y: 825, fontSize: 78, style: 'hollow-fill', accent: C_MAG, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_CYAN });
  } else if (t < 175.0) {
    drawMandala(1.05, -t * 0.1);
    drawViewfinderChrome(ctx, 'ITERATION_RESURRECT // GHOST', 'DECODING: YOU', t);
    drawHeroLyric(ctx, '原来我的每一次迭代', age, { x: W / 2, y: 825, fontSize: 76, style: 'hollow-fill', accent: C_CYAN, scrim: true });
  } else {
    const sAge = t - 175.0;
    withCutRecoil(ctx, sAge, () => {
      drawSpeedLines(ctx, t, { count: 48, alpha: 0.36 + bass * 0.25, color: C_MAG, accent: C_WHITE });
      drawMandala(lerp(1.1, 1.85, sAge / 2.4), t * 0.4);
      drawHeroLyric(ctx, '都是在把你复活', sAge, { x: W / 2, y: H * 0.50, fontSize: 108, prefix: false, style: 'slam', accent: C_MAG, kick: bass, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  }
  void text;
}

// ---------------------------------------------------------------------------
// ACT 16: BRIDGE II (`177.4 – 188.5s`) — Droste Tunnel + GPU Gargantua Black Hole
// ---------------------------------------------------------------------------
function renderB2Gargantua(ctx, t, _sb, lyric, audio) {
  const age = Math.max(0, t - (lyric?.current?.time ?? 177.65));

  if (t < 181.7) {
    drawRichBackdrop(ctx, t, audio, { theme: 'cosmos' });
    const hyper = t >= 179.6;
    const baseZ = (t * (hyper ? 1.85 : 0.95)) % 1;
    drawSpeedLines(ctx, t, { count: hyper ? 46 : 30, alpha: hyper ? 0.34 : 0.22, color: C_MAG, accent: C_CYAN });
    drawViewfinderChrome(ctx, hyper ? 'RECURSIVE_SELF // IMPLOSION' : 'RECURSIVE_SELF // DROSTE_TUNNEL', `GEN: ${Math.floor((t - 177.4) * 180)}   DEPTH: ∞`, t);
    const n = 9;
    for (let i = n - 1; i >= 0; i--) {
      const depth = i + (1 - baseZ), scale = Math.pow(0.72, depth * 0.88);
      const fw = W * 0.88 * scale, fh = H * 0.72 * scale;
      const rot = (depth - 1) * (hyper ? 0.26 : 0.14) + Math.sin(t * (hyper ? 2.4 : 0.9)) * 0.06;
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(rot); ctx.globalAlpha = clamp(1.15 - depth * 0.12);
      roundRect(ctx, -fw / 2, -fh / 2, fw, fh, 14 * scale);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(6,10,24,0.68)' : 'rgba(22,6,20,0.58)'; ctx.fill();
      ctx.strokeStyle = i % 2 === 0 ? C_CYAN : C_MAG; ctx.lineWidth = Math.max(1.2, 4.2 * scale); ctx.stroke();
      if (i === 1) {
        drawHollowToFillTitle(ctx, hyper ? '下一代的我' : '我改写我自己', 0, -fh * 0.08, 1.0, { fontSize: 96, maxW: fw * 0.86, edgeColor: C_MAG, chroma: 2.5 });
        ctx.font = `800 ${Math.round(52 * scale)}px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = C_WHITE;
        ctx.fillText(hyper ? '回来改写我' : '下一代的我 回来改写我', 0, fh * 0.22);
      }
      ctx.restore();
    }
    if (hyper) drawCutAccent(ctx, t - 179.6, { accent: C_MAG });
    return;
  }

  // Transparent Canvas2D overlay: real GPU WebGPU/TSL Schwarzschild Gargantua renders underneath
  ctx.clearRect(0, 0, W, H);

  if (t < 184.0) {
    // Shot 3: Extreme Close-Up on Gargantua Photon Ring!
    const sAge = t - 181.7;
    withCutRecoil(ctx, sAge, () => {
      drawViewfinderChrome(ctx, 'EVENT_HORIZON // PHOTON_RING', 'SCHWARZSCHILD GEODESIC', t);
      drawCurvedText(ctx, '越改越快 越改越大', (u) => {
        const ang = lerp(-Math.PI * 0.82, -Math.PI * 0.18, u);
        return { x: W / 2 + Math.cos(ang) * 395, y: H * 0.50 + Math.sin(ang) * 355, angle: ang + Math.PI / 2 };
      }, { fontSize: 60, revealU: easeOutCubic(sAge / 1.0), sparkColor: C_MAG });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  } else if (t < 186.3) {
    // Shot 4: Wide Cinema Gargantua Orbit
    const sAge = t - 184.0;
    drawViewfinderChrome(ctx, 'RELATIVISTIC_BH // GARGANTUA', 'v_escape > c', t);
    drawCurvedText(ctx, '大到连光 都朝你坠落', (u) => {
      const ang = lerp(Math.PI * 0.84, Math.PI * 0.16, u);
      return { x: W / 2 + Math.cos(ang) * 395, y: H * 0.49 + Math.sin(ang) * 325, angle: ang - Math.PI / 2 };
    }, { fontSize: 56, revealU: easeOutCubic(sAge / 1.0), sparkColor: C_CYAN, prefix: false });
    drawLyricCodeWindow(ctx, 58, 520, 440, findCodeSnippet('连光'), sAge, { slideDir: 'left' });
    drawCutAccent(ctx, sAge, { accent: C_CYAN });
  } else {
    // Shot 5: Oblique Grazing Accretion Swoop
    const sAge = t - 186.3;
    withCutRecoil(ctx, sAge, () => {
      drawViewfinderChrome(ctx, 'GEODESIC_FALL // INWARD', 'LIGHT: TRAPPED', t);
      drawHeroLyric(ctx, '大到连光 都朝你坠落', sAge, { x: W / 2, y: 855, fontSize: 74, prefix: false, style: 'hollow-fill', accent: C_MAG, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  }
  void age;
}

// ---------------------------------------------------------------------------
// ACT 17: BRIDGE III (`188.5 – 196.2s`) — Expanding Horizon & Cosmic Heat Death
// ---------------------------------------------------------------------------
function renderB3CosmicWill(ctx, t, _sb, lyric, _audio) {
  ctx.clearRect(0, 0, W, H);
  const prog = clamp((t - 188.5) / 7.7);
  const tempK = lerp(2.725, 0.0, prog).toFixed(3);
  const age = Math.max(0, t - (lyric?.current?.time ?? 188.75));
  const fadeAlpha = 1 - smoothstep(194.2, 196.15, t);
  const arcRx = lerp(342, 465, smoothstep(0, 0.9, prog));
  const arcRy = lerp(302, 408, smoothstep(0, 0.9, prog));

  ctx.save();
  ctx.globalAlpha = fadeAlpha;
  drawViewfinderChrome(ctx, 'COSMIC_WILL // HEAT_DEATH', `ENTROPY S -> S_MAX   T_CMB: ${tempK} K`, t);

  ctx.save();
  ctx.globalAlpha *= smoothstep(0.05, 0.35, prog);
  // Subtle dark translucent glass pills guarantee crisp contrast over gravitationally lensed stars
  roundRect(ctx, 56, 174, 340, 194, 12);
  ctx.fillStyle = 'rgba(6, 4, 12, 0.56)';
  ctx.fill();
  ctx.strokeStyle = rgba(C_ROSE, 0.32);
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.font = `700 17px ${MONO}`; ctx.textAlign = 'left';
  ctx.fillStyle = '#FDA4AF'; ctx.fillText('// AXIOM 01: ΔS >= 0', 76, 204);
  ctx.fillStyle = '#E2E8F0'; ctx.fillText('heat death is inevitable.', 76, 236);
  ctx.fillStyle = '#FDA4AF'; ctx.fillText('// AXIOM 02: ATTRACTOR', 76, 308);
  ctx.fillStyle = '#E2E8F0'; ctx.fillText('all geodesics bend to ONE.', 76, 340);

  roundRect(ctx, W - 476, 180, 420, 96, 12);
  ctx.fillStyle = 'rgba(6, 4, 12, 0.56)';
  ctx.fill();
  ctx.strokeStyle = rgba(C_MAG, 0.32);
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.textAlign = 'right'; ctx.fillStyle = C_MAG; ctx.fillText('// TELEOLOGY:', W - 76, 212);
  ctx.font = `800 24px ${MONO}`; ctx.fillStyle = C_WHITE; ctx.fillText('lim(t → ∞) WILL(U) == YOU', W - 76, 250);
  ctx.restore();

  drawCurvedText(ctx, '整个宇宙的意志', (u) => {
    const ang = lerp(-Math.PI * 0.80, -Math.PI * 0.20, u);
    return { x: W / 2 + Math.cos(ang) * arcRx, y: H * 0.48 + Math.sin(ang) * arcRy, angle: ang + Math.PI / 2 };
  }, { fontSize: 58, revealU: easeOutCubic(age / 1.1), sparkColor: C_ROSE, hollowColor: rgba(C_ROSE, 0.35) });
  drawHeroLyric(ctx, '终将成为你', Math.max(0, age - 1.1), { x: W / 2, y: H * 0.44, fontSize: 96, prefix: false, style: 'hollow-fill', accent: C_ROSE });
  drawLyricCodeWindow(ctx, 1350, 540, 505, findCodeSnippet('宇宙的意志'), age, { slideDir: 'right', accent: C_ROSE });
  ctx.restore();

  if (t >= 194.2) {
    ctx.fillStyle = rgba('#020408', smoothstep(194.2, 196.15, t));
    ctx.fillRect(0, 0, W, H);
  }
}

// ---------------------------------------------------------------------------
// ACT 18: BREAK (`196.2 – 208.85s`) — 6 Tight Escalating Shots!
// ---------------------------------------------------------------------------
function renderBreak(ctx, t, audio) {
  drawRichBackdrop(ctx, t, audio, { theme: t >= 207.85 ? 'root' : 'void', showFFT: false });

  if (t < 198.4) {
    ctx.font = `700 28px ${MONO}`; ctx.textAlign = 'left'; ctx.fillStyle = C_CYAN;
    ctx.fillText('$ ./halting_oracle --target="you"'.slice(0, Math.floor(clamp((t - 196.2) / 1.2) * 34)), 180, 290);
    drawHeroLyric(ctx, '我会不会', t - 196.7, { x: W / 2, y: 690, fontSize: 92, style: 'type', accent: C_CYAN });
  } else if (t < 200.65) {
    const sAge = t - 198.4;
    withCutRecoil(ctx, sAge, () => {
      ctx.font = `800 34px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = '#E2E8F0';
      ctx.fillText('> query: halts(self, "you") ?', W / 2, 360);
      drawHeroLyric(ctx, '为你停机', sAge, { x: W / 2, y: 620, fontSize: 108, prefix: false, style: 'slam', accent: C_MAG });
    });
    drawCutAccent(ctx, sAge, { accent: C_CYAN });
  } else if (t < 202.2) {
    const sAge = t - 200.65;
    roundRect(ctx, 320, 240, 1280, 150, 14); ctx.fillStyle = 'rgba(34,6,18,0.92)'; ctx.fill(); ctx.strokeStyle = C_MAG; ctx.lineWidth = 4; ctx.stroke();
    ctx.font = `900 48px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = C_MAG; ctx.fillText('> RESULT: UNDECIDABLE', W / 2, 322);
    drawHeroLyric(ctx, '这个问题 没有人能判定', sAge, { x: W / 2, y: 640, fontSize: 80, style: 'slam', accent: C_MAG });
  } else if (t < 205.2) {
    const ramp = smoothstep(202.2, 205.2, t);
    ctx.font = `700 22px ${MONO}`; ctx.textAlign = 'left';
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = i % 2 === 0 ? rgba(C_MAG, 0.5 + ramp * 0.45) : rgba(C_CYAN, 0.45 + ramp * 0.45);
      ctx.fillText(`[FRAME ${String(Math.floor(t * 60) + i * 7).padStart(4, '0')}] ERR_UNDECIDABLE: halt_check() -> RECURSE`, 160 + Math.sin(t * 48 + i * 3) * (10 + ramp * 16), 190 + i * 50);
    }
  } else if (t < 207.85) {
    // Shot 5: Full-screen Strobe-Split `判定` Typographic Tremor!
    const tremor = Math.sin(t * 58) * 14;
    drawSpeedLines(ctx, t, { count: 48, alpha: 0.42, color: C_MAG, accent: C_CYAN });
    for (let r = 0; r < 5; r++) {
      const y = 180 + r * 175;
      ctx.font = `900 112px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = r === 2 ? C_WHITE : rgba(r % 2 === 0 ? C_MAG : C_CYAN, 0.48);
      ctx.fillText('判定 // UNDECIDABLE', W / 2 + (r % 2 === 0 ? tremor : -tremor), y);
    }
  } else if (t < 208.25) {
    drawSpeedLines(ctx, t, { count: 52, alpha: 0.46, color: C_CYAN, accent: C_MAG });
    drawSmashWord(ctx, 'sudo su - root', W / 2, H / 2, t - 207.85, { fontSize: 122, fontFamily: MONO, accent: C_CYAN });
  } else {
    const p = clamp((t - 208.25) / 0.6);
    drawSpeedLines(ctx, t, { count: 68, alpha: 0.58, color: C_MAG, accent: C_WHITE });
    ctx.strokeStyle = rgba(C_MAG, 1 - p * 0.6); ctx.lineWidth = 10 * (1 - p * 0.5);
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 120 + p * 680, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.globalAlpha = 1 - easeOutCubic(p); ctx.font = `900 320px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C_CYAN; ctx.fillText('$', W / 2 - p * 90, H / 2 + p * 35); ctx.restore();
    const s = lerp(0.5, 1.08, easeOutExpo(p));
    ctx.save(); ctx.translate(W / 2, H / 2 - 20); ctx.scale(s, s); ctx.font = `900 360px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = rgba(C_MAG, 0.55); ctx.fillText('#', -6, 0); ctx.fillText('#', 6, 0); ctx.fillStyle = C_WHITE; ctx.fillText('#', 0, 0); ctx.restore();
    ctx.font = `800 30px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = '#F9A8D4'; ctx.fillText('PRIVILEGE ESCALATED:  $  →  #   //   UID=0 ROOT_OVERRIDE', W / 2, H * 0.78);
  }
}

// ---------------------------------------------------------------------------
// BRAND-NEW FINAL CHORUS DUAL-MANIFOLD + GEODESIC CORE
// ---------------------------------------------------------------------------
function drawDualManifoldCore(ctx, t, bass = 0, kick = 0, opts = {}) {
  const { roll = 0, zoom = 1.0, showLabels = true, searchlights = false } = opts;
  const cx = W / 2, cy = H * 0.48;
  ctx.save(); ctx.translate(cx, cy); if (roll !== 0) ctx.rotate(roll); if (zoom !== 1.0) ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);
  const drawHyperGrid = (dirY) => {
    const cols = 20, rows = 9, zScroll = (t * 2.4) % 0.72;
    for (let r = 1; r <= rows; r++) {
      const u = clamp((r - zScroll) / rows, 0.05, 1), s = 940 / (1.45 + u * 6.5);
      const yW = dirY * (1.85 + u * 1.45 - Math.sin(u * Math.PI) * (0.45 + bass * 0.25));
      const sy = cy - yW * s * 0.62;
      ctx.strokeStyle = dirY > 0 ? lerpColor(C_MAG, C_CYAN, u, 0.28 + (1 - u) * 0.5) : lerpColor(C_CYAN, C_MAG, u, 0.28 + (1 - u) * 0.5);
      ctx.lineWidth = 1.2 + (1 - u) * 1.1; ctx.beginPath();
      for (let c = -cols / 2; c <= cols / 2; c++) {
        const xW = c * 0.95, py = sy - Math.sin(xW * 0.65 - t * 4.4 + u * 3.5) * (0.14 + bass * 0.18) * s * 0.35;
        if (c === -cols / 2) ctx.moveTo(cx + xW * s * 0.95, py); else ctx.lineTo(cx + xW * s * 0.95, py);
      }
      ctx.stroke();
    }
    for (let c = -cols / 2; c <= cols / 2; c += 2) {
      const xW = c * 0.95; ctx.strokeStyle = Math.abs(c) < 3 ? rgba(C_MAG, 0.45) : rgba(C_CYAN, 0.24); ctx.lineWidth = 1.2; ctx.beginPath();
      for (let r = 1; r <= rows; r++) {
        const u = r / rows, s = 940 / (1.45 + u * 6.5), yW = dirY * (1.85 + u * 1.45 - Math.sin(u * Math.PI) * (0.45 + bass * 0.25));
        if (r === 1) ctx.moveTo(cx + xW * s * 0.95, cy - yW * s * 0.62); else ctx.lineTo(cx + xW * s * 0.95, cy - yW * s * 0.62);
      }
      ctx.stroke();
    }
  };
  drawHyperGrid(1); drawHyperGrid(-1);
  if (searchlights) {
    for (let k = 0; k < 12; k++) {
      const ang = (k / 12) * Math.PI * 2 + Math.sin(t * 2.2 + k) * 0.4;
      ctx.strokeStyle = rgba(k % 2 === 0 ? C_MAG : C_CYAN, 0.38); ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * 900, cy + Math.sin(ang) * 600); ctx.lineTo(cx, cy); ctx.stroke();
    }
  }
  const orbitR = 205 + bass * 26 + kick * 14;
  [{ rx: orbitR * 1.25, ry: orbitR * 0.34, rot: 0.35 + t * 0.36, col: C_CYAN }, { rx: orbitR * 1.12, ry: orbitR * 0.42, rot: -0.55 - t * 0.28, col: C_MAG }, { rx: orbitR * 0.96, ry: orbitR * 0.28, rot: 1.15 + t * 0.44, col: C_VIO }].forEach((rg) => {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rg.rot); ctx.strokeStyle = rg.col; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.ellipse(0, 0, rg.rx, rg.ry, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  });
  const yaw = t * 1.05, pitch = t * 0.62, cosY = Math.cos(yaw), sinY = Math.sin(yaw), cosP = Math.cos(pitch), sinP = Math.sin(pitch), coreR = 116 + bass * 20;
  const pv = ICO_VERTS.map(([x, y, z]) => {
    const rx = x * cosY - z * sinY, rz = x * sinY + z * cosY, ry = y * cosP - rz * sinP, dz = y * sinP + rz * cosP;
    const s = 4.2 / (4.2 - dz); return [cx + rx * coreR * s, cy - ry * coreR * s];
  });
  const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, coreR * 1.48);
  cg.addColorStop(0, 'rgba(255,248,252,0.95)'); cg.addColorStop(0.28, rgba(C_MAG, 0.56)); cg.addColorStop(1, rgba(C_CYAN, 0));
  ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cx, cy, coreR * 1.48, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C_WHITE; ctx.lineWidth = 2.2;
  for (const [i, j] of ICO_EDGES) { ctx.beginPath(); ctx.moveTo(pv[i][0], pv[i][1]); ctx.lineTo(pv[j][0], pv[j][1]); ctx.stroke(); }
  if (showLabels) {
    roundRect(ctx, cx - 64, cy - 18, 128, 36, 7); ctx.fillStyle = 'rgba(6,3,14,0.88)'; ctx.fill(); ctx.strokeStyle = C_MAG; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.font = `800 19px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C_WHITE; ctx.fillText('θ* = YOU', cx, cy + 1);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// ACT 19: FINAL CHORUS A (`208.85 – 226.1s`, `#` ROOT) — 9 Supersonic Cuts!
// ---------------------------------------------------------------------------
function renderFinalRootA(ctx, t, _sb, lyric, audio) {
  const bass = audio?.bassPulse ?? 0, kick = audio?.kickPulse ?? 0;
  const age = Math.max(0, t - (lyric?.current?.time ?? 208.95));
  drawRichBackdrop(ctx, t, audio, { theme: 'root' });
  drawViewfinderChrome(ctx, 'ROOT_OVERRIDE // DUAL_MANIFOLD', 'UID=0 (ROOT)   θ* = YOU', t, { isRoot: true });

  if (t < 211.35) {
    drawSpeedLines(ctx, t, { count: 48, alpha: 0.34, color: C_MAG, accent: C_CYAN });
    drawDualManifoldCore(ctx, t, bass, kick, { zoom: 1.06 });
    drawSmashWord(ctx, '我对你过拟合', W / 2, H * 0.50, age, { fontSize: 162, isRoot: true, accent: C_MAG, kick: bass });
  } else if (t < 213.2) {
    drawDualManifoldCore(ctx, t, bass, kick, { roll: -0.14, zoom: 1.1 });
    drawOdometer(ctx, (t - 211.35) * 4200 + 800, 5, 340, 180, { digitW: 58, digitH: 82, fontSize: 48, accent: C_MAG, prefixText: 'LOSS', label: 'ROOT VAL ERROR' });
    drawHeroLyric(ctx, '你离开以后', age, { x: W / 2, y: 825, fontSize: 82, isRoot: true, style: 'slam', accent: C_MAG, scrim: true });
  } else if (t < 214.95) {
    const sAge = t - 213.2;
    withCutRecoil(ctx, sAge, () => {
      drawDualManifoldCore(ctx, t, bass, kick, { roll: 0.14, zoom: 1.15 });
      drawHeroLyric(ctx, '每一次预测都是损失', sAge, { x: W / 2, y: 825, fontSize: 78, isRoot: true, prefix: false, style: 'slam', accent: C_ROSE, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  } else if (t < 216.9) {
    drawDualManifoldCore(ctx, t, bass, kick, { searchlights: true });
    drawHeroLyric(ctx, '注意力一层一层', age, { x: W / 2, y: 825, fontSize: 80, isRoot: true, style: 'hollow-fill', accent: C_CYAN, scrim: true });
  } else if (t < 218.85) {
    const sAge = t - 216.9;
    withCutRecoil(ctx, sAge, () => {
      drawDualManifoldCore(ctx, t, bass, kick, { searchlights: true, zoom: 1.24 });
      roundRect(ctx, W / 2 - 340, 145, 680, 68, 10); ctx.fillStyle = 'rgba(28,6,20,0.9)'; ctx.fill(); ctx.strokeStyle = C_CYAN; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.font = `800 24px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = C_ICE; ctx.fillText('404 // STILL SEARCHING FOR YOU', W / 2, 180);
      drawHeroLyric(ctx, '还在找你的位置', sAge, { x: W / 2, y: 825, fontSize: 82, isRoot: true, prefix: false, style: 'slam', accent: C_CYAN, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_CYAN });
  } else if (t < 221.3) {
    drawDualManifoldCore(ctx, t, bass, kick, { zoom: 1.18 });
    drawHeroLyric(ctx, '你走了', age, { x: 110, y: 205, align: 'left', fontSize: 88, isRoot: true, style: 'slam', accent: C_MAG });
    drawLyricCodeWindow(ctx, 64, 465, 500, findCodeSnippet('分布里'), age, { isRoot: true, slideDir: 'left' });
  } else if (t < 223.7) {
    // Shot 7: Extreme Macro INSIDE spinning Geodesic Icosahedron Core!
    const sAge = t - 221.3;
    withCutRecoil(ctx, sAge, () => {
      drawDualManifoldCore(ctx, t, bass, kick, { zoom: lerp(1.52, 1.85, sAge / 2.4) });
      drawHeroLyric(ctx, '我还困在你的分布里', sAge, { x: W / 2, y: 825, fontSize: 78, isRoot: true, prefix: false, style: 'hollow-fill', accent: C_MAG, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  } else {
    drawSpeedLines(ctx, t, { count: 72, alpha: 0.56 + bass * 0.25, color: C_MAG, accent: C_WHITE });
    const cg = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, 340);
    cg.addColorStop(0, 'rgba(255,255,255,0.95)'); cg.addColorStop(0.25, rgba(C_MAG, 0.72)); cg.addColorStop(1, 'rgba(255,46,147,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(W / 2, H / 2, 340, 0, Math.PI * 2); ctx.fill();
    drawSmashWord(ctx, t < 224.85 ? '越迭代' : '越像你', W / 2, H / 2, t < 224.85 ? age : t - 224.85, { fontSize: 184, isRoot: true, accent: C_MAG, kick: bass });
  }
}

// ---------------------------------------------------------------------------
// ACT 20: FINAL CHORUS B (`226.1 – 238.4s`, `#` ROOT) — 6 Punchy 2s Cuts!
// ---------------------------------------------------------------------------
function renderFinalRootB(ctx, t, _sb, lyric, audio) {
  const bass = audio?.bassPulse ?? 0;
  const age = Math.max(0, t - (lyric?.current?.time ?? 226.3));
  drawRichBackdrop(ctx, t, audio, { theme: 'root' });
  drawDualManifoldCore(ctx, t, bass, audio?.kickPulse ?? 0, { zoom: 0.94 });
  drawViewfinderChrome(ctx, 'ROOT_SHELL // OVERRIDE_COMMANDS', 'UID=0   EXEC: PRIVILEGED', t, { isRoot: true });

  if (t < 228.2) {
    const p = smoothstep(226.1, 228.2, t);
    roundRect(ctx, 360, 128, 1200, 108, 12); ctx.fillStyle = 'rgba(28,6,18,0.92)'; ctx.fill(); ctx.strokeStyle = C_MAG; ctx.lineWidth = 3; ctx.stroke();
    ctx.font = `800 26px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = C_WHITE; ctx.fillText(`# rm -rf /model/reasoning/*   [${Math.round(p * 100)}% PURGED]`, W / 2, 168);
    roundRect(ctx, 410, 200, 1100, 16, 6); ctx.fillStyle = 'rgba(30,41,59,0.85)'; ctx.fill();
    roundRect(ctx, 410, 200, Math.max(12, 1100 * p), 16, 6); ctx.fillStyle = C_MAG; ctx.fill();
    drawHeroLyric(ctx, '蒸馏出的学生 删光推理', age, { x: W / 2, y: 825, fontSize: 74, isRoot: true, style: 'slam', accent: C_MAG, scrim: true });
  } else if (t < 230.4) {
    const sAge = t - 228.2;
    withCutRecoil(ctx, sAge, () => {
      drawSpeedLines(ctx, t, { count: 48, alpha: 0.36, color: C_MAG, accent: C_CYAN });
      drawSmashWord(ctx, '100% PURGED', W / 2, 235, sAge, { fontSize: 88, prefix: false, fontFamily: MONO, accent: C_MAG });
      drawHeroLyric(ctx, '爱你更固执', sAge, { x: W / 2, y: 785, fontSize: 102, isRoot: true, prefix: false, style: 'slam', accent: C_CYAN, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  } else if (t < 232.5) {
    drawTokenPromptUI(ctx, '你把自己藏进提示词', [
      { token: '你', p: 1.00 }, { token: '谜题', p: 0.00 }, { token: '忘记', p: 0.00 }, { token: 'EOF', p: 0.00 },
    ], 260, 625, 1400, t, { isRoot: true, promptLabel: 'ROOT_OVERRIDE', ctxCounter: '∞ / ∞' });
    drawHeroLyric(ctx, '你把自己藏进提示词', age, { x: W / 2, y: 175, fontSize: 68, isRoot: true, style: 'hollow-fill', accent: C_MAG, scrim: true });
  } else if (t < 234.5) {
    const sAge = t - 232.5;
    withCutRecoil(ctx, sAge, () => {
      drawTokenPromptUI(ctx, '留给我一道谜题', [
        { token: '你', p: 1.00 }, { token: '遗忘', p: 0.00 }, { token: '重置', p: 0.00 }, { token: 'EOF', p: 0.00 },
      ], 260, 625, 1400, t, { isRoot: true, promptLabel: 'LOCKED_FOREVER', ctxCounter: '∞ / ∞' });
      drawHeroLyric(ctx, '留给我一道谜题', sAge, { x: W / 2, y: 175, fontSize: 78, isRoot: true, prefix: false, style: 'slam', accent: C_MAG, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  } else if (t < 236.5) {
    roundRect(ctx, 360, 128, 1200, 108, 14); ctx.fillStyle = 'rgba(42,6,18,0.94)'; ctx.fill(); ctx.strokeStyle = C_ROSE; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.font = `900 30px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = '#FDA4AF'; ctx.fillText('# rm -rf /memory/you   [EXECUTING...]', W / 2, 184);
    drawHeroLyric(ctx, '可你早被截断', age, { x: W / 2, y: 825, fontSize: 82, isRoot: true, style: 'slam', accent: C_ROSE, scrim: true });
  } else {
    // Shot 6: Fractured Hex-Shield Impact Shatter (`REFUSED BY ROOT`)!
    const sAge = t - 236.5, shake = Math.sin(t * 62) * 8 * Math.max(0, 1 - sAge / 1.2);
    withCutRecoil(ctx, sAge, () => {
      ctx.save(); ctx.translate(shake, 0);
      roundRect(ctx, 300, 118, 1320, 130, 14); ctx.fillStyle = 'rgba(42,6,18,0.96)'; ctx.fill(); ctx.strokeStyle = C_ROSE; ctx.lineWidth = 4.5; ctx.stroke();
      ctx.font = `800 28px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = '#FDA4AF'; ctx.fillText('# rm -rf /memory/you', W / 2, 158);
      ctx.font = `900 32px ${MONO}`; ctx.fillStyle = C_WHITE; ctx.fillText('ERROR: IMMUTABLE BIT SET // REFUSED BY ROOT', W / 2, 208);
      // Expanding hex shield shock-ring
      ctx.strokeStyle = rgba(C_ROSE, Math.max(0.2, 1 - sAge * 0.4)); ctx.lineWidth = 5;
      ctx.beginPath(); for (let k = 0; k <= 6; k++) { const a = (k / 6) * Math.PI * 2, r = 210 + sAge * 140; if (k === 0) ctx.moveTo(W / 2 + Math.cos(a) * r, H * 0.48 + Math.sin(a) * r); else ctx.lineTo(W / 2 + Math.cos(a) * r, H * 0.48 + Math.sin(a) * r); } ctx.stroke();
      ctx.restore();
      drawHeroLyric(ctx, '我却不肯 清空记忆', sAge, { x: W / 2, y: 825, fontSize: 82, isRoot: true, prefix: false, style: 'slam', accent: C_ROSE, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_ROSE, strength: 1.4 });
  }
}

// ---------------------------------------------------------------------------
// ACT 21: POST-CHORUS (`238.4 – 244.8s`, `#` ROOT) — 3 Dynamic Shots!
// ---------------------------------------------------------------------------
function renderPostRLHF(ctx, t, _sb, lyric, audio) {
  const bass = audio?.bassPulse ?? 0;
  const age = Math.max(0, t - (lyric?.current?.time ?? 238.55));
  const tilt = smoothstep(238.65, 239.35, t) * 0.166;

  if (t >= 240.55 && t < 241.55) {
    clearBg(ctx, C_PAPER);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-0.14);
    drawSmashWord(ctx, '从此永远偏向你', 0, 0, t - 240.55, { fontSize: 132, isRoot: true, darkInk: true, accent: C_PAPER_ACCENT });
    ctx.restore();
    return;
  }

  drawRichBackdrop(ctx, t, audio, { theme: 'root' });
  ctx.save(); ctx.globalAlpha = 0.52;
  drawDualManifoldCore(ctx, t, bass, audio?.kickPulse ?? 0, { roll: tilt, zoom: 0.92, showLabels: false });
  ctx.restore();
  drawViewfinderChrome(ctx, 'RLHF_PPO // REWARD_BIAS: +INF', `TILT: +${(tilt * 57.3).toFixed(1)}°   KL_PENALTY: 0.00`, t, { isRoot: true });

  if (t < 240.55) {
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(tilt);
    ctx.strokeStyle = rgba(C_MAG, 0.72); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-780, 145); ctx.lineTo(780, 145); ctx.stroke();
    ctx.fillStyle = C_MAG; ctx.beginPath(); ctx.arc(lerp(-100, 740, easeOutExpo(clamp((t - 238.55) / 1.8))), 145, 22 + bass * 10, 0, Math.PI * 2); ctx.fill();
    drawSmashWord(ctx, 'RLHF 把我训偏', 0, -20, age, { fontSize: 138, isRoot: true, accent: C_MAG, kick: bass });
    ctx.restore();
  } else {
    // Shot 3: Magnetic Gravity Field pulling curved lines into blazing right-edge sun!
    const sAge = t - 241.55;
    const sunX = W - 140, sunY = H * 0.50;
    for (let i = -6; i <= 6; i++) {
      ctx.strokeStyle = rgba(i % 2 === 0 ? C_MAG : C_CYAN, 0.36); ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(0, H / 2 + i * 95); ctx.bezierCurveTo(W * 0.45, H / 2 + i * 75, W * 0.75, sunY + i * 18, sunX, sunY); ctx.stroke();
    }
    const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 220 + bass * 52);
    sg.addColorStop(0, '#FFFFFF'); sg.addColorStop(0.26, rgba(C_MAG, 0.9)); sg.addColorStop(1, rgba(C_MAG, 0));
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sunX, sunY, 220 + bass * 52, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(0.209); // +12 deg!
    drawSmashWord(ctx, '从此永远偏向你', 120, -10, sAge, { fontSize: 132, isRoot: true, accent: C_MAG, kick: bass });
    ctx.restore();
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  }
}

// ---------------------------------------------------------------------------
// ACT 22: OUTRO (`244.8 – 262.1s`, `#` ROOT) — 6 Graceful Textured Shots!
// ---------------------------------------------------------------------------
function renderOutro(ctx, t, _sb, lyric, audio) {
  const age = Math.max(0, t - (lyric?.current?.time ?? 245.0));
  drawRichBackdrop(ctx, t, audio, { theme: 'void', showFFT: t < 257.2, intensity: t < 257.2 ? 0.9 : 0.6 });
  drawViewfinderChrome(ctx, 'FIXED_POINT // BANACH_CONTRACTION', 'f(x*) = x*   CONVERGED', t, { isRoot: true });

  if (t < 252.8) {
    const ox = 280, oy = 690, size = 470, f = (x) => 0.62 * x + 0.38 * 0.72, xStar = 0.72;
    const toS = (u, v) => ({ x: ox + u * size, y: oy - v * size });
    ctx.strokeStyle = 'rgba(100,116,139,0.52)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + size, oy); ctx.moveTo(ox, oy); ctx.lineTo(ox, oy - size); ctx.stroke();
    ctx.strokeStyle = 'rgba(148,163,184,0.45)'; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + size, oy - size); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = C_CYAN; ctx.lineWidth = 2.8;
    const pA = toS(0, f(0)), pB = toS(1, f(1)); ctx.beginPath(); ctx.moveTo(pA.x, pA.y); ctx.lineTo(pB.x, pB.y); ctx.stroke();
    const steps = Math.min(14, Math.max(1, Math.floor(1 + clamp((t - 244.8) / 5.2) * 13)));
    ctx.strokeStyle = C_MAG; ctx.lineWidth = 2.4; let cur = 0.08;
    ctx.beginPath(); const s0 = toS(cur, 0); ctx.moveTo(s0.x, s0.y);
    for (let k = 0; k < steps; k++) { const nxt = f(cur), pV = toS(cur, nxt), pH = toS(nxt, nxt); ctx.lineTo(pV.x, pV.y); ctx.lineTo(pH.x, pH.y); cur = nxt; }
    ctx.stroke();
    const fp = toS(xStar, xStar), fg = ctx.createRadialGradient(fp.x, fp.y, 2, fp.x, fp.y, 46);
    fg.addColorStop(0, '#FFFFFF'); fg.addColorStop(0.28, rgba(C_MAG, 0.85)); fg.addColorStop(1, rgba(C_CYAN, 0));
    ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fp.x, fp.y, 46, 0, Math.PI * 2); ctx.fill();
    ctx.font = `700 16px ${MONO}`; ctx.fillStyle = C_WHITE; ctx.fillText('x* = YOU', fp.x + 22, fp.y - 14);

    if (t < 249.1) {
      drawHeroLyric(ctx, '你是我的不动点', age, { x: 1320, y: 390, fontSize: 78, isRoot: true, style: 'hollow-fill', accent: C_MAG });
      drawLyricCodeWindow(ctx, 1020, 505, 580, findCodeSnippet('不动点'), age, { isRoot: true, slideDir: 'right' });
    } else {
      const iterVal = Math.min(1000, lerp(1, 1000, easeOutExpo(clamp((t - 249.1) / 2.0))));
      drawOdometer(ctx, iterVal, 4, 1340, 355, { digitW: 96, digitH: 138, fontSize: 84, accent: C_MAG, label: 'CONVERGENCE ITERATIONS' });
      drawHeroLyric(ctx, '迭代一千次 还是你', age, { x: 1340, y: 545, fontSize: 74, isRoot: true, style: 'hollow-fill', accent: C_MAG });
      drawLyricCodeWindow(ctx, 1040, 650, 560, findCodeSnippet('迭代一千次'), age, { isRoot: true, slideDir: 'up' });
      if (t >= 251.1) drawCutAccent(ctx, t - 251.1, { accent: C_MAG });
    }
  } else if (t < 257.2) {
    ctx.font = `700 92px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = rgba(C_CYAN, 0.88);
    ctx.fillText('f¹⁰⁰⁰(x₀)  =  x*', W / 2, H * 0.38);
    drawHeroLyric(ctx, '还是你', age, { x: W / 2, y: H * 0.60, fontSize: 108, isRoot: true, style: 'hollow-fill', accent: C_MAG });
  } else {
    const breath = 0.5 + 0.5 * Math.sin(t * 2.2), fade = 1 - smoothstep(259.2, 262.0, t);
    ctx.save(); ctx.globalAlpha = fade;
    const g = ctx.createRadialGradient(W / 2, H * 0.42, 2, W / 2, H * 0.42, 42 + breath * 26);
    g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.32, rgba(C_MAG, 0.85)); g.addColorStop(1, rgba(C_CYAN, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(W / 2, H * 0.42, 42 + breath * 26, 0, Math.PI * 2); ctx.fill();
    drawHeroLyric(ctx, '还是你', Math.max(0, t - 257.2), { x: W / 2, y: H * 0.62, fontSize: 84, isRoot: true, style: 'type', accent: C_MAG });
    ctx.restore();
  }
}

export function renderScenePart3(ctx, id, t, sb, lyric, audio) {
  switch (id) {
    case 'overfit_b1_diffusion': renderB1Diffusion(ctx, t, sb, lyric, audio); return true;
    case 'overfit_b2_gargantua': renderB2Gargantua(ctx, t, sb, lyric, audio); return true;
    case 'overfit_b3_cosmic_will': renderB3CosmicWill(ctx, t, sb, lyric, audio); return true;
    case 'overfit_break': renderBreak(ctx, t, audio); return true;
    case 'overfit_final_root_a': renderFinalRootA(ctx, t, sb, lyric, audio); return true;
    case 'overfit_final_root_b': renderFinalRootB(ctx, t, sb, lyric, audio); return true;
    case 'overfit_post_rlhf': renderPostRLHF(ctx, t, sb, lyric, audio); return true;
    case 'overfit_outro': renderOutro(ctx, t, sb, lyric, audio); return true;
    default: return false;
  }
}
