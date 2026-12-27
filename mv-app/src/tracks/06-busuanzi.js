/**
 * Track 06: 《卜算子·无端》 (BUSUANZI · UNREASONED) — 7-Act Nocturnal Ink-Wash Choreography
 * Neo-Chinese indie ballad (68 BPM, guzheng + xiao flute + minimalist piano loop)
 * - 100% animated Canvas2D sumi-ink & celadon Xuan-paper stage (`InkWashBusuanziStage.js`)
 * - Gliding river boat, swaying ink bamboo, waning 3/10 moon, slowly closing courtyard doors
 */

export const SLIDES = [
  {
    id: 'busuanzi_intro',
    act: '01',
    label: 'INTRO',
    title: '烟波孤舟 · 舟行水面',
    url: '',
    start: 0.0,
    end: 34.5,
    lyricMode: 'busuanzi-integrated',
    transitionType: 3,
    transitionDur: 1.8,
    fromScale: 1.0,
    toScale: 1.0,
    fromPan: [0.0, 0.0],
    toPan: [0.0, 0.0],
    rollAmp: 0.0,
    letterbox: 0.0,
    lightCutoff: 0.0,
    palette: { primary: '#1C262B', secondary: '#557878', accent: '#A62639', bg: '#E4E6DE' },
    intensity: 0.34,
    bloom: 0.04,
    ambient: 'bokeh',
    swatch: '#557878',
  },
  {
    id: 'busuanzi_verse1',
    act: '02',
    label: 'VERSE 1',
    title: '夜色青阶 · 竹影心灯',
    url: '',
    start: 34.5,
    end: 67.0,
    lyricMode: 'busuanzi-integrated',
    transitionType: 3,
    transitionDur: 1.6,
    fromScale: 1.0,
    toScale: 1.0,
    fromPan: [0.0, 0.0],
    toPan: [0.0, 0.0],
    rollAmp: 0.0,
    letterbox: 0.0,
    lightCutoff: 0.0,
    palette: { primary: '#1C262B', secondary: '#5D7B73', accent: '#A62639', bg: '#E0E4DC' },
    intensity: 0.42,
    bloom: 0.04,
    ambient: 'bokeh',
    swatch: '#5D7B73',
  },
  {
    id: 'busuanzi_chorus1',
    act: '03',
    label: 'CHORUS 1',
    title: '深潭微澜 · 三分未满月',
    url: '',
    start: 67.0,
    end: 98.5,
    lyricMode: 'busuanzi-integrated',
    transitionType: 3,
    transitionDur: 1.8,
    fromScale: 1.0,
    toScale: 1.0,
    fromPan: [0.0, 0.0],
    toPan: [0.0, 0.0],
    rollAmp: 0.0,
    letterbox: 0.0,
    lightCutoff: 0.0,
    palette: { primary: '#1C262B', secondary: '#4F6E75', accent: '#A62639', bg: '#DDE2DF' },
    intensity: 0.56,
    bloom: 0.04,
    ambient: 'bokeh',
    swatch: '#A62639',
  },
  {
    id: 'busuanzi_interlude',
    act: '04',
    label: 'INTERLUDE',
    title: '笛箫远山 · 舟行云水',
    url: '',
    start: 98.5,
    end: 132.5,
    lyricMode: 'busuanzi-integrated',
    transitionType: 3,
    transitionDur: 1.8,
    fromScale: 1.0,
    toScale: 1.0,
    fromPan: [0.0, 0.0],
    toPan: [0.0, 0.0],
    rollAmp: 0.0,
    letterbox: 0.0,
    lightCutoff: 0.0,
    palette: { primary: '#1C262B', secondary: '#4D706E', accent: '#A62639', bg: '#E6E7DF' },
    intensity: 0.40,
    bloom: 0.04,
    ambient: 'bokeh',
    swatch: '#4D706E',
  },
  {
    id: 'busuanzi_verse2',
    act: '05',
    label: 'VERSE 2',
    title: '茶烟窗眸 · 关闭的门扉',
    url: '',
    start: 132.5,
    end: 165.0,
    lyricMode: 'busuanzi-integrated',
    transitionType: 3,
    transitionDur: 1.8,
    fromScale: 1.0,
    toScale: 1.0,
    fromPan: [0.0, 0.0],
    toPan: [0.0, 0.0],
    rollAmp: 0.0,
    letterbox: 0.0,
    lightCutoff: 0.0,
    palette: { primary: '#22211D', secondary: '#8E6747', accent: '#A62639', bg: '#E8E3D5' },
    intensity: 0.46,
    bloom: 0.04,
    ambient: 'bokeh',
    swatch: '#8E6747',
  },
  {
    id: 'busuanzi_chorus2',
    act: '06',
    label: 'CHORUS 2',
    title: '此情无端 · 惊鸿一瞥',
    url: '',
    start: 165.0,
    end: 197.5,
    lyricMode: 'busuanzi-integrated',
    transitionType: 3,
    transitionDur: 1.8,
    fromScale: 1.0,
    toScale: 1.0,
    fromPan: [0.0, 0.0],
    toPan: [0.0, 0.0],
    rollAmp: 0.0,
    letterbox: 0.0,
    lightCutoff: 0.0,
    palette: { primary: '#1C262B', secondary: '#4F6E75', accent: '#A62639', bg: '#DDE2DF' },
    intensity: 0.62,
    bloom: 0.04,
    ambient: 'bokeh',
    swatch: '#A62639',
  },
  {
    id: 'busuanzi_outro',
    act: '07',
    label: 'OUTRO',
    title: '留白清绝 · 月落归寂',
    url: '',
    start: 197.5,
    end: 238.2,
    lyricMode: 'busuanzi-integrated',
    transitionType: 3,
    transitionDur: 2.2,
    fromScale: 1.0,
    toScale: 1.0,
    fromPan: [0.0, 0.0],
    toPan: [0.0, 0.0],
    rollAmp: 0.0,
    letterbox: 0.0,
    lightCutoff: 0.0,
    palette: { primary: '#1C262B', secondary: '#6B8C85', accent: '#A62639', bg: '#EAEBE4' },
    intensity: 0.26,
    bloom: 0.04,
    ambient: 'bokeh',
    swatch: '#6B8C85',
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
  const mix = idx === 0 ? 1.0 : smoothstep(0, cur.transitionDur, localTime);

  const palette = {
    primary: lerpHex(prev.palette.primary, cur.palette.primary, mix),
    secondary: lerpHex(prev.palette.secondary, cur.palette.secondary, mix),
    accent: lerpHex(prev.palette.accent, cur.palette.accent, mix),
    bg: lerpHex(prev.palette.bg, cur.palette.bg, mix),
  };

  let etherFade = 0.0;
  if (cur.id === 'busuanzi_intro' && time < 3.0) {
    etherFade = (1.0 - smoothstep(0.0, 3.0, time)) * 0.72;
  } else if (cur.id === 'busuanzi_outro' && time >= 224.0) {
    etherFade = smoothstep(224.0, 238.0, time) * 0.94;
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
    palette,
    intensity: lerp(prev.intensity, cur.intensity, mix),
    bloom: lerp(prev.bloom, cur.bloom, mix),
    glitch: 0.0,
    flash: 0.0,
    invert: 0.0,
    buildZoom: 0.0,
    scale: 1.0,
    panX: 0.0,
    panY: 0.0,
    roll: 0.0,
    lightLeak: 0.0,
    spotlight: 0.0,
    scanlines: 0.0,
    letterbox: 0.0,
    godRay: 0.0,
    lightCutoff: 0.0,
    cutoffThresh: 0.5,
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
    nocturneMood: 0.0,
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
    lyricMode: cur.lyricMode,
    ambient: cur.ambient,
  };
}

export const BUSUANZI_TRACK = {
  id: '06-busuanzi',
  code: '06',
  shortLabel: '06 卜算子·无端',
  title: '卜算子·无端',
  subtitle: 'BUSUANZI · UNREASONED',
  pageTitle: '卜算子·无端 — Three.js WebGPU MV',
  album: '臆断',
  bpm: 68,
  bpmLabel: '68 BPM · NEO-CHINESE BALLAD',
  noDrums: true,
  durationFallback: 238.20,
  audioUrl: './tracks/06-busuanzi/track.mp3',
  lrcUrl: './tracks/06-busuanzi/lyrics.lrc',
  defaultOutputRel: '06.卜算子·无端/卜算子·无端-MV-1080p60.mp4',
  splashKicker: 'NEO-CHINESE INDIE BALLAD · 68 BPM · INK-WASH SCROLL',
  splashSub: '《臆断》TRACK 06 // 卜算子·无端 · 点击任意处播放音乐与 MV',
  idleShowcase: { start: 8.0, span: 22, speed: 0.5 },
  features: {
    dollarRain: false,
    mirrorAtmosphere: false,
    sunnyFunk: false,
    sunnyFunkAtmosphere: false,
    oldScar: false,
    oldScarAtmosphere: false,
    overfitting: false,
    overfittingAtmosphere: false,
    proceduralCodeStage: true,
    proceduralStageType: 'busuanzi-ink',
    rigged2DProps: false,
  },
  lyricOptions: {
    instrumentalGaps: [
      [0, 34.4],
      [98.0, 132.5],
      [197.6, 198.0],
      [204.2, 210.5],
      [218.5, 240.0],
    ],
    fadeOutSec: 0.72,
    defaultMaxDur: 7.4,
    defaultGapThreshold: 8.5,
    lineCaps: [
      { match: '照影 两清绝', maxDur: 6.2, finalMaxDur: 6.5 },
      { match: '留得三分未满月', maxDur: 5.8 },
    ],
  },
  slides: SLIDES,
  burstCues: BURST_CUES,
  glitchCues: [],
  flashCues: [],
  evaluateStoryboard,
};
