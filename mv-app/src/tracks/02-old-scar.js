/**
 * Track 02: 《旧伤》 (OLD SCAR) — 10-Act Visual & Shader Choreography
 * Dark alt-pop ballad (76 BPM half-time, D minor) — Kintsugi Chiaroscuro edition:
 * - Hand-painted dark gouache & oil-wash chiaroscuro interiors, obsidian void & molten gold
 * - Image-derived luminance-cutoff bloom (`uLightCutoff`) + warm emulsion halation (`uFilmHalation`)
 * - Restrained chiaroscuro atmosphere pools (0–16 sprites max, strictly 0 in Pre-Chorus 1 & Outro)
 * - Circular narrative arc: Act 01 corridor door slit returns in Act 10 closing ring & obsidian ash fade
 */

const SLIDE_BASE = './tracks/02-old-scar/slides';

// UV-pinned 2D skeletal bone rigs (measured from slide_01 & slide_02)
const CORRIDOR_CURTAIN_RIG = {
  root: [0.095, 0.93],
  radius: 0.14,
  clampBox: [0.055, 0.215, 0.11, 0.96],
  bones: [
    { len: 0.26, restAngle: -1.52, swayAmp: 0.018, swayFreq: 0.68, phase: 0.1, lag: 0.45 },
    { len: 0.26, restAngle: -1.48, swayAmp: 0.032, swayFreq: 0.68, phase: 0.1, lag: 0.6 },
    { len: 0.26, restAngle: -1.45, swayAmp: 0.044, swayFreq: 0.68, phase: 0.1, lag: 0.72 },
  ],
};

const PENDANT_BULB_RIG = {
  root: [0.752, 0.99],
  radius: 0.11,
  clampBox: [0.68, 0.825, 0.50, 1.0],
  bones: [
    { len: 0.22, restAngle: -1.57, swayAmp: 0.022, swayFreq: 0.92, phase: 0.4, lag: 0.4 },
    { len: 0.21, restAngle: -1.57, swayAmp: 0.036, swayFreq: 0.92, phase: 0.4, lag: 0.65 },
  ],
};

export const SLIDES = [
  {
    id: 'oldscar_verse1',
    act: '01',
    label: 'VERSE 1',
    title: 'CORRIDOR DOOR SLIT',
    url: `${SLIDE_BASE}/slide_01_corridor_door_slit.jpg`,
    start: 0.0,
    end: 28.5,
    lyricMode: 'corridor-slit-serif',
    transitionType: 3,
    transitionDur: 1.2,
    fromScale: 1.01,
    toScale: 1.032,
    fromPan: [-0.004, 0.002],
    toPan: [0.004, -0.002],
    rollAmp: 0.0,
    letterbox: 0.055,
    lightCutoff: 0.62,
    cutoffThresh: 0.46,
    filmHalation: 0.34,
    nocturneMood: 0.12,
    dreamBlur: 0.0,
    rigs: [CORRIDOR_CURTAIN_RIG],
    palette: { primary: '#F59E0B', secondary: '#78350F', accent: '#FEF3C7', bg: '#09080C' },
    intensity: 0.36,
    bloom: 0.30,
    ambient: 'bokeh',
    swatch: '#F59E0B',
  },
  {
    id: 'oldscar_pre1',
    act: '02',
    label: 'PRE-CHORUS 1',
    title: 'BRASS DOORBELL TREMOR',
    url: `${SLIDE_BASE}/slide_02_doorbell_brass_corridor.jpg`,
    start: 28.5,
    end: 42.3,
    lyricMode: 'tremor-pulse-line',
    transitionType: 3,
    transitionDur: 1.0,
    fromScale: 1.012,
    toScale: 1.034,
    fromPan: [0.005, 0.002],
    toPan: [-0.005, -0.002],
    rollAmp: 0.0,
    letterbox: 0.045,
    lightCutoff: 0.72,
    cutoffThresh: 0.44,
    filmHalation: 0.44,
    nocturneMood: 0.08,
    dreamBlur: 0.18,
    rigs: [PENDANT_BULB_RIG],
    palette: { primary: '#FBBF24', secondary: '#991B1B', accent: '#EF4444', bg: '#0A070A' },
    intensity: 0.56,
    bloom: 0.34,
    ambient: 'bokeh',
    swatch: '#991B1B',
  },
  {
    id: 'oldscar_chorus1',
    act: '03',
    label: 'CHORUS 1',
    title: 'BLACKWATER EMBER RING',
    url: `${SLIDE_BASE}/slide_03_blackwater_ember_ring.jpg`,
    start: 42.3,
    end: 70.6,
    lyricMode: 'kintsugi-fracture-gold',
    transitionType: 3,
    transitionDur: 0.75,
    fromScale: 1.01,
    toScale: 1.032,
    fromPan: [0.0, 0.0],
    toPan: [0.0, 0.0],
    rollAmp: 0.0,
    letterbox: 0.025,
    lightCutoff: 0.52,
    cutoffThresh: 0.50,
    filmHalation: 0.34,
    nocturneMood: 0.0,
    dreamBlur: 0.0,
    rigs: [],
    palette: { primary: '#FBBF24', secondary: '#DC2626', accent: '#FFFBEB', bg: '#050508' },
    intensity: 0.88,
    bloom: 0.36,
    ambient: 'bokeh',
    swatch: '#DC2626',
  },
  {
    id: 'oldscar_interlude',
    act: '04',
    label: 'INTERLUDE',
    title: 'SMOLDERING PIANO HEARTH',
    url: `${SLIDE_BASE}/slide_04_interlude_ember_piano.jpg`,
    start: 70.6,
    end: 84.8,
    lyricMode: 'corridor-slit-serif',
    transitionType: 3,
    transitionDur: 1.15,
    fromScale: 1.01,
    toScale: 1.028,
    fromPan: [0.004, -0.002],
    toPan: [-0.004, 0.002],
    rollAmp: 0.0,
    letterbox: 0.055,
    lightCutoff: 0.58,
    cutoffThresh: 0.45,
    filmHalation: 0.38,
    nocturneMood: 0.24,
    dreamBlur: 0.0,
    rigs: [],
    palette: { primary: '#F59E0B', secondary: '#9A3412', accent: '#FDE68A', bg: '#08070B' },
    intensity: 0.48,
    bloom: 0.32,
    ambient: 'bokeh',
    swatch: '#9A3412',
  },
  {
    id: 'oldscar_verse2',
    act: '05',
    label: 'VERSE 2',
    title: 'CLINICAL MOSS & BONE',
    url: `${SLIDE_BASE}/slide_05_clinical_moss_wall.jpg`,
    start: 84.8,
    end: 98.8,
    lyricMode: 'clinical-moss-serif',
    transitionType: 3,
    transitionDur: 1.2,
    fromScale: 1.01,
    toScale: 1.028,
    fromPan: [-0.005, 0.001],
    toPan: [0.005, -0.001],
    rollAmp: 0.0,
    letterbox: 0.055,
    lightCutoff: 0.44,
    cutoffThresh: 0.52,
    filmHalation: 0.0,
    nocturneMood: 0.42,
    dreamBlur: 0.14,
    rigs: [],
    palette: { primary: '#6EE7B7', secondary: '#065F46', accent: '#ECFDF5', bg: '#060D0C' },
    intensity: 0.42,
    bloom: 0.28,
    ambient: 'bokeh',
    swatch: '#10B981',
  },
  {
    id: 'oldscar_pre2',
    act: '06',
    label: 'PRE-CHORUS 2',
    title: 'ASH & SUDDEN IGNITION',
    url: `${SLIDE_BASE}/slide_06_dust_ignition_void.jpg`,
    start: 98.8,
    end: 110.8,
    lyricMode: 'tremor-pulse-line',
    transitionType: 3,
    transitionDur: 1.0,
    fromScale: 1.01,
    toScale: 1.036,
    fromPan: [0.0, -0.003],
    toPan: [0.0, 0.004],
    rollAmp: 0.0,
    letterbox: 0.04,
    lightCutoff: 0.68,
    cutoffThresh: 0.42,
    filmHalation: 0.52,
    nocturneMood: 0.1,
    dreamBlur: 0.16,
    rigs: [],
    palette: { primary: '#F97316', secondary: '#991B1B', accent: '#FEF3C7', bg: '#0B0609' },
    intensity: 0.68,
    bloom: 0.34,
    ambient: 'bokeh',
    swatch: '#F97316',
  },
  {
    id: 'oldscar_chorus2',
    act: '07',
    label: 'CHORUS 2',
    title: 'WHITE-HOT SCORCHED RING',
    url: `${SLIDE_BASE}/slide_03b_blackwater_whitehot_ring.jpg`,
    start: 110.8,
    end: 142.8,
    lyricMode: 'kintsugi-fracture-gold',
    transitionType: 3,
    transitionDur: 0.7,
    fromScale: 1.01,
    toScale: 1.036,
    fromPan: [0.0, 0.0],
    toPan: [0.0, 0.0],
    rollAmp: 0.0,
    letterbox: 0.02,
    lightCutoff: 0.60,
    cutoffThresh: 0.48,
    filmHalation: 0.42,
    nocturneMood: 0.0,
    dreamBlur: 0.0,
    rigs: [],
    palette: { primary: '#FBBF24', secondary: '#DC2626', accent: '#FEF08A', bg: '#050508' },
    intensity: 0.92,
    bloom: 0.36,
    ambient: 'bokeh',
    swatch: '#FBBF24',
  },
  {
    id: 'oldscar_bridge',
    act: '08',
    label: 'BRIDGE',
    title: 'TRILLION-YEAR STARDUST',
    url: `${SLIDE_BASE}/slide_07_cosmic_stardust_return.jpg`,
    start: 142.8,
    end: 161.8,
    lyricMode: 'cosmic-ash-whisper',
    transitionType: 3,
    transitionDur: 1.25,
    fromScale: 1.01,
    toScale: 1.03,
    fromPan: [0.0, -0.002],
    toPan: [0.0, 0.003],
    rollAmp: 0.0,
    letterbox: 0.05,
    lightCutoff: 0.30,
    cutoffThresh: 0.46,
    filmHalation: 0.20,
    nocturneMood: 0.36,
    dreamBlur: 0.14,
    rigs: [],
    palette: { primary: '#FEF08A', secondary: '#475569', accent: '#F97316', bg: '#05070E' },
    intensity: 0.54,
    bloom: 0.36,
    ambient: 'bokeh',
    swatch: '#FEF08A',
  },
  {
    id: 'oldscar_final',
    act: '09',
    label: 'FINAL CHORUS',
    title: 'CATHEDRAL FURNACE SCAR',
    url: `${SLIDE_BASE}/slide_08_cathedral_furnace_scar.jpg`,
    start: 161.8,
    end: 204.5,
    lyricMode: 'kintsugi-fracture-gold',
    transitionType: 3,
    transitionDur: 0.55,
    fromScale: 1.012,
    toScale: 1.042,
    fromPan: [-0.004, 0.002],
    toPan: [0.004, -0.002],
    rollAmp: 0.0,
    letterbox: 0.0,
    lightCutoff: 0.52,
    cutoffThresh: 0.56,
    filmHalation: 0.38,
    nocturneMood: 0.0,
    dreamBlur: 0.0,
    rigs: [],
    palette: { primary: '#FEF3C7', secondary: '#E11D48', accent: '#FBBF24', bg: '#120408' },
    intensity: 0.98,
    bloom: 0.36,
    ambient: 'bokeh',
    swatch: '#E11D48',
  },
  {
    id: 'oldscar_outro',
    act: '10',
    label: 'OUTRO',
    title: 'FULL CIRCLE · OLD SCAR',
    url: `${SLIDE_BASE}/slide_01_corridor_door_slit.jpg`,
    start: 204.5,
    end: 231.6,
    lyricMode: 'cosmic-ash-whisper',
    transitionType: 3,
    transitionDur: 1.4,
    fromScale: 1.028,
    toScale: 1.008,
    fromPan: [0.004, -0.002],
    toPan: [0.0, 0.0],
    rollAmp: 0.0,
    letterbox: 0.065,
    lightCutoff: 0.36,
    cutoffThresh: 0.50,
    filmHalation: 0.18,
    nocturneMood: 0.45,
    dreamBlur: 0.10,
    rigs: [CORRIDOR_CURTAIN_RIG],
    palette: { primary: '#E5E7EB', secondary: '#7F1D1D', accent: '#D97706', bg: '#050406' },
    intensity: 0.24,
    bloom: 0.26,
    ambient: 'bokeh',
    swatch: '#475569',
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

  const transDur = cur.transitionDur;
  const mix = idx === 0 ? 1.0 : smoothstep(0, transDur, localTime);

  const palette = {
    primary: lerpHex(prev.palette.primary, cur.palette.primary, mix),
    secondary: lerpHex(prev.palette.secondary, cur.palette.secondary, mix),
    accent: lerpHex(prev.palette.accent, cur.palette.accent, mix),
    bg: lerpHex(prev.palette.bg, cur.palette.bg, mix),
  };

  const intensity = lerp(prev.intensity, cur.intensity, mix);
  const bloom = lerp(prev.bloom, cur.bloom, mix);
  let lightCutoff = lerp(prev.lightCutoff ?? 0, cur.lightCutoff ?? 0, mix);
  const cutoffThresh = lerp(prev.cutoffThresh ?? 0.46, cur.cutoffThresh ?? 0.46, mix);
  let filmHalation = lerp(prev.filmHalation ?? 0, cur.filmHalation ?? 0, mix);
  let nocturneMood = lerp(prev.nocturneMood ?? 0, cur.nocturneMood ?? 0, mix);
  let dreamBlur = lerp(prev.dreamBlur ?? 0, cur.dreamBlur ?? 0, mix);
  const letterbox = lerp(prev.letterbox ?? 0, cur.letterbox ?? 0, mix);
  let etherFade = 0.0;
  let ringGlow = 1.0;
  let ringPulseAmt = 0.0;

  // Dynamic emotional beats
  if (cur.id === 'oldscar_chorus1') {
    const BEAT_SEC = 0.8533;
    const beatPhase = (((time - 47.90) % BEAT_SEC) + BEAT_SEC) % BEAT_SEC / BEAT_SEC;
    const groove = Math.pow(Math.max(0, 1 - beatPhase * 1.45), 2.0);
    if (time < 47.65) {
      // Smoldering dim ember before the 0:48 ignition cue ("发亮")
      ringGlow = 0.45;
      ringPulseAmt = 0.0;
      lightCutoff = 0.14;
      filmHalation = 0.10;
    } else {
      const ign = smoothstep(47.65, 47.95, time);
      const flare = ign * (1.0 - smoothstep(48.05, 49.0, time));
      const rhythmOn = smoothstep(48.0, 48.6, time);
      ringGlow = lerp(0.45, 0.56 + groove * 0.52, ign) + flare * 0.90;
      ringPulseAmt = rhythmOn * 0.58;
      lightCutoff = lerp(0.14, 0.24 + groove * 0.36, ign) + flare * 0.55;
      filmHalation = lerp(0.10, 0.18 + groove * 0.22, ign) + flare * 0.32;
    }
  } else if (cur.id === 'oldscar_chorus2') {
    const BEAT_SEC = 0.8533;
    const beatPhase2 = (((time - 112.70) % BEAT_SEC) + BEAT_SEC) % BEAT_SEC / BEAT_SEC;
    const groove2 = Math.pow(Math.max(0, 1 - beatPhase2 * 1.45), 2.0);
    ringGlow = 0.64 + groove2 * 0.56;
    ringPulseAmt = 0.62;
    lightCutoff = 0.28 + groove2 * 0.40;
    filmHalation = 0.22 + groove2 * 0.26;
  } else if (cur.id === 'oldscar_pre2' && time >= 102.5) {
    // "为什么偏偏 我烧得这么滚烫" ignites into Chorus 2
    const ignite = smoothstep(102.5, 110.2, time);
    filmHalation = lerp(filmHalation, 0.85, ignite);
    lightCutoff = lerp(lightCutoff, 0.90, ignite);
  } else if (cur.id === 'oldscar_bridge' && time >= 158.0) {
    // Breathless break before final chorus key-change explosion
    const rise = smoothstep(158.0, 159.5, time);
    const snap = 1.0 - smoothstep(160.8, 161.8, time);
    const breathEnv = Math.min(rise, snap);
    nocturneMood = lerp(nocturneMood, 0.65, breathEnv);
    etherFade = breathEnv * 0.42;
  } else if (cur.id === 'oldscar_outro') {
    nocturneMood = lerp(0.45, 0.88, progress);
    dreamBlur = lerp(0.10, 0.52, progress);
    if (time >= 215.0) {
      etherFade = smoothstep(215.0, 231.6, time) * 0.92;
    }
  }

  const ease = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
  const scale = lerp(cur.fromScale, cur.toScale, ease);
  const panX = lerp(cur.fromPan[0], cur.toPan[0], ease);
  const panY = lerp(cur.fromPan[1], cur.toPan[1], ease);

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
    bloom: Math.max(0.2, Math.min(0.48, bloom)),
    glitch: 0.0,
    flash: 0.0,
    invert: 0.0,
    buildZoom: 0.0,
    scale,
    panX,
    panY,
    roll: 0.0,
    lightLeak: 0.0,
    spotlight: 0.0,
    scanlines: 0.0,
    letterbox,
    godRay: 0.0,
    lightCutoff,
    cutoffThresh,
    rayOriginX: 0.5,
    rayOriginY: 0.8,
    rayDirX: 0.0,
    rayDirY: -1.0,
    rayCone: 0.6,
    raySpread: 1.15,
    waterRipple: 0.0,
    waterHorizon: 0.35,
    waterPierMask: 0.0,
    dreamBlur,
    multiEcho: 0.0,
    mirrorFold: 0.0,
    nocturneMood,
    prismHaze: 0.0,
    etherFade,
    filmHalation,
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
    ringGlow,
    ringPulseAmt,
    lyricMode: cur.lyricMode,
    ambient: cur.ambient,
  };
}

export const OLD_SCAR_TRACK = {
  id: '02-old-scar',
  code: '02',
  shortLabel: '02 旧伤',
  title: '旧伤',
  subtitle: 'OLD SCAR',
  pageTitle: '旧伤 · OLD SCAR — Three.js WebGPU MV',
  album: '臆断',
  bpm: 76,
  bpmLabel: '76 BPM · DARK ALT-POP',
  noDrums: false,
  durationFallback: 231.60,
  audioUrl: './tracks/02-old-scar/track.mp3',
  lrcUrl: './tracks/02-old-scar/lyrics.lrc',
  defaultOutputRel: '02.旧伤/旧伤-MV-1080p60.mp4',
  splashKicker: 'DARK ALT-POP BALLAD · 76 BPM · KINTSUGI CHIAROSCURO',
  splashSub: '《臆断》TRACK 02 // OLD SCAR · 点击任意处播放音乐与 MV',
  idleShowcase: { start: 44.0, span: 18, speed: 0.55 },
  features: {
    dollarRain: false,
    mirrorAtmosphere: false,
    sunnyFunk: false,
    sunnyFunkAtmosphere: false,
    oldScar: true,
    oldScarAtmosphere: true,
    rigged2DProps: false,
  },
  lyricOptions: {
    instrumentalGaps: [
      [0, 2.82],
      [70.6, 85.15],
      [139.0, 143.15],
      [161.95, 162.35],
      [192.8, 206.0],
      [215.2, 233.0],
    ],
    fadeOutSec: 0.42,
    lineCaps: [
      { match: '时间绕了一整圈 我还会痛在老地方', maxDur: 7.8, finalMaxDur: 8.8 },
      { match: '啊', minGap: 8.0, maxDur: 8.6 },
      { match: '原来最深的伤 是会上瘾的光', maxDur: 7.8 },
      { match: '我不求谁回来 我只是不肯忘', maxDur: 10.2 },
    ],
    defaultMaxDur: 6.5,
    defaultGapThreshold: 8.5,
  },
  slides: SLIDES,
  burstCues: BURST_CUES,
  glitchCues: [],
  flashCues: [],
  evaluateStoryboard,
};
