/**
 * `05.过拟合` — Acts 09–14 (1:36.2 – 2:40.6) — Hyper-Kinetic Textured Cut Edition
 * Archival Paper Backprop MLP + Macro Synapse Zoom + Frost Freeze Barrier + Frost Close-Up,
 * 6-DOF 3D Vector Fly-Through + Radar Lock + Cosine Caliper + Collinear Laser Merge,
 * 3D PCB Behavior Tree (7 tight micro-cuts w/ Overhead Circuit Radar & Split Telemetry),
 * 8-Shot Chorus 2 Overdrive, Vertical Distillation Cascade II, and 5-Shot Prompt Shear II.
 */
import {
  W, H, MONO, FONT_EN,
  C_CYAN, C_SKY, C_ICE, C_MAG, C_VIO, C_ROSE, C_WHITE,
  C_INK, C_PAPER_ACCENT, C_PAPER_CYAN,
  clamp, lerp, hash, easeOutCubic, easeOutExpo,
  rgba, roundRect,
  drawRichBackdrop, drawSpeedLines, Camera3D,
  drawHollowToFillTitle, drawSmashWord, drawHeroLyric,
  drawOdometer, drawPaperBlueprintBg,
  drawViewfinderChrome, findCodeSnippet, drawLyricCodeWindow,
  withCutRecoil, drawCutAccent,
} from './motionKit.js';
import {
  drawLossWellFunnel3D,
  drawTransformerDive3D,
  drawDiracMesh3D,
  drawBehaviorTreeScene,
  renderPromptGuillotine,
} from './scenesPart1.js';

const VEC_NODES = [];
for (let i = 0; i < 90; i++) {
  const a = hash(i * 3.1 + 1.1) * Math.PI * 2;
  const e = (hash(i * 5.7 + 2.3) - 0.5) * 1.9;
  const r = 1.2 + hash(i * 7.3 + 4.9) * 3.2;
  VEC_NODES.push({
    x: Math.cos(a) * Math.cos(e) * r,
    y: Math.sin(e) * r * 0.72,
    z: Math.sin(a) * Math.cos(e) * r,
    cos: 0.14 + hash(i * 11.3) * 0.52,
  });
}
const VEC_EDGES = [];
for (let i = 0; i < VEC_NODES.length; i++) {
  const ds = [];
  for (let j = 0; j < VEC_NODES.length; j++) {
    if (i === j) continue;
    const dx = VEC_NODES[i].x - VEC_NODES[j].x, dy = VEC_NODES[i].y - VEC_NODES[j].y, dz = VEC_NODES[i].z - VEC_NODES[j].z;
    ds.push({ j, d: dx * dx + dy * dy + dz * dz });
  }
  ds.sort((p, q) => p.d - q.d);
  for (let k = 0; k < 2; k++) if (ds[k].d < 3.6) VEC_EDGES.push([i, ds[k].j]);
}

// ---------------------------------------------------------------------------
// ACT 09: VERSE 2A (`96.2 – 104.5s`) — 4 Archival Paper Shots!
// ---------------------------------------------------------------------------
function drawMLPBlueprint(ctx, t, isFreeze, opts = {}) {
  const { zoom = 1.0, panX = 0, panY = 0, frostProg = 1.0 } = opts;
  drawPaperBlueprintBg(ctx, t, {
    headerLeft: 'APPENDIX B // BACKPROPAGATION MLP',
    headerSub: isFreeze ? 'LAST_LAYER: requires_grad = False' : 'LR = 1e-6 · GENTLE DESCENT',
  });
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2 + panX, -H / 2 + panY);
  const layers = [
    { x: 340, n: 4, label: 'INPUT' }, { x: 740, n: 6, label: 'HIDDEN h₁' },
    { x: 1140, n: 6, label: 'HIDDEN h₂' }, { x: 1540, n: 3, label: 'LAYER[-1]' },
  ];
  const nodePos = layers.map((ly) => {
    const arr = [], span = (ly.n - 1) * 90;
    for (let i = 0; i < ly.n; i++) arr.push([ly.x, 470 - span / 2 + i * 90]);
    return arr;
  });
  for (let l = 0; l < layers.length - 1; l++) {
    const isLast = l === layers.length - 2;
    for (let i = 0; i < nodePos[l].length; i++) for (let j = 0; j < nodePos[l + 1].length; j++) {
      const [x1, y1] = nodePos[l][i], [x2, y2] = nodePos[l + 1][j];
      ctx.strokeStyle = isFreeze && isLast ? 'rgba(14,116,144,0.52)' : 'rgba(17,19,24,0.18)';
      ctx.lineWidth = isFreeze && isLast ? 1.8 : 1.1;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      if ((i + j) % 3 === 0) {
        const u = ((t * (isFreeze && isLast ? 0.25 : 0.72) + i * 0.17 + j * 0.23) % 1);
        const pu = isFreeze && isLast ? (u < 0.78 ? u : 1.56 - u) : u;
        ctx.fillStyle = isFreeze && isLast ? C_PAPER_CYAN : C_PAPER_ACCENT;
        ctx.beginPath(); ctx.arc(lerp(x1, x2, pu), lerp(y1, y2, pu), 4.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  layers.forEach((ly, l) => {
    const frozenCol = isFreeze && l === 3;
    nodePos[l].forEach(([nx, ny]) => {
      ctx.beginPath(); ctx.arc(nx, ny, 22, 0, Math.PI * 2);
      ctx.fillStyle = frozenCol ? '#CFFAFE' : '#FCFBF7'; ctx.fill();
      ctx.strokeStyle = frozenCol ? C_PAPER_CYAN : (l === 0 ? C_PAPER_ACCENT : C_INK);
      ctx.lineWidth = frozenCol ? 4.2 : 2.8; ctx.stroke();
    });
    ctx.font = `800 16px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = frozenCol ? C_PAPER_CYAN : C_INK;
    ctx.fillText(ly.label, ly.x, 765);
  });
  if (isFreeze) {
    const fx = 1435, fy = 265, fw = 210, fh = 410 * frostProg;
    roundRect(ctx, fx, fy, fw, fh, 12);
    ctx.fillStyle = 'rgba(34,211,238,0.24)'; ctx.fill(); ctx.strokeStyle = C_PAPER_CYAN; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.0;
    for (let k = 0; k < 6; k++) {
      const sy = fy + 40 + k * 62; if (sy > fy + fh) break;
      ctx.beginPath(); ctx.moveTo(fx + 10, sy); ctx.lineTo(fx + 75, sy + (k % 2 === 0 ? -18 : 22)); ctx.lineTo(fx + fw - 14, sy + (k % 2 === 0 ? 12 : -14)); ctx.stroke();
    }
    ctx.save(); ctx.translate(1540, 210); ctx.rotate(-0.07);
    ctx.strokeStyle = C_PAPER_CYAN; ctx.lineWidth = 4.5; ctx.strokeRect(-185, -36, 370, 72);
    ctx.font = `900 24px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C_PAPER_CYAN;
    ctx.fillText('LAYER[-1] FROZEN', 0, 0); ctx.restore();
  }
  ctx.restore();
}

function renderV2Freeze(ctx, t, _sb, lyric) {
  const age = Math.max(0, t - (lyric?.current?.time ?? 96.85));
  if (t < 98.5) {
    drawMLPBlueprint(ctx, t, false, { zoom: lerp(1.0, 1.04, (t - 96.2) / 2.3) });
    drawHeroLyric(ctx, '你把学习率调得很低', age, { x: 96, y: 158, align: 'left', fontSize: 72, darkInk: true, style: 'hollow-fill', accent: C_PAPER_ACCENT });
    drawLyricCodeWindow(ctx, 96, 825, 560, findCodeSnippet('学习率'), age, { lightMode: true, slideDir: 'left' });
  } else if (t < 100.75) {
    // Shot 2: Archival Macro Synapse & Gentle Gradient Wave Zoom!
    const sAge = t - 98.5;
    drawPaperBlueprintBg(ctx, t, { headerLeft: 'APPENDIX B.2 // GRADIENT DAMPING', headerSub: '∂L/∂w · 1e-6' });
    ctx.save(); ctx.strokeStyle = C_PAPER_ACCENT; ctx.lineWidth = 4; ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const u = i / 140, x = 120 + u * (W - 240);
      const y = H * 0.50 + Math.sin(u * 14 - t * 2.2) * (120 * (1 - u * 0.55));
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.font = `800 28px ${MONO}`; ctx.fillStyle = C_INK; ctx.fillText('LR = 0.000001  // SLOW & GENTLE', 140, 290);
    ctx.restore();
    drawHeroLyric(ctx, '教我慢慢温柔', sAge, { x: W / 2, y: 745, fontSize: 92, prefix: false, darkInk: true, style: 'hollow-fill', accent: C_PAPER_ACCENT });
  } else if (t < 102.6) {
    const sAge = t - 100.75;
    drawMLPBlueprint(ctx, t, true, { frostProg: easeOutExpo(clamp(sAge / 0.55)) });
    drawHeroLyric(ctx, '又把最后一层冻结', sAge, { x: 96, y: 158, align: 'left', fontSize: 72, darkInk: true, style: 'slam', accent: C_PAPER_CYAN });
    drawLyricCodeWindow(ctx, 96, 825, 560, findCodeSnippet('冻结'), sAge, { lightMode: true, slideDir: 'up' });
  } else {
    // Shot 4: Macro Close-Up right on the Crystalline Frost Barrier!
    const sAge = t - 102.6;
    drawMLPBlueprint(ctx, t, true, { zoom: lerp(1.38, 1.52, sAge / 1.9), panX: -480, panY: 18, frostProg: 1.0 });
    drawHeroLyric(ctx, '怕我太快 把你看透', sAge, { x: 110, y: 785, align: 'left', fontSize: 78, prefix: false, darkInk: true, style: 'hollow-fill', accent: C_PAPER_CYAN });
  }
}

// ---------------------------------------------------------------------------
// ACT 10: VERSE 2B (`104.5 – 113.2s`) — 4 Tight 3D Vector Shots!
// ---------------------------------------------------------------------------
function renderV2Vector(ctx, t, _sb, lyric, audio) {
  const bass = audio?.bassPulse ?? 0;
  const age = Math.max(0, t - (lyric?.current?.time ?? 104.75));
  drawRichBackdrop(ctx, t, audio, { theme: 'cyber' });

  const drawCloud = (cam, isLocked) => {
    const pts = VEC_NODES.map((n) => ({ ...cam.project(n.x, n.y, n.z), cos: n.cos }));
    const origin = cam.project(0, 0, 0);
    ctx.strokeStyle = rgba(C_CYAN, isLocked ? 0.1 : 0.2); ctx.lineWidth = 1.0;
    for (const [i, j] of VEC_EDGES) if (pts[i].visible && pts[j].visible) { ctx.beginPath(); ctx.moveTo(pts[i].sx, pts[i].sy); ctx.lineTo(pts[j].sx, pts[j].sy); ctx.stroke(); }
    const scanIdx = Math.floor(t * 7.5) % pts.length;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]; if (!p.visible) continue;
      ctx.fillStyle = i === scanIdx && !isLocked ? C_WHITE : rgba(C_SKY, isLocked ? 0.28 : 0.85);
      ctx.beginPath(); ctx.arc(p.sx, p.sy, clamp(34 / p.depth, 2, 6), 0, Math.PI * 2); ctx.fill();
    }
    if (!isLocked && origin.visible && pts[scanIdx].visible) {
      ctx.strokeStyle = rgba(C_CYAN, 0.85); ctx.lineWidth = 1.8; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(origin.sx, origin.sy); ctx.lineTo(pts[scanIdx].sx, pts[scanIdx].sy); ctx.stroke(); ctx.setLineDash([]);
    }
    if (origin.visible) {
      const og = ctx.createRadialGradient(origin.sx, origin.sy, 2, origin.sx, origin.sy, 68 + bass * 30);
      og.addColorStop(0, '#FFFFFF'); og.addColorStop(0.26, rgba(C_MAG, 0.92)); og.addColorStop(1, rgba(C_MAG, 0));
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(origin.sx, origin.sy, 68 + bass * 30, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = C_MAG; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(origin.sx, origin.sy, isLocked ? 44 : 28, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(origin.sx, origin.sy, isLocked ? 74 : 46, -t * 2.8, -t * 2.8 + Math.PI * 1.25); ctx.stroke();
      ctx.font = `800 16px ${MONO}`; ctx.fillStyle = C_MAG; ctx.fillText('K = 1 // YOU', origin.sx + (isLocked ? 86 : 56), origin.sy + 5);
    }
  };

  if (t < 106.7) {
    const cam = new Camera3D({ x: Math.sin(t * 0.5) * 1.6, y: Math.cos(t * 0.4) * 0.8, z: 9.8, yaw: t * 0.35, pitch: Math.sin(t * 0.3) * 0.2, fov: 880 });
    drawCloud(cam, false);
    drawViewfinderChrome(ctx, 'EMBEDDING_SPACE // 6DOF_KNN', 'DIM: 4096   SCANNING...', t);
    drawHeroLyric(ctx, '我翻遍整个向量空间', age, { x: W / 2, y: 825, fontSize: 74, style: 'hollow-fill', accent: C_CYAN, scrim: true });
    drawLyricCodeWindow(ctx, 76, 155, 520, findCodeSnippet('向量空间'), age, { slideDir: 'left' });
  } else if (t < 108.7) {
    const sAge = t - 106.7;
    withCutRecoil(ctx, sAge, () => {
      const cam = new Camera3D({ x: 0, y: 0, z: lerp(8.2, 5.2, sAge / 2.0), yaw: t * 0.22, fov: 960 });
      drawCloud(cam, true);
      drawViewfinderChrome(ctx, 'NEAREST_NEIGHBOR // K=1', 'MATCH: YOU (UNIQUE)', t);
      drawHeroLyric(ctx, '最近的邻居 只有一个', sAge, { x: W / 2, y: 825, fontSize: 80, prefix: false, style: 'slam', accent: C_MAG, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  } else if (t < 111.0) {
    const sAge = t - 108.7, cp = easeOutExpo(clamp(sAge / 2.1));
    drawViewfinderChrome(ctx, 'COSINE_SIM // CALIPER_CLOSE', `cos(θ) = ${lerp(0.54, 0.9999, cp).toFixed(4)}`, t);
    const vx = 520, vy = 450, len = 820;
    const ang1 = -0.45 * (1 - cp), ang2 = 0.36 * (1 - cp);
    ctx.strokeStyle = rgba(C_CYAN, 0.25); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(vx, vy, 210, -0.55, 0.45); ctx.stroke();
    ctx.strokeStyle = C_CYAN; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(vx + Math.cos(ang1) * len, vy + Math.sin(ang1) * len); ctx.stroke();
    ctx.strokeStyle = C_MAG; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(vx + Math.cos(ang2) * len, vy + Math.sin(ang2) * len); ctx.stroke();
    ctx.font = `800 32px ${MONO}`; ctx.fillStyle = C_WHITE; ctx.fillText(`θ = ${((ang2 - ang1) * 57.3).toFixed(2)}°`, vx + 240, vy - 120);
    drawHeroLyric(ctx, '余弦相似度算到尽头', sAge, { x: W / 2, y: 815, fontSize: 74, style: 'hollow-fill', accent: C_CYAN, scrim: true });
  } else {
    // Shot 4: Collinear Laser Merge + `0.999999` Score Odometer!
    const sAge = t - 111.0;
    withCutRecoil(ctx, sAge, () => {
      drawSpeedLines(ctx, t, { count: 44, alpha: 0.3, color: C_MAG, accent: C_CYAN });
      drawViewfinderChrome(ctx, 'COLLINEAR_LOCK // 0.999999', 'ASSERT RESULT == YOU [PASS]', t);
      ctx.strokeStyle = C_WHITE; ctx.lineWidth = 10 + bass * 8;
      ctx.beginPath(); ctx.moveTo(140, 380); ctx.lineTo(W - 140, 380); ctx.stroke();
      ctx.strokeStyle = C_MAG; ctx.lineWidth = 28 + bass * 14; ctx.globalAlpha = 0.25;
      ctx.beginPath(); ctx.moveTo(140, 380); ctx.lineTo(W - 140, 380); ctx.stroke(); ctx.globalAlpha = 1;
      drawOdometer(ctx, 999999, 6, W / 2, 245, { digitW: 72, digitH: 102, fontSize: 60, accent: C_MAG, prefixText: '0.', label: 'COSINE SCORE' });
      drawHeroLyric(ctx, '最高分 还是你', sAge, { x: W / 2, y: 690, fontSize: 106, prefix: false, style: 'slam', accent: C_MAG, kick: bass, scrim: true });
      drawLyricCodeWindow(ctx, 1280, 740, 560, findCodeSnippet('余弦相似度'), sAge, { slideDir: 'right' });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  }
}

// ---------------------------------------------------------------------------
// ACT 11: PRE-CHORUS 2 (`113.2 – 128.4s`) — 7 Tight 3D PCB Shots!
// ---------------------------------------------------------------------------
function renderPre2(ctx, t, _sb, lyric, audio) {
  const age = Math.max(0, t - (lyric?.current?.time ?? 113.55));
  const bass = audio?.bassPulse ?? 0;
  drawRichBackdrop(ctx, t, audio, { theme: 'climax' });

  if (t < 115.5) {
    drawViewfinderChrome(ctx, 'BT_3D_PCB // BRANCH_IF', 'MIRRORED   EVAL: FALSE', t);
    drawBehaviorTreeScene(ctx, t, { mirrored: true, speed: 1.5, zoom: 1.38, panX: -280, panY: -50 });
    drawHeroLyric(ctx, 'if 你在 我就向前', age, { x: W / 2, y: 845, fontSize: 78, style: 'slam', accent: C_CYAN, scrim: true });
  } else if (t < 117.5) {
    const sAge = t - 115.5;
    drawViewfinderChrome(ctx, 'BT_3D_PCB // BRANCH_ELSE', 'RUNNING: stay(YESTERDAY)', t);
    drawBehaviorTreeScene(ctx, t, { mirrored: true, speed: 1.5, zoom: 1.4, panX: 310, panY: -70 });
    drawHeroLyric(ctx, 'else 我停在昨天', sAge, { x: W / 2, y: 845, fontSize: 82, style: 'slam', accent: C_MAG, scrim: true });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  } else if (t < 120.0) {
    drawViewfinderChrome(ctx, 'BEHAVIOR_TREE // 3D_PCB_OVERDRIVE', 'MIRRORED   SPEED: ×1.5', t);
    drawBehaviorTreeScene(ctx, t, { mirrored: true, speed: 1.5, is3D: true });
    drawHeroLyric(ctx, '行为树每条分支', age, { x: W / 2, y: 845, fontSize: 74, style: 'hollow-fill', accent: C_MAG, scrim: true });
    drawLyricCodeWindow(ctx, 64, 155, 480, findCodeSnippet('行为树'), age, { slideDir: 'left' });
  } else if (t < 122.1) {
    // Shot 4: Overhead Top-Down Circuit Radar!
    const sAge = t - 120.0;
    withCutRecoil(ctx, sAge, () => {
      drawViewfinderChrome(ctx, 'BT_RADAR // TOP_DOWN', 'ORTHOGONAL LOCKED', t);
      drawBehaviorTreeScene(ctx, t, { mirrored: true, speed: 1.8, is3D: true, topDown: true });
      drawHeroLyric(ctx, '都在重复同一个判断', sAge, { x: W / 2, y: 845, fontSize: 74, prefix: false, style: 'hollow-fill', accent: C_CYAN, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_CYAN });
  } else if (t < 124.2) {
    // Shot 5: Split Telemetry Overdrive + LOOP_COUNT Odometer!
    const sAge = t - 122.1;
    withCutRecoil(ctx, sAge, () => {
      drawViewfinderChrome(ctx, 'BT_OVERDRIVE // COUNTING', 'STACK_DEPTH: ∞', t);
      drawBehaviorTreeScene(ctx, t, { mirrored: true, speed: 2.0, zoom: 0.9, panX: 460, panY: 20 });
      drawOdometer(ctx, (t - 113.2) * 320, 5, 1460, 390, { digitW: 72, digitH: 104, fontSize: 60, accent: C_MAG, prefixText: '#', label: 'REPEAT COUNT' });
      drawHeroLyric(ctx, '都在重复同一个判断', sAge, { x: W / 2, y: 845, fontSize: 72, prefix: false, style: 'slam', accent: C_MAG, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  } else if (t < 126.3) {
    const sAge = t - 124.2;
    drawSpeedLines(ctx, t, { count: 40, alpha: 0.28 + bass * 0.2, color: C_MAG, accent: C_CYAN });
    drawViewfinderChrome(ctx, 'TEMP_ZERO // COLLAPSE_II', 'T = 0.00   ARGMAX: YOU', t);
    drawSmashWord(ctx, 'T = 0.00', W / 2, H * 0.42, sAge, { fontSize: 196, prefix: false, fontFamily: MONO, accent: C_MAG, kick: bass });
    drawHeroLyric(ctx, '温度调到零', sAge, { x: W / 2, y: H * 0.72, fontSize: 82, style: 'slam', accent: C_CYAN, scrim: true });
  } else {
    const sAge = t - 126.3;
    withCutRecoil(ctx, sAge, () => {
      drawSpeedLines(ctx, t, { count: 60, alpha: 0.42 + bass * 0.25, color: C_CYAN, accent: C_MAG });
      drawHeroLyric(ctx, '结果也不会改变', sAge, { x: W / 2, y: H * 0.50, fontSize: 108, prefix: false, style: 'slam', accent: C_MAG, kick: bass });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG, strength: 1.3 });
  }
}

// ---------------------------------------------------------------------------
// ACT 12: CHORUS 2 (`128.4 – 145.8s`) — 8 Tight Escalated Shots!
// ---------------------------------------------------------------------------
function renderC2Overdrive(ctx, t, _sb, lyric, audio) {
  const bass = audio?.bassPulse ?? 0, kick = audio?.kickPulse ?? 0;
  const age = Math.max(0, t - (lyric?.current?.time ?? 128.65));
  drawRichBackdrop(ctx, t, audio, { theme: 'climax' });

  if (t < 131.05) {
    const zoom = t >= 129.8 ? 1.24 : 1.0;
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
    const rows = 9, rh = H / rows;
    for (let r = 0; r < rows; r++) {
      const isCenter = r === 4, spd = isCenter ? 0 : (175 + (r % 3) * 85) * (r % 2 === 0 ? 1 : -1);
      const ox = ((t * spd) % 780 + 780) % 780 - 780;
      const phrase = r % 2 === 0 ? 'OVERFITTING  过拟合   ' : 'LOSS -> +INF  过拟合   ';
      ctx.font = `900 ${isCenter ? 96 : 62}px ${FONT_EN}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      if (isCenter) { ctx.fillStyle = rgba(C_MAG, 0.28); ctx.fillRect(0, r * rh - 8, W, rh + 16); }
      else { ctx.strokeStyle = r % 3 === 0 ? rgba(C_MAG, 0.36) : rgba(C_CYAN, 0.3); ctx.lineWidth = 1.6; for (let x = ox; x < W + 780; x += 780) ctx.strokeText(phrase, x, r * rh + rh / 2); }
    }
    ctx.restore();
    drawSmashWord(ctx, '我对你过拟合', W / 2, H / 2, age, { fontSize: 158, accent: C_MAG, kick: bass });
    drawViewfinderChrome(ctx, 'OVERFIT_WALL // II', 'EPOCH: 2048   LOCK: 100%', t);
    if (t >= 129.8) drawCutAccent(ctx, t - 129.8, { accent: C_MAG });
  } else if (t < 132.9) {
    drawLossWellFunnel3D(ctx, t, { zoom: 1.1, bass, spinSpeed: -0.5, accent: C_ROSE });
    drawViewfinderChrome(ctx, 'LOSS_SPIRAL // II', 'NO_SAMPLE -> +INF', t);
    drawHeroLyric(ctx, '没有你的样本', age, { x: 110, y: 205, align: 'left', fontSize: 78, style: 'slam', accent: C_CYAN });
  } else if (t < 134.7) {
    const sAge = t - 132.9, flip = Math.sin(clamp(sAge / 1.8) * Math.PI) * 0.28;
    withCutRecoil(ctx, sAge, () => {
      drawLossWellFunnel3D(ctx, t, { roll: flip, zoom: 1.38, bass, spinSpeed: -0.9, accent: C_ROSE });
      drawViewfinderChrome(ctx, 'LOSS_SPIRAL // ROLL_FLIP', 'VAL_LOSS: +INF', t);
      drawHeroLyric(ctx, '每一次预测都是损失', sAge, { x: W - 110, y: 805, align: 'right', fontSize: 74, prefix: false, style: 'slam', accent: C_MAG, rotate: 0.05, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_ROSE });
  } else if (t < 136.65) {
    drawTransformerDive3D(ctx, t, { dir: -1, bass, accent: C_ROSE, headline: '注意力一层一层' });
    drawViewfinderChrome(ctx, 'TRANSFORMER_ASCENT // L12->L01', 'ATTN[:, YOU] == 1.000', t);
  } else if (t < 138.6) {
    // Shot 6: Looking straight UP the blazing vertical COL[YOU] laser shaft!
    const sAge = t - 136.65;
    withCutRecoil(ctx, sAge, () => {
      drawViewfinderChrome(ctx, 'ATTENTION_SHAFT // COL[YOU]', 'ALL_HEADS: CONVERGED', t);
      for (let i = 0; i < 10; i++) {
        const ph = ((i / 10 + t * 0.65) % 1), s = 120 + Math.pow(ph, 1.5) * 1450;
        ctx.strokeStyle = rgba(i % 2 === 0 ? C_ROSE : C_CYAN, (1 - ph) * 0.52); ctx.lineWidth = 2.4;
        ctx.strokeRect(W / 2 - s * 0.72, H / 2 - s * 0.42, s * 1.44, s * 0.84);
      }
      const cg = ctx.createRadialGradient(W / 2, H / 2, 4, W / 2, H / 2, 160 + bass * 48);
      cg.addColorStop(0, '#FFFFFF'); cg.addColorStop(0.28, rgba(C_MAG, 0.88)); cg.addColorStop(1, rgba(C_MAG, 0));
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(W / 2, H / 2, 160 + bass * 48, 0, Math.PI * 2); ctx.fill();
      drawHeroLyric(ctx, '全落在你的位置', sAge, { x: W / 2, y: 815, fontSize: 82, prefix: false, style: 'slam', accent: C_ROSE, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  } else if (t < 141.0) {
    drawDiracMesh3D(ctx, t, { cx: W * 0.52, cy: H * 0.58, yaw: -0.45 + t * 0.28, pitch: 0.34, peakSharp: 2.6, peakAmp: 4.35, fov: 920, bass, kick, accent: C_ROSE });
    drawViewfinderChrome(ctx, 'DIRAC_SPIRE // WIDE_II', 'SUPPORT = { YOU }', t);
    drawHeroLyric(ctx, '你走了', age, { x: 96, y: 205, align: 'left', fontSize: 84, style: 'slam', accent: C_CYAN });
    drawLyricCodeWindow(ctx, 64, 480, 480, findCodeSnippet('分布里'), age, { slideDir: 'left' });
  } else if (t < 143.45) {
    // Shot 8: Top-Down Concentric Dirac Heat-Contour Radar!
    const sAge = t - 141.0;
    withCutRecoil(ctx, sAge, () => {
      drawViewfinderChrome(ctx, 'DENSITY_RADAR // TOP_DOWN', 'CONCENTRATION: 99.98%', t);
      for (let k = 1; k <= 12; k++) {
        const r = k * 34 + ((t * 68) % 34);
        ctx.strokeStyle = k <= 4 ? rgba(C_MAG, 0.78 - k * 0.12) : rgba(C_CYAN, 0.34 - k * 0.02);
        ctx.lineWidth = k <= 4 ? 3.0 : 1.5;
        ctx.beginPath(); ctx.arc(W / 2, H * 0.48, r, 0, Math.PI * 2); ctx.stroke();
      }
      drawHeroLyric(ctx, '我还困在你的分布里', sAge, { x: W / 2, y: 825, fontSize: 78, prefix: false, style: 'hollow-fill', accent: C_MAG, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_ROSE });
  } else {
    const merge = easeOutExpo(clamp((t - 143.45) / 1.8)), sep = (1 - merge) * 280;
    drawSpeedLines(ctx, t, { count: 46, alpha: 0.34 + bass * 0.22, color: C_MAG, accent: C_CYAN });
    drawViewfinderChrome(ctx, 'CONVERGENCE // MIRROR_TWIN', `COS_DELTA: ${(1 - merge).toFixed(4)}`, t);
    drawHollowToFillTitle(ctx, '越像你', W / 2 - sep, H * 0.52, merge, { fontSize: 184, fillColor: rgba(C_CYAN, 0.72), strokeColor: C_CYAN, prefix: false });
    drawHollowToFillTitle(ctx, '越像你', W / 2 + sep, H * 0.52, merge, { fontSize: 184, fillColor: rgba(C_MAG, 0.72), strokeColor: C_MAG, prefix: false });
    drawSmashWord(ctx, t < 144.35 ? '越迭代' : '越像你', W / 2, H * 0.52, t < 144.35 ? age : t - 144.35, { fontSize: 168, accent: C_WHITE, kick: bass });
  }
}

// ---------------------------------------------------------------------------
// ACT 13: CHORUS 2B (`145.8 – 150.0s`) — 2 Punchy Shots!
// ---------------------------------------------------------------------------
function renderC2Distill(ctx, t, sb, lyric, audio) {
  const bass = audio?.bassPulse ?? 0;
  const age = Math.max(0, t - (lyric?.current?.time ?? 146.1));
  const prog = clamp((t - sb.slide.start) / Math.max(0.1, sb.slide.end - sb.slide.start));
  drawRichBackdrop(ctx, t, audio, { theme: 'climax' });

  if (t < 147.9) {
    drawViewfinderChrome(ctx, 'DISTILLATION_II // VERTICAL_CASCADE', 'PRUNING: 99.9%', t);
    ['CoT_A', 'LOGIC', 'PRIOR_YOU', 'CRITIQUE', 'DOUBT'].forEach((lbl, i) => {
      const cx = 360 + i * 300, isKeep = i === 2;
      const fallY = isKeep ? 210 : 210 + easeOutExpo(clamp((prog - i * 0.05) / 0.5)) * 220;
      ctx.globalAlpha = isKeep ? 1 : clamp(1 - prog * 1.15);
      roundRect(ctx, cx - 115, fallY - 42, 230, 84, 10); ctx.fillStyle = isKeep ? rgba(C_CYAN, 0.2) : 'rgba(40,10,20,0.8)'; ctx.fill();
      ctx.strokeStyle = isKeep ? C_CYAN : C_ROSE; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.font = `800 22px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = isKeep ? C_WHITE : '#FDA4AF'; ctx.fillText(lbl, cx, fallY);
      if (!isKeep) { ctx.strokeStyle = C_ROSE; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - 105, fallY + 30); ctx.lineTo(cx + 105, fallY - 30); ctx.stroke(); }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = isKeep ? C_CYAN : rgba(C_ROSE, 0.2); ctx.lineWidth = isKeep ? 4 + bass * 4 : 1.4;
      ctx.beginPath(); ctx.moveTo(cx, fallY + 42); ctx.bezierCurveTo(cx, 500, W / 2, 430, W / 2, 540); ctx.stroke();
    });
    roundRect(ctx, W / 2 - 260, 540, 520, 140, 16); ctx.fillStyle = rgba(C_MAG, 0.2 + bass * 0.12); ctx.fill(); ctx.strokeStyle = C_MAG; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.font = `900 50px ${MONO}`; ctx.textAlign = 'center'; ctx.fillStyle = C_WHITE; ctx.fillText('STUDENT: LOVE_YOU', W / 2, 610);
    drawHeroLyric(ctx, '蒸馏出的学生 删掉推理', age, { x: W / 2, y: 815, fontSize: 70, style: 'hollow-fill', accent: C_MAG, scrim: true });
  } else {
    const sAge = t - 147.9;
    withCutRecoil(ctx, sAge, () => {
      drawSpeedLines(ctx, t, { count: 46, alpha: 0.34, color: C_MAG, accent: C_CYAN });
      drawViewfinderChrome(ctx, 'STUDENT_PRISM // LOCKED', 'LOVE_YOU: INVARIANT', t);
      roundRect(ctx, W / 2 - 420, 260, 840, 280, 22); ctx.fillStyle = rgba(C_MAG, 0.25); ctx.fill(); ctx.strokeStyle = C_MAG; ctx.lineWidth = 5; ctx.stroke();
      drawSmashWord(ctx, 'LOVE_YOU', W / 2, 400, sAge, { fontSize: 124, prefix: false, fontFamily: MONO, accent: C_MAG, kick: bass });
      drawHeroLyric(ctx, '爱你更固执', sAge, { x: W / 2, y: 745, fontSize: 98, prefix: false, style: 'slam', accent: C_CYAN, kick: bass, scrim: true });
    });
    drawCutAccent(ctx, sAge, { accent: C_MAG });
  }
}

export function renderScenePart2(ctx, id, t, sb, lyric, audio) {
  switch (id) {
    case 'overfit_v2_freeze': renderV2Freeze(ctx, t, sb, lyric); return true;
    case 'overfit_v2_vector': renderV2Vector(ctx, t, sb, lyric, audio); return true;
    case 'overfit_pre2': renderPre2(ctx, t, sb, lyric, audio); return true;
    case 'overfit_c2_overdrive': renderC2Overdrive(ctx, t, sb, lyric, audio); return true;
    case 'overfit_c2_distill': renderC2Distill(ctx, t, sb, lyric, audio); return true;
    case 'overfit_c2_prompt': renderPromptGuillotine(ctx, t, sb, lyric, { mode: 'vertical', startTime: 150.0, truncTime: 154.3 }); return true;
    default: return false;
  }
}
