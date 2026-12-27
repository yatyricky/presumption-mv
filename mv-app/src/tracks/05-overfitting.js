/**
 * Track 05: 《过拟合》 (OVERFITTING) — 22-Act Kinetic Motion-Graphics & 3D WebGPU Stage
 * Psychedelic Electronica / Acid 303 (118 BPM, A minor)
 * - Integrated full-screen kinetic typography (`lyricMode: 'overfit-integrated'`)
 * - 7 bespoke transitions (`whip-left`, `whip-up`, `zoom-through`, `shutter-glitch`,
 *   `flash-invert`, `roll-flip`, `paper-tear`, `dissolve`)
 * - Archival light-mode blueprint contrast cuts (`bloom: 0.08`)
 * - Shell prompt arc: `$` (`0:00–3:28.85`) escalating to ROOT `#` (`3:28.85–4:22.1`)
 */

const BEAT_SEC = 60 / 118; // 0.508474576s

function mkSlide({
  id, act, label, title, start, end,
  transStyle = 'whip-left', transitionType = 0, transitionDur = 0.42,
  intensity = 0.68, bloom = 0.34,
  primary = '#22D3EE', secondary = '#0E7490', accent = '#FF2E93', bg = '#03060E', swatch = '#22D3EE',
}) {
  return {
    id, act, label, title, url: '',
    start, end, lyricMode: 'overfit-integrated',
    transStyle, transitionType, transitionDur,
    fromScale: 1.0, toScale: 1.0, fromPan: [0.0, 0.0], toPan: [0.0, 0.0],
    rollAmp: 0.0, letterbox: 0.0, scanlines: 0.0, lightCutoff: 0.0, cutoffThresh: 0.48,
    multiEcho: 0.0, nocturneMood: 0.0, dreamBlur: 0.0, rigs: [],
    palette: { primary, secondary, accent, bg },
    intensity, bloom, ambient: 'bokeh', swatch,
  };
}

export const SLIDES = [
  mkSlide({ id: 'overfit_intro', act: '01', label: 'INTRO', title: 'POLAR RADAR · TITLE SMASH', start: 0.0, end: 16.5, transStyle: 'dissolve', transitionDur: 0.5, intensity: 0.45, bloom: 0.30, swatch: '#0E7490' }),
  mkSlide({ id: 'overfit_v1_boot', act: '02', label: 'VERSE 1A', title: '3D GRID · YOU.CFG', start: 16.5, end: 24.6, transStyle: 'zoom-through', transitionDur: 0.44, intensity: 0.58, bloom: 0.30, swatch: '#22D3EE' }),
  mkSlide({ id: 'overfit_v1_cpu', act: '03', label: 'VERSE 1B', title: 'CPU CHAMBERS · IRQ FLATLINE', start: 24.6, end: 35.5, transStyle: 'whip-left', transitionDur: 0.38, intensity: 0.68, bloom: 0.32, swatch: '#38BDF8' }),
  mkSlide({ id: 'overfit_v1_vonneumann', act: '04', label: 'VERSE 1C', title: 'VON NEUMANN · PAPER RIP', start: 35.5, end: 48.0, transStyle: 'flash-invert', transitionDur: 0.32, intensity: 0.72, bloom: 0.08, primary: '#0E7490', accent: '#E11D48', bg: '#EFECE4', swatch: '#EFECE4' }),
  mkSlide({ id: 'overfit_pre1', act: '05', label: 'PRE-CHORUS 1', title: 'BEHAVIOR TREE · 90° ORTHO', start: 48.0, end: 63.5, transStyle: 'whip-up', transitionDur: 0.40, intensity: 0.74, bloom: 0.32, primary: '#38BDF8', secondary: '#E879F9', swatch: '#38BDF8' }),
  mkSlide({ id: 'overfit_c1_funnel', act: '06', label: 'CHORUS 1A', title: 'LOSS FUNNEL · TRANSFORMER DIVE', start: 63.5, end: 80.9, transStyle: 'zoom-through', transitionDur: 0.34, intensity: 0.96, bloom: 0.38, swatch: '#FF2E93' }),
  mkSlide({ id: 'overfit_c1_distill', act: '07', label: 'CHORUS 1B', title: 'DISTILLATION · 70B -> 1', start: 80.9, end: 85.1, transStyle: 'shutter-glitch', transitionDur: 0.28, intensity: 0.90, bloom: 0.34, swatch: '#E879F9' }),
  mkSlide({ id: 'overfit_c1_prompt', act: '08', label: 'CHORUS 1C', title: 'PROMPT · SOFTMAX · GUILLOTINE', start: 85.1, end: 96.2, transStyle: 'whip-left', transitionDur: 0.32, intensity: 0.88, bloom: 0.34, swatch: '#F43F5E' }),
  mkSlide({ id: 'overfit_v2_freeze', act: '09', label: 'VERSE 2A', title: 'ARCHIVAL MLP · FROZEN LAYER', start: 96.2, end: 104.5, transStyle: 'flash-invert', transitionDur: 0.30, intensity: 0.66, bloom: 0.08, primary: '#0E7490', accent: '#E11D48', bg: '#EFECE4', swatch: '#EFECE4' }),
  mkSlide({ id: 'overfit_v2_vector', act: '10', label: 'VERSE 2B', title: '6DOF VECTOR · COSINE CALIPER', start: 104.5, end: 113.2, transStyle: 'paper-tear', transitionDur: 0.46, intensity: 0.72, bloom: 0.34, primary: '#38BDF8', secondary: '#1D4ED8', swatch: '#38BDF8' }),
  mkSlide({ id: 'overfit_pre2', act: '11', label: 'PRE-CHORUS 2', title: '3D PCB BT · OVERDRIVE ×1.5', start: 113.2, end: 128.4, transStyle: 'roll-flip', transitionDur: 0.38, intensity: 0.80, bloom: 0.34, primary: '#22D3EE', secondary: '#E879F9', swatch: '#E879F9' }),
  mkSlide({ id: 'overfit_c2_overdrive', act: '12', label: 'CHORUS 2A', title: 'TYPO WALL · ROLL FLIP · ASCENT', start: 128.4, end: 145.8, transStyle: 'flash-invert', transitionDur: 0.28, intensity: 0.98, bloom: 0.40, swatch: '#F43F5E' }),
  mkSlide({ id: 'overfit_c2_distill', act: '13', label: 'CHORUS 2B', title: 'VERTICAL DISTILLATION II', start: 145.8, end: 150.0, transStyle: 'whip-up', transitionDur: 0.30, intensity: 0.92, bloom: 0.36, swatch: '#E879F9' }),
  mkSlide({ id: 'overfit_c2_prompt', act: '14', label: 'CHORUS 2C', title: 'PROMPT · VERTICAL SHEAR II', start: 150.0, end: 160.6, transStyle: 'shutter-glitch', transitionDur: 0.30, intensity: 0.88, bloom: 0.34, swatch: '#F43F5E' }),
  mkSlide({ id: 'overfit_b1_diffusion', act: '15', label: 'BRIDGE I', title: 'DIFFUSION · 3D MANDALA', start: 160.6, end: 177.4, transStyle: 'zoom-through', transitionDur: 0.52, intensity: 0.76, bloom: 0.36, accent: '#E879F9', swatch: '#22D3EE' }),
  mkSlide({ id: 'overfit_b2_gargantua', act: '16', label: 'BRIDGE II', title: 'DROSTE · GARGANTUA RING', start: 177.4, end: 188.5, transStyle: 'roll-flip', transitionDur: 0.46, intensity: 0.98, bloom: 0.48, primary: '#E879F9', secondary: '#FF2E93', accent: '#FFF1F2', swatch: '#E879F9' }),
  mkSlide({ id: 'overfit_b3_cosmic_will', act: '17', label: 'BRIDGE III', title: 'COSMIC WILL · HEAT DEATH', start: 188.5, end: 196.2, transStyle: 'dissolve', transitionDur: 0.28, intensity: 0.92, bloom: 0.40, primary: '#F43F5E', secondary: '#0F172A', accent: '#FFF1F2', bg: '#020206', swatch: '#9F1239' }),
  mkSlide({ id: 'overfit_break', act: '18', label: 'BREAK', title: 'HALTING -> $ SUDO -> #', start: 196.2, end: 208.85, transStyle: 'flash-invert', transitionDur: 0.20, intensity: 0.40, bloom: 0.26, primary: '#22D3EE', secondary: '#0F172A', accent: '#F8FAFC', bg: '#020408', swatch: '#0F172A' }),
  mkSlide({ id: 'overfit_final_root_a', act: '19', label: 'FINAL CHORUS A', title: '# ROOT DUAL-MANIFOLD CORE', start: 208.85, end: 226.1, transStyle: 'flash-invert', transitionDur: 0.24, intensity: 1.0, bloom: 0.44, primary: '#FF2E93', secondary: '#22D3EE', accent: '#FFF1F2', swatch: '#FF2E93' }),
  mkSlide({ id: 'overfit_final_root_b', act: '20', label: 'FINAL CHORUS B', title: '# RM -RF // ROOT OVERRIDE', start: 226.1, end: 238.4, transStyle: 'shutter-glitch', transitionDur: 0.28, intensity: 0.98, bloom: 0.42, primary: '#FF2E93', secondary: '#22D3EE', accent: '#FFF1F2', swatch: '#F43F5E' }),
  mkSlide({ id: 'overfit_post_rlhf', act: '21', label: 'POST-CHORUS', title: '# RLHF GOES ASKEW (+9.5°)', start: 238.4, end: 244.8, transStyle: 'roll-flip', transitionDur: 0.30, intensity: 0.96, bloom: 0.36, primary: '#FF2E93', secondary: '#E879F9', accent: '#22D3EE', swatch: '#E879F9' }),
  mkSlide({ id: 'overfit_outro', act: '22', label: 'OUTRO', title: '# FIXED POINT · 1,000', start: 244.8, end: 262.1, transStyle: 'dissolve', transitionDur: 0.85, intensity: 0.38, bloom: 0.28, bg: '#02050B', swatch: '#22D3EE' }),
];

export const BURST_CUES = [];

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = Number.parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function lerpHex(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const r = Math.round(lerp(a[0], b[0], t));
  const g = Math.round(lerp(a[1], b[1], t));
  const bl = Math.round(lerp(a[2], b[2], t));
  return `#${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}`;
}
function smoothstep(e0, e1, x) {
  const u = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return u * u * (3 - 2 * u);
}

export function evaluateStoryboard(t) {
  const time = Math.max(0, t);
  let idx = SLIDES.length - 1;
  for (let i = 0; i < SLIDES.length; i++) {
    if (time < SLIDES[i].end) {
      idx = i;
      break;
    }
  }
  const cur = SLIDES[idx];
  const prev = idx > 0 ? SLIDES[idx - 1] : cur;
  const localTime = Math.max(0, time - cur.start);
  const dur = Math.max(0.001, cur.end - cur.start);
  const progress = Math.max(0, Math.min(1, localTime / dur));
  const mix = idx === 0 ? 1.0 : smoothstep(0, cur.transitionDur, localTime);

  const palette = {
    primary: lerpHex(prev.palette.primary, cur.palette.primary, mix),
    secondary: lerpHex(prev.palette.secondary, cur.palette.secondary, mix),
    accent: lerpHex(prev.palette.accent, cur.palette.accent, mix),
    bg: lerpHex(prev.palette.bg, cur.palette.bg, mix),
  };

  let glitch = 0.0;
  let invert = 0.0;
  let flash = 0.0;
  let buildZoom = 0.0;
  let etherFade = 0.0;
  let roll = 0.0;
  let nocturneMood = 0.0;
  let blackHoleAmt = 0.0;
  let bhCamDist = 13.5;
  let bhPitch = 0.16;
  let bhYaw = 0.0;
  let bhRoll = -0.12;
  let bhCooling = 0.0;
  let bhSpin = 1.0;
  let bhFade = 1.0;
  let bhCenterY = 0.0;

  // Dynamic bloom drop during archival white/black impact cut inside `overfit_post_rlhf`
  let bloom = lerp(prev.bloom, cur.bloom, mix);
  if (cur.id === 'overfit_post_rlhf' && time >= 240.55 && time < 241.35) {
    bloom = 0.08;
  }

  if (cur.id === 'overfit_intro') {
    etherFade = (1.0 - smoothstep(0.0, 2.2, time)) * 0.55;
  } else if (cur.id === 'overfit_c1_funnel' && time >= 79.35 && time <= 79.85) {
    const p = 1.0 - Math.abs((time - 79.6) / 0.25);
    glitch = Math.max(0, p) * 0.52;
    invert = Math.max(0, p) * 0.36;
  } else if (cur.id === 'overfit_c2_overdrive' && time >= 144.1 && time <= 144.6) {
    const p = 1.0 - Math.abs((time - 144.35) / 0.25);
    glitch = Math.max(0, p) * 0.58;
    invert = Math.max(0, p) * 0.42;
  } else if (cur.id === 'overfit_b2_gargantua') {
    if (time >= 181.7) {
      blackHoleAmt = 1.0;
      if (time < 184.0) {
        // Shot 3: Photon Ring Macro
        const u = Math.max(0, Math.min(1, (time - 181.7) / 2.3));
        bhCamDist = lerp(11.4, 9.5, u);
        bhPitch = lerp(0.14, 0.21, u);
        bhYaw = u * 0.42;
        bhRoll = lerp(-0.10, -0.04, u);
        bhCooling = 0.0;
        bhSpin = 1.35;
        bhFade = 1.0;
        bhCenterY = 0.0;
      } else if (time < 186.3) {
        // Shot 4: Wide Cinema Gargantua Orbit
        const u = Math.max(0, Math.min(1, (time - 184.0) / 2.3));
        bhCamDist = lerp(14.8, 13.0, u);
        bhPitch = lerp(0.15, 0.22, u);
        bhYaw = 0.65 + u * 0.55;
        bhRoll = lerp(-0.15, -0.11, u);
        bhCooling = 0.0;
        bhSpin = 1.15;
        bhFade = 1.0;
        bhCenterY = 0.02;
      } else {
        // Shot 5: Oblique Grazing Accretion Swoop
        const u = Math.max(0, Math.min(1, (time - 186.3) / 2.2));
        bhCamDist = lerp(10.8, 8.6, u);
        bhPitch = lerp(0.055, 0.095, u);
        bhYaw = 1.55 + u * 0.62;
        bhRoll = lerp(0.24, 0.18, u);
        bhCooling = 0.0;
        bhSpin = 1.65;
        bhFade = 1.0;
        bhCenterY = 0.0;
      }
    }
  } else if (cur.id === 'overfit_b3_cosmic_will') {
    const prog = Math.max(0, Math.min(1, (time - 188.5) / 7.7));
    blackHoleAmt = 1.0;
    bhCamDist = lerp(12.6, 6.8, smoothstep(0.0, 0.92, prog));
    bhPitch = lerp(0.22, 0.09, prog);
    bhYaw = 2.4 + prog * 0.85;
    bhRoll = lerp(-0.10, 0.0, prog);
    bhCooling = smoothstep(0.0, 0.72, prog);
    bhSpin = lerp(1.0, 0.24, prog);
    bhFade = 1.0 - smoothstep(194.2, 196.15, time);
    bhCenterY = 0.03;
  } else if (cur.id === 'overfit_break') {
    if (time >= 202.2 && time < 207.85) {
      const ramp = smoothstep(202.2, 207.8, time);
      buildZoom = ramp * 0.18;
      const freq = lerp(5.0, 15.0, ramp);
      glitch = Math.pow(Math.max(0, Math.sin(time * Math.PI * freq)), 6.0) * lerp(0.16, 0.36, ramp);
    } else if (time >= 208.25) {
      glitch = 0.28 * (1.0 - smoothstep(208.35, 208.78, time));
      flash = smoothstep(208.66, 208.85, time) * 0.72;
    }
  } else if (cur.id === 'overfit_final_root_a' && time >= 224.6 && time <= 225.1) {
    const p = 1.0 - Math.abs((time - 224.85) / 0.25);
    glitch = Math.max(0, p) * 0.62;
    invert = Math.max(0, p) * 0.44;
  } else if (cur.id === 'overfit_final_root_b' && time >= 234.5 && time <= 234.9) {
    glitch = 0.42;
  } else if (cur.id === 'overfit_outro') {
    nocturneMood = lerp(0.05, 0.38, progress);
    if (time >= 256.8) {
      etherFade = smoothstep(256.8, 262.05, time) * 0.94;
    }
  }

  return {
    index: idx,
    total: SLIDES.length,
    slide: cur,
    prevSlide: prev,
    localTime,
    progress,
    mix,
    transitionType: cur.transitionType,
    transStyle: cur.transStyle || 'whip-left',
    palette,
    intensity: lerp(prev.intensity, cur.intensity, mix),
    bloom,
    glitch,
    flash,
    invert,
    buildZoom,
    scale: 1.0,
    panX: 0.0,
    panY: 0.0,
    roll,
    lightLeak: 0.0,
    spotlight: 0.0,
    scanlines: 0.0,
    letterbox: 0.0,
    godRay: 0.0,
    lightCutoff: 0.0,
    cutoffThresh: 0.48,
    rayOriginX: 0.5,
    rayOriginY: 0.8,
    rayDirX: 0.0,
    rayDirY: -1.0,
    rayCone: 0.6,
    raySpread: 1.15,
    waterRipple: 0.0,
    waterHorizon: 0.35,
    waterPierMask: 0.0,
    dreamBlur: 0.0,
    multiEcho: 0.0,
    mirrorFold: 0.0,
    nocturneMood,
    prismHaze: 0.0,
    etherFade,
    filmHalation: 0.0,
    sunBleach: 0.0,
    risoGrain: 0.0,
    summerShimmer: 0.0,
    shimmerBandY: 0.44,
    apertureFrame: 0.0,
    localFxType: 0,
    localFxAmt: 0.0,
    seaRippleMode: 0,
    seaRippleAmt: 0.0,
    parallelRay: 0.0,
    freezeAt: 9999.0,
    ringGlow: 1.0,
    ringPulseAmt: 0.0,
    blackHoleAmt,
    bhCamDist,
    bhPitch,
    bhYaw,
    bhRoll,
    bhCooling,
    bhSpin,
    bhFade,
    bhCenterY,
    lyricMode: cur.lyricMode,
    ambient: cur.ambient,
    beatSec: BEAT_SEC,
  };
}

export const OVERFITTING_TRACK = {
  id: '05-overfitting',
  code: '05',
  shortLabel: '05 过拟合',
  title: '过拟合',
  subtitle: 'OVERFITTING',
  pageTitle: '过拟合 · OVERFITTING — Three.js WebGPU MV',
  album: '臆断',
  bpm: 118,
  bpmLabel: '118 BPM · PSYCHEDELIC ELECTRONICA',
  noDrums: false,
  durationFallback: 262.03,
  audioUrl: './tracks/05-overfitting/track.mp3',
  lrcUrl: './tracks/05-overfitting/lyrics.lrc',
  defaultOutputRel: '05.过拟合/过拟合-MV-1080p60.mp4',
  splashKicker: 'PSYCHEDELIC ELECTRONICA · 118 BPM · ACID 303',
  splashSub: '《臆断》TRACK 05 // OVERFITTING · 点击任意处播放音乐与 MV',
  idleShowcase: { start: 66.2, span: 24, speed: 0.75 },
  features: {
    dollarRain: false,
    mirrorAtmosphere: false,
    sunnyFunk: false,
    sunnyFunkAtmosphere: false,
    oldScar: false,
    oldScarAtmosphere: false,
    overfitting: true,
    overfittingAtmosphere: false,
    proceduralCodeStage: true,
    rigged2DProps: false,
  },
  lyricOptions: {
    instrumentalGaps: [
      [0, 16.5],
      [94.2, 96.7],
      [159.2, 160.9],
      [194.2, 196.5],
      [243.6, 244.9],
      [261.2, 263.0],
    ],
    fadeOutSec: 0.36,
    defaultMaxDur: 6.2,
    defaultGapThreshold: 8.5,
    lineCaps: [
      { match: '还是你', maxDur: 4.0, finalMaxDur: 4.5 },
      { match: '这个问题 没有人能判定', maxDur: 8.1 },
    ],
  },
  slides: SLIDES,
  burstCues: BURST_CUES,
  glitchCues: [],
  flashCues: [],
  evaluateStoryboard,
};
