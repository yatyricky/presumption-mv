/**
 * Track 06: 《ERISED》 (厄里斯魔镜) — 10-Act Visual & Shader Choreography
 * Designed by Gemini Carbon (High):
 * - Makoto Shinkai Volumetric God Rays (ZERO sweeping lightLeak / spotlight!)
 * - Wong Kar-wai 3-Layer Recursive Ghosting Trails
 * - Mirror-Axis Palindrome Folding
 * - Horizon-Masked Planar Water Refraction (zero wobble on dry wood/stone/pier!)
 * - Selective Tilt-Shift Peripheral Vertigo Defocus + Nocturnal Chiaroscuro + Ether Fade
 * - Extreme Art-House Restraint: 0 to 11 localized micro-accents per act.
 */

const SLIDE_BASE = './tracks/06-erised/slides';

export const SLIDES = [
  {
    id: 'erised_intro',
    act: '01',
    label: 'INTRO',
    title: 'CLOCKWORK & WATER',
    url: `${SLIDE_BASE}/slide_01_intro_clock.jpg`,
    start: 0.0,
    end: 26.1,
    lyricMode: 'mirror-attic',
    transitionType: 3,
    transitionDur: 1.5,
    fromScale: 1.01,
    toScale: 1.028,
    fromPan: [0.0, -0.004],
    toPan: [0.0, 0.004],
    rollAmp: 0.003,
    letterbox: 0.065,
    godRay: 0.0,
    lightCutoff: 0.8,
    cutoffThresh: 0.34,
    rayOrigin: [0.86, 0.69],
    rayTarget: [0.44, 0.34],
    rayCone: 0.8,
    raySpread: 1.18,
    waterRipple: 0.46,
    waterHorizon: 0.34,
    waterPierMask: 0.0,
    dreamBlur: 0.16,
    multiEcho: 0.0,
    mirrorFold: 0.0,
    nocturneMood: 0.0,
    palette: { primary: '#d8e6ff', secondary: '#7aa2f7', accent: '#f4c97a', bg: '#081229' },
    intensity: 0.28,
    bloom: 0.32,
    glitch: 0.0,
    ambient: 'bokeh',
    swatch: '#7aa2f7',
  },
  {
    id: 'erised_verse1a',
    act: '02',
    label: 'VERSE 1',
    title: 'UNLOCKED ATTIC MIRROR',
    url: `${SLIDE_BASE}/slide_02_attic_mirror.jpg`,
    start: 26.1,
    end: 46.3,
    lyricMode: 'mirror-attic',
    transitionType: 3,
    transitionDur: 1.5,
    fromScale: 1.01,
    toScale: 1.026,
    fromPan: [-0.006, 0.002],
    toPan: [0.006, -0.002],
    rollAmp: 0.003,
    letterbox: 0.055,
    godRay: 0.0,
    lightCutoff: 0.84,
    cutoffThresh: 0.33,
    rayOrigin: [0.5, 0.82],
    rayTarget: [0.68, 0.36],
    rayCone: 0.82,
    raySpread: 1.05,
    waterRipple: 0.0,
    waterHorizon: 0.0,
    waterPierMask: 0.0,
    dreamBlur: 0.14,
    multiEcho: 0.18,
    mirrorFold: 0.0,
    nocturneMood: 0.0,
    palette: { primary: '#dce8ff', secondary: '#8ab4f8', accent: '#f4c97a', bg: '#09152e' },
    intensity: 0.36,
    bloom: 0.34,
    glitch: 0.0,
    ambient: 'bokeh',
    swatch: '#93c5fd',
  },
  {
    id: 'erised_verse1b',
    act: '03',
    label: 'VERSE 1',
    title: 'REVERSED INSCRIPTIONS',
    url: `${SLIDE_BASE}/slide_03_inscriptions.jpg`,
    start: 46.3,
    end: 60.3,
    lyricMode: 'mirror-attic',
    transitionType: 3,
    transitionDur: 1.4,
    fromScale: 1.01,
    toScale: 1.026,
    fromPan: [0.006, -0.002],
    toPan: [-0.005, 0.003],
    rollAmp: 0.003,
    letterbox: 0.055,
    godRay: 0.0,
    lightCutoff: 0.0,
    cutoffThresh: 0.4,
    rayOrigin: [0.3, 0.59],
    rayTarget: [0.5, 0.35],
    rayCone: 0.75,
    raySpread: 0.75,
    waterRipple: 0.0,
    waterHorizon: 0.0,
    waterPierMask: 0.0,
    dreamBlur: 0.24,
    multiEcho: 0.0,
    mirrorFold: 0.52,
    nocturneMood: 0.0,
    palette: { primary: '#f4c97a', secondary: '#a5b4fc', accent: '#d95f76', bg: '#0b1024' },
    intensity: 0.4,
    bloom: 0.35,
    glitch: 0.0,
    ambient: 'bokeh',
    swatch: '#f4c97a',
  },
  {
    id: 'erised_prechorus',
    act: '04',
    label: 'PRE-CHORUS',
    title: 'FROZEN DIAL',
    url: `${SLIDE_BASE}/slide_04_frozen_dial.jpg`,
    start: 60.3,
    end: 77.3,
    lyricMode: 'frozen-clock',
    transitionType: 3,
    transitionDur: 1.5,
    fromScale: 1.01,
    toScale: 1.024,
    fromPan: [0.0, 0.004],
    toPan: [0.0, -0.004],
    rollAmp: 0.004,
    letterbox: 0.04,
    godRay: 0.0,
    lightCutoff: 0.78,
    cutoffThresh: 0.28,
    rayOrigin: [0.18, 1.02],
    rayTarget: [0.52, 0.46],
    rayCone: 0.84,
    raySpread: 1.25,
    waterRipple: 0.52,
    waterHorizon: 0.38,
    waterPierMask: 0.0,
    dreamBlur: 0.26,
    multiEcho: 0.0,
    mirrorFold: 0.0,
    nocturneMood: 0.0,
    palette: { primary: '#e2ecff', secondary: '#f4c97a', accent: '#c084fc', bg: '#081229' },
    intensity: 0.48,
    bloom: 0.36,
    glitch: 0.0,
    ambient: 'bokeh',
    swatch: '#c084fc',
  },
  {
    id: 'erised_chorus1',
    act: '05',
    label: 'CHORUS 1',
    title: 'MIRROR CATHEDRAL',
    url: `${SLIDE_BASE}/slide_05_mirror_dream.jpg`,
    start: 77.3,
    end: 108.0,
    lyricMode: 'mirror-chorus',
    transitionType: 3,
    transitionDur: 1.6,
    fromScale: 1.01,
    toScale: 1.026,
    fromPan: [-0.006, 0.002],
    toPan: [0.006, -0.002],
    rollAmp: 0.005,
    letterbox: 0.025,
    godRay: 0.0,
    lightCutoff: 0.0,
    cutoffThresh: 0.4,
    rayOrigin: [0.61, 0.72],
    rayTarget: [0.53, 0.2],
    rayCone: 0.55,
    raySpread: 0.98,
    waterRipple: 0.34,
    waterHorizon: 0.33,
    waterPierMask: 0.0,
    dreamBlur: 0.28,
    multiEcho: 0.56,
    mirrorFold: 0.16,
    nocturneMood: 0.0,
    palette: { primary: '#eef4ff', secondary: '#f4c97a', accent: '#d95f76', bg: '#0a1530' },
    intensity: 0.62,
    bloom: 0.4,
    glitch: 0.0,
    ambient: 'bokeh',
    swatch: '#d8e6ff',
  },
  {
    id: 'erised_interlude',
    act: '06',
    label: 'INTERLUDE',
    title: 'VIOLIN & RIPPLES',
    url: `${SLIDE_BASE}/slide_06_violin_water.jpg`,
    start: 108.0,
    end: 142.3,
    lyricMode: 'mirror-attic',
    transitionType: 3,
    transitionDur: 1.7,
    fromScale: 1.024,
    toScale: 1.01,
    fromPan: [-0.006, 0.0],
    toPan: [0.006, 0.0],
    rollAmp: 0.004,
    letterbox: 0.06,
    godRay: 0.0,
    lightCutoff: 0.0,
    cutoffThresh: 0.4,
    rayOrigin: [0.5, 0.8],
    rayTarget: [0.5, 0.35],
    rayCone: 0.62,
    raySpread: 0.9,
    waterRipple: 0.58,
    waterHorizon: 0.49,
    waterPierMask: 1.0,
    dreamBlur: 0.22,
    multiEcho: 0.08,
    mirrorFold: 0.0,
    nocturneMood: 0.0,
    palette: { primary: '#cbd5f5', secondary: '#f4c97a', accent: '#818cf8', bg: '#060f24' },
    intensity: 0.4,
    bloom: 0.34,
    glitch: 0.0,
    ambient: 'bokeh',
    swatch: '#818cf8',
  },
  {
    id: 'erised_verse2',
    act: '07',
    label: 'VERSE 2',
    title: 'SILENT BALCONY',
    url: `${SLIDE_BASE}/slide_07_quiet_ruins.jpg`,
    start: 142.3,
    end: 176.7,
    lyricMode: 'mirror-attic',
    transitionType: 3,
    transitionDur: 1.6,
    fromScale: 1.01,
    toScale: 1.024,
    fromPan: [0.006, -0.002],
    toPan: [-0.006, 0.003],
    rollAmp: 0.003,
    letterbox: 0.055,
    godRay: 0.0,
    lightCutoff: 0.0,
    cutoffThresh: 0.4,
    rayOrigin: [0.56, 0.86],
    rayTarget: [0.5, 0.3],
    rayCone: 0.75,
    raySpread: 1.05,
    waterRipple: 0.0,
    waterHorizon: 0.0,
    waterPierMask: 0.0,
    dreamBlur: 0.12,
    multiEcho: 0.0,
    mirrorFold: 0.0,
    nocturneMood: 0.68,
    palette: { primary: '#e2e8f0', secondary: '#d95f76', accent: '#f4c97a', bg: '#091022' },
    intensity: 0.36,
    bloom: 0.3,
    glitch: 0.0,
    ambient: 'bokeh',
    swatch: '#d95f76',
  },
  {
    id: 'erised_bridge',
    act: '08',
    label: 'BRIDGE',
    title: 'THE REVERSED PUZZLE',
    url: `${SLIDE_BASE}/slide_08_puzzle_merge.jpg`,
    start: 176.7,
    end: 193.9,
    lyricMode: 'puzzle-bridge',
    transitionType: 3,
    transitionDur: 1.5,
    fromScale: 1.01,
    toScale: 1.024,
    fromPan: [0.0, 0.003],
    toPan: [0.0, -0.003],
    rollAmp: 0.003,
    letterbox: 0.045,
    godRay: 0.0,
    lightCutoff: 0.0,
    cutoffThresh: 0.4,
    rayOrigin: [0.52, 0.26],
    rayTarget: [0.52, 0.78],
    rayCone: 0.56,
    raySpread: 0.78,
    waterRipple: 0.22,
    waterHorizon: 0.44,
    waterPierMask: 0.0,
    dreamBlur: 0.22,
    multiEcho: 0.0,
    mirrorFold: 0.62,
    nocturneMood: 0.0,
    palette: { primary: '#f8fafc', secondary: '#f4c97a', accent: '#d95f76', bg: '#081229' },
    intensity: 0.46,
    bloom: 0.34,
    glitch: 0.0,
    ambient: 'bokeh',
    swatch: '#e879f9',
  },
  {
    id: 'erised_chorus2',
    act: '09',
    label: 'CHORUS 2',
    title: 'REFLECTION OVERWRITE',
    url: `${SLIDE_BASE}/slide_05_mirror_dream.jpg`,
    start: 193.9,
    end: 224.5,
    lyricMode: 'mirror-chorus',
    transitionType: 3,
    transitionDur: 1.6,
    fromScale: 1.026,
    toScale: 1.01,
    fromPan: [0.006, -0.002],
    toPan: [-0.006, 0.002],
    rollAmp: 0.006,
    letterbox: 0.025,
    godRay: 0.0,
    lightCutoff: 0.0,
    cutoffThresh: 0.4,
    rayOrigin: [0.61, 0.72],
    rayTarget: [0.53, 0.2],
    rayCone: 0.55,
    raySpread: 1.02,
    waterRipple: 0.34,
    waterHorizon: 0.33,
    waterPierMask: 0.0,
    dreamBlur: 0.3,
    multiEcho: 0.68,
    mirrorFold: 0.42,
    nocturneMood: 0.0,
    palette: { primary: '#fff4de', secondary: '#f4c97a', accent: '#d95f76', bg: '#0b1433' },
    intensity: 0.66,
    bloom: 0.42,
    glitch: 0.0,
    ambient: 'bokeh',
    swatch: '#ffd180',
  },
  {
    id: 'erised_outro',
    act: '10',
    label: 'OUTRO',
    title: 'FADING INTO ETHER',
    url: `${SLIDE_BASE}/slide_08_puzzle_merge.jpg`,
    start: 224.5,
    end: 271.8,
    lyricMode: 'evaporate-outro',
    transitionType: 3,
    transitionDur: 1.85,
    fromScale: 1.01,
    toScale: 1.026,
    fromPan: [0.0, -0.003],
    toPan: [0.0, 0.004],
    rollAmp: 0.003,
    letterbox: 0.07,
    godRay: 0.0,
    lightCutoff: 0.0,
    cutoffThresh: 0.4,
    rayOrigin: [0.275, 0.83],
    rayTarget: [0.48, 0.3],
    rayCone: 0.82,
    raySpread: 1.02,
    waterRipple: 0.24,
    waterHorizon: 0.44,
    waterPierMask: 0.0,
    dreamBlur: 0.38,
    multiEcho: 0.22,
    mirrorFold: 0.0,
    nocturneMood: 0.35,
    palette: { primary: '#d8e6ff', secondary: '#94a3b8', accent: '#d95f76', bg: '#04091a' },
    intensity: 0.24,
    bloom: 0.32,
    glitch: 0.0,
    ambient: 'bokeh',
    swatch: '#64748b',
  },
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

/**
 * Computes a normalized 2D beam direction unit vector in true 16:9 visual space.
 */
function computeBeamDir(origin, target) {
  const dx = ((target?.[0] ?? 0.5) - (origin?.[0] ?? 0.5)) * (16 / 9);
  const dy = (target?.[1] ?? 0.0) - (origin?.[1] ?? 0.8);
  const len = Math.hypot(dx, dy) || 1;
  return [dx / len, dy / len];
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

  const transDur = cur.url === prev.url ? 0.001 : cur.transitionDur;
  const mix = idx === 0 ? 1.0 : smoothstep(0, transDur, localTime);

  const palette = {
    primary: lerpHex(prev.palette.primary, cur.palette.primary, mix),
    secondary: lerpHex(prev.palette.secondary, cur.palette.secondary, mix),
    accent: lerpHex(prev.palette.accent, cur.palette.accent, mix),
    bg: lerpHex(prev.palette.bg, cur.palette.bg, mix),
  };

  let intensity = lerp(prev.intensity, cur.intensity, mix);
  let bloom = lerp(prev.bloom, cur.bloom, mix);
  let godRay = lerp(prev.godRay ?? 0, cur.godRay ?? 0, mix);
  const lightCutoff = lerp(prev.lightCutoff ?? 0, cur.lightCutoff ?? 0, mix);
  const cutoffThresh = lerp(prev.cutoffThresh ?? 0.35, cur.cutoffThresh ?? 0.35, mix);
  const rayOriginX = lerp(prev.rayOrigin?.[0] ?? 0.5, cur.rayOrigin?.[0] ?? 0.5, mix);
  const rayOriginY = lerp(prev.rayOrigin?.[1] ?? 0.8, cur.rayOrigin?.[1] ?? 0.8, mix);
  const prevDir = computeBeamDir(prev.rayOrigin, prev.rayTarget);
  const curDir = computeBeamDir(cur.rayOrigin, cur.rayTarget);
  const rawDx = lerp(prevDir[0], curDir[0], mix);
  const rawDy = lerp(prevDir[1], curDir[1], mix);
  const dirLen = Math.hypot(rawDx, rawDy) || 1;
  const rayDirX = rawDx / dirLen;
  const rayDirY = rawDy / dirLen;
  const rayCone = lerp(prev.rayCone ?? 0.6, cur.rayCone ?? 0.6, mix);
  const raySpread = lerp(prev.raySpread ?? 1.15, cur.raySpread ?? 1.15, mix);
  let waterRipple = lerp(prev.waterRipple ?? 0, cur.waterRipple ?? 0, mix);
  const waterHorizon = lerp(prev.waterHorizon ?? 0, cur.waterHorizon ?? 0, mix);
  const waterPierMask = lerp(prev.waterPierMask ?? 0, cur.waterPierMask ?? 0, mix);
  let dreamBlur = lerp(prev.dreamBlur ?? 0, cur.dreamBlur ?? 0, mix);
  let multiEcho = lerp(prev.multiEcho ?? 0, cur.multiEcho ?? 0, mix);
  let mirrorFold = lerp(prev.mirrorFold ?? 0, cur.mirrorFold ?? 0, mix);
  let nocturneMood = lerp(prev.nocturneMood ?? 0, cur.nocturneMood ?? 0, mix);
  let etherFade = 0.0;

  // Dynamic emotional beats strictly per Carbon's 10-Act Blueprint
  if (cur.id === 'erised_prechorus' && time >= 68.3) {
    // Vertigo closes inward as singer surrenders all time
    dreamBlur = lerp(0.26, 0.56, smoothstep(68.3, 77.3, time));
  } else if (cur.id === 'erised_chorus1') {
    if (time >= 81.7 && time <= 86.0) {
      const vertigo = Math.sin(smoothstep(81.7, 86.0, time) * Math.PI);
      dreamBlur = lerp(0.28, 0.58, vertigo);
    }
    if (time >= 99.3) {
      mirrorFold = lerp(0.16, 0.48, smoothstep(99.3, 107.0, time));
    }
  } else if (cur.id === 'erised_bridge' && time >= 187.5) {
    // Crystal-pure lucid self-recognition: "从来就是我自己"
    const lucid = smoothstep(187.5, 189.2, time);
    mirrorFold *= 1.0 - lucid;
    dreamBlur *= 1.0 - lucid;
  } else if (cur.id === 'erised_chorus2') {
    if (time >= 198.2 && time <= 202.5) {
      const vertigo = Math.sin(smoothstep(198.2, 202.5, time) * Math.PI);
      dreamBlur = lerp(0.3, 0.58, vertigo);
    }
    if (time >= 215.6) {
      mirrorFold = lerp(0.42, 0.72, smoothstep(215.6, 223.8, time));
    }
  } else if (cur.id === 'erised_outro') {
    intensity *= 1.0 - progress * 0.55;
    dreamBlur = lerp(0.38, 0.95, progress);
    nocturneMood = lerp(0.35, 0.85, progress);
    godRay = 0.0;
    multiEcho = lerp(0.22, 0.0, progress);
    waterRipple = lerp(0.24, 0.05, progress);
    if (time >= 248.0) {
      etherFade = smoothstep(248.0, 271.8, time) * 0.92;
    }
  }

  const ease = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
  const scale = lerp(cur.fromScale, cur.toScale, ease);
  const panX = lerp(cur.fromPan[0], cur.toPan[0], ease) + Math.sin(time * 0.22) * 0.003;
  const panY = lerp(cur.fromPan[1], cur.toPan[1], ease) + Math.cos(time * 0.17) * 0.002;

  const rollAmp = lerp(prev.rollAmp ?? 0, cur.rollAmp ?? 0, mix);
  const roll = rollAmp > 0 ? Math.sin(time * 0.25) * rollAmp : 0;
  const letterbox = lerp(prev.letterbox ?? 0, cur.letterbox ?? 0, mix);

  return {
    index: idx,
    total: SLIDES.length,
    slide: cur,
    prevSlide: prev,
    localTime,
    progress,
    mix,
    transitionType: cur.transitionType,
    palette,
    intensity: Math.max(0, Math.min(1, intensity)),
    bloom: Math.max(0.2, Math.min(0.5, bloom)),
    glitch: 0.0,
    flash: 0.0,
    invert: 0.0,
    buildZoom: 0.0,
    scale,
    panX,
    panY,
    roll,
    // Strictly ZERO sweeping lights ("扫光")
    lightLeak: 0.0,
    spotlight: 0.0,
    scanlines: 0.0,
    letterbox,
    // Carbon's 6 distinct 2D TSL modules
    godRay,
    lightCutoff,
    cutoffThresh,
    rayOriginX,
    rayOriginY,
    rayDirX,
    rayDirY,
    rayCone,
    raySpread,
    waterRipple,
    waterHorizon,
    waterPierMask,
    dreamBlur,
    multiEcho,
    mirrorFold,
    nocturneMood,
    prismHaze: 0.0,
    etherFade,
    lyricMode: cur.lyricMode,
    ambient: cur.ambient,
  };
}

export const ERISED_TRACK = {
  id: '06-erised',
  code: '06',
  shortLabel: '06 ERISED',
  title: 'ERISED',
  subtitle: '厄里斯魔镜',
  pageTitle: 'ERISED · 厄里斯魔镜 — Three.js WebGPU MV',
  album: '臆断',
  bpm: 74,
  bpmLabel: 'DREAM POP · AMBIENT',
  noDrums: true,
  durationFallback: 271.8,
  audioUrl: './tracks/06-erised/track.mp3',
  lrcUrl: './tracks/06-erised/lyrics.lrc',
  defaultOutputRel: '06.ERISED/ERISED-MV-1080p60.mp4',
  splashKicker: 'PSYCHEDELIC DREAM POP · NO DRUMS · VOLUMETRIC GOD RAYS',
  splashSub: '《臆断》TRACK 06 // DREAM POP · 点击任意处播放音乐与 MV',
  idleShowcase: { start: 82.0, span: 18, speed: 0.45 },
  features: {
    dollarRain: false,
    mirrorAtmosphere: true,
  },
  lyricOptions: {
    instrumentalGaps: [
      [0, 26.05],
      [107.9, 142.2],
      [172.9, 176.6],
      [224.4, 227.6],
      [266.5, 272.5],
    ],
    fadeOutSec: 0.72,
    lineCaps: [
      { match: '它不给真理 也不指明方向', maxDur: 5.8 },
      { match: '我却交出了所有的时间', maxDur: 8.6 },
      { match: '可现实荒芜得没有声音', maxDur: 5.8 },
      { match: '我写下这首荒诞的悲剧', maxDur: 5.5 },
      { match: '呼吸与幻影悄悄重合', maxDur: 3.5 },
    ],
    defaultMaxDur: 6.2,
    defaultGapThreshold: 8.0,
  },
  slides: SLIDES,
  burstCues: BURST_CUES,
  glitchCues: [],
  flashCues: [],
  evaluateStoryboard,
};
