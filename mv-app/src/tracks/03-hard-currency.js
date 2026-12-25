/**
 * Track 03: 《硬通货》 (HARD CURRENCY) — Pop-Art Anime 2.5D Slide + WebGPU Kinetic MV
 * Preserves all 12 slides, 14 acts, 808-gated glitch cues, and $100 dollar rain verbatim.
 */

const SLIDE_BASE = './tracks/03-hard-currency/slides';

export const SLIDES = [
  {
    id: 'intro',
    act: '01',
    label: 'INTRO',
    title: 'EMOTION RECYCLE BIN',
    url: `${SLIDE_BASE}/slide_01_intro.jpg`,
    start: 0.0,
    end: 15.0,
    lyricMode: 'terminal-glitch',
    transitionType: 1,
    transitionDur: 0.5,
    fromScale: 1.02,
    toScale: 1.06,
    fromPan: [0.0, 0.0],
    toPan: [0.012, -0.01],
    rollAmp: 0.0,
    lightLeak: 0.08,
    spotlight: 0.2,
    scanlines: 0.24,
    letterbox: 0.04,
    palette: { primary: '#00f0ff', secondary: '#4f7cff', accent: '#ff2d95', bg: '#050816' },
    intensity: 0.45,
    bloom: 0.36,
    glitch: 0.0,
    ambient: 'shards',
    swatch: '#00f0ff',
  },
  {
    id: 'drop',
    act: '02',
    label: 'DROP',
    title: 'ITALO-DISCO HIGHWAY',
    url: `${SLIDE_BASE}/slide_02_drop.jpg`,
    start: 15.0,
    end: 30.4,
    lyricMode: 'anthem-firework',
    transitionType: 0,
    transitionDur: 0.44,
    fromScale: 1.02,
    toScale: 1.06,
    fromPan: [-0.012, 0.008],
    toPan: [0.012, -0.008],
    rollAmp: 0.018,
    lightLeak: 0.52,
    spotlight: 0.12,
    scanlines: 0.0,
    letterbox: 0.0,
    palette: { primary: '#ff2d95', secondary: '#00f0ff', accent: '#ffd166', bg: '#16042b' },
    intensity: 0.86,
    bloom: 0.44,
    glitch: 0.0,
    ambient: 'streaks',
    swatch: '#ff2d95',
  },
  {
    id: 'verse_a',
    act: '03',
    label: 'VERSE',
    title: 'MIDNIGHT DEADPAN',
    url: `${SLIDE_BASE}/slide_03_verse_alarm.jpg`,
    start: 30.4,
    end: 38.08,
    lyricMode: 'magazine-editorial',
    transitionType: 3,
    transitionDur: 0.55,
    fromScale: 1.02,
    toScale: 1.05,
    fromPan: [0.014, 0.006],
    toPan: [-0.012, -0.006],
    rollAmp: 0.0,
    lightLeak: 0.12,
    spotlight: 0.46,
    scanlines: 0.0,
    letterbox: 0.06,
    palette: { primary: '#67f5c5', secondary: '#a78bfa', accent: '#ff4d94', bg: '#090a21' },
    intensity: 0.52,
    bloom: 0.34,
    glitch: 0.0,
    ambient: 'bokeh',
    swatch: '#67f5c5',
  },
  {
    id: 'verse_b',
    act: '03',
    label: 'VERSE',
    title: 'SIGNED IN GOLD',
    url: `${SLIDE_BASE}/slide_04_verse_gold.jpg`,
    start: 38.08,
    end: 45.8,
    lyricMode: 'magazine-editorial',
    transitionType: 3,
    transitionDur: 0.48,
    fromScale: 1.05,
    toScale: 1.02,
    fromPan: [-0.012, -0.006],
    toPan: [0.014, 0.006],
    rollAmp: 0.0,
    lightLeak: 0.22,
    spotlight: 0.52,
    scanlines: 0.0,
    letterbox: 0.06,
    palette: { primary: '#ffd166', secondary: '#67f5c5', accent: '#c084fc', bg: '#0b091e' },
    intensity: 0.58,
    bloom: 0.38,
    glitch: 0.0,
    ambient: 'embers',
    swatch: '#ffd166',
  },
  {
    id: 'prechorus',
    act: '04',
    label: 'PRE-CHORUS',
    title: 'EXPIRY DATE ELEVATOR',
    url: `${SLIDE_BASE}/slide_05_prechorus.jpg`,
    start: 45.8,
    end: 67.8,
    lyricMode: 'stamp-stack',
    transitionType: 0,
    transitionDur: 0.45,
    fromScale: 1.02,
    toScale: 1.06,
    fromPan: [0.0, 0.018],
    toPan: [0.0, -0.018],
    rollAmp: 0.01,
    lightLeak: 0.34,
    spotlight: 0.28,
    scanlines: 0.0,
    letterbox: 0.03,
    palette: { primary: '#ff4da6', secondary: '#ffd166', accent: '#7df9ff', bg: '#1e0538' },
    intensity: 0.78,
    bloom: 0.42,
    glitch: 0.0,
    ambient: 'embers',
    swatch: '#c084fc',
  },
  {
    id: 'chorus_a',
    act: '05',
    label: 'CHORUS',
    title: 'BURN THE CALENDAR',
    url: `${SLIDE_BASE}/slide_06_chorus_fireworks.jpg`,
    start: 67.8,
    end: 84.8,
    lyricMode: 'anthem-firework',
    transitionType: 2,
    transitionDur: 0.5,
    fromScale: 1.02,
    toScale: 1.06,
    fromPan: [-0.012, 0.01],
    toPan: [0.012, -0.01],
    rollAmp: 0.012,
    lightLeak: 0.6,
    spotlight: 0.18,
    scanlines: 0.0,
    letterbox: 0.0,
    palette: { primary: '#ffd166', secondary: '#ff2e97', accent: '#00f5ff', bg: '#1a0230' },
    intensity: 0.96,
    bloom: 0.48,
    glitch: 0.0,
    ambient: 'fireworks',
    swatch: '#ffd166',
  },
  {
    id: 'chorus_b',
    act: '05',
    label: 'POST-CHORUS',
    title: 'TONIGHT SPEND IT ALL',
    url: `${SLIDE_BASE}/slide_07_chorus_post.jpg`,
    start: 84.8,
    end: 99.3,
    lyricMode: 'postchorus-chant',
    transitionType: 0,
    transitionDur: 0.36,
    fromScale: 1.05,
    toScale: 1.02,
    fromPan: [0.014, -0.008],
    toPan: [-0.014, 0.008],
    rollAmp: 0.028,
    lightLeak: 0.42,
    spotlight: 0.42,
    scanlines: 0.06,
    letterbox: 0.0,
    palette: { primary: '#00f5ff', secondary: '#ff2e97', accent: '#ffd166', bg: '#140229' },
    intensity: 0.98,
    bloom: 0.5,
    glitch: 0.0,
    ambient: 'fireworks',
    swatch: '#ff52a8',
  },
  {
    id: 'rap',
    act: '06',
    label: 'RAP',
    title: 'SOVEREIGN VAULT',
    url: `${SLIDE_BASE}/slide_08_rap_vault.jpg`,
    start: 99.3,
    end: 115.2,
    lyricMode: 'brutalist-rap',
    transitionType: 1,
    transitionDur: 0.32,
    fromScale: 1.03,
    toScale: 1.06,
    fromPan: [-0.01, 0.0],
    toPan: [0.012, -0.006],
    rollAmp: 0.032,
    lightLeak: 0.22,
    spotlight: 0.58,
    scanlines: 0.18,
    letterbox: 0.0,
    palette: { primary: '#ff2a4b', secondary: '#ffffff', accent: '#ffb703', bg: '#0c0208' },
    intensity: 0.92,
    bloom: 0.42,
    glitch: 0.0,
    ambient: 'sparks',
    swatch: '#ff2a4b',
  },
  {
    id: 'doubletime',
    act: '07',
    label: 'DOUBLE-TIME',
    title: 'ALL MINE · 都归我',
    url: `${SLIDE_BASE}/slide_09_doubletime.jpg`,
    start: 115.2,
    end: 129.5,
    lyricMode: 'strobe-slam',
    transitionType: 1,
    transitionDur: 0.24,
    fromScale: 1.03,
    toScale: 1.06,
    fromPan: [0.0, 0.0],
    toPan: [0.0, 0.0],
    rollAmp: 0.032,
    lightLeak: 0.3,
    spotlight: 0.4,
    scanlines: 0.2,
    letterbox: 0.0,
    palette: { primary: '#ffffff', secondary: '#ff1744', accent: '#ffd600', bg: '#080110' },
    intensity: 1.0,
    bloom: 0.48,
    glitch: 0.0,
    ambient: 'sparks',
    swatch: '#ff5252',
  },
  {
    id: 'dancebreak',
    act: '08',
    label: 'DANCE BREAK',
    title: 'KALEIDOSCOPE DISCO',
    url: `${SLIDE_BASE}/slide_10_dancebreak.jpg`,
    start: 129.5,
    end: 146.5,
    lyricMode: 'anthem-firework',
    transitionType: 0,
    transitionDur: 0.4,
    fromScale: 1.02,
    toScale: 1.06,
    fromPan: [-0.014, 0.0],
    toPan: [0.014, 0.0],
    rollAmp: 0.022,
    lightLeak: 0.46,
    spotlight: 0.56,
    scanlines: 0.0,
    letterbox: 0.0,
    palette: { primary: '#00f5ff', secondary: '#ff2d95', accent: '#b4ff00', bg: '#05021a' },
    intensity: 0.95,
    bloom: 0.48,
    glitch: 0.0,
    ambient: 'streaks',
    swatch: '#00f5ff',
  },
  {
    id: 'bridge',
    act: '09',
    label: 'BRIDGE',
    title: 'AI LULLABY · 03:14 AM',
    url: `${SLIDE_BASE}/slide_11_bridge.jpg`,
    start: 146.5,
    end: 167.4,
    lyricMode: 'whisper-lullaby',
    transitionType: 3,
    transitionDur: 1.1,
    fromScale: 1.01,
    toScale: 1.045,
    fromPan: [-0.01, 0.008],
    toPan: [0.01, -0.008],
    rollAmp: 0.012,
    lightLeak: 0.14,
    spotlight: 0.12,
    scanlines: 0.0,
    letterbox: 0.065,
    palette: { primary: '#ffe4b5', secondary: '#93c5fd', accent: '#f9a8d4', bg: '#04091b' },
    intensity: 0.28,
    bloom: 0.3,
    glitch: 0.0,
    ambient: 'bokeh',
    swatch: '#93c5fd',
  },
  {
    id: 'build',
    act: '10',
    label: 'BUILD',
    title: '3 · 2 · 1 · HEY!',
    url: `${SLIDE_BASE}/slide_12_finale_outro.jpg`,
    start: 167.4,
    end: 179.2,
    lyricMode: 'countdown-impact',
    transitionType: 2,
    transitionDur: 0.48,
    fromScale: 1.02,
    toScale: 1.09,
    fromPan: [0.0, 0.0],
    toPan: [0.0, 0.0],
    rollAmp: 0.02,
    lightLeak: 0.56,
    spotlight: 0.28,
    scanlines: 0.0,
    letterbox: 0.0,
    palette: { primary: '#00ffff', secondary: '#ff2e97', accent: '#fff066', bg: '#160233' },
    intensity: 0.92,
    bloom: 0.5,
    glitch: 0.0,
    ambient: 'streaks',
    swatch: '#e879f9',
  },
  {
    id: 'finalchorus',
    act: '11',
    label: 'FINAL CHORUS',
    title: 'KEY CHANGE SUPERNOVA',
    url: `${SLIDE_BASE}/slide_12_finale_outro.jpg`,
    start: 179.2,
    end: 210.0,
    lyricMode: 'anthem-firework',
    transitionType: 2,
    transitionDur: 0.5,
    fromScale: 1.06,
    toScale: 1.02,
    fromPan: [-0.015, -0.008],
    toPan: [0.015, 0.008],
    rollAmp: 0.014,
    lightLeak: 0.64,
    spotlight: 0.22,
    scanlines: 0.0,
    letterbox: 0.0,
    palette: { primary: '#ffe57f', secondary: '#00ffff', accent: '#ff2e97', bg: '#1a0336' },
    intensity: 1.0,
    bloom: 0.52,
    glitch: 0.0,
    ambient: 'fireworks',
    swatch: '#fbbf24',
  },
  {
    id: 'outro',
    act: '12',
    label: 'OUTRO',
    title: 'DAWN · 就算赢',
    url: `${SLIDE_BASE}/slide_12_finale_outro.jpg`,
    start: 210.0,
    end: 237.0,
    lyricMode: 'dawn-outro',
    transitionType: 3,
    transitionDur: 1.2,
    fromScale: 1.02,
    toScale: 1.05,
    fromPan: [0.008, 0.006],
    toPan: [-0.008, -0.008],
    rollAmp: 0.01,
    lightLeak: 0.55,
    spotlight: 0.08,
    scanlines: 0.0,
    letterbox: 0.06,
    palette: { primary: '#ffd180', secondary: '#c4b5fd', accent: '#ff8fab', bg: '#08051a' },
    intensity: 0.34,
    bloom: 0.34,
    glitch: 0.0,
    ambient: 'bokeh',
    swatch: '#fdba74',
  },
];

export const BURST_CUES = [
  { t: 7.9, text: '等等 那是我的', color: '#00f0ff', accent: '#ff2d95', power: 1.1 },
  { t: 67.88, text: '今晚全花光', color: '#ffd166', accent: '#ff2e97', power: 1.4 },
  { t: 71.4, text: '把日历撕成烟花', color: '#ff2e97', accent: '#ffd166', power: 1.5 },
  { t: 75.24, text: '丢进回收站', color: '#00f5ff', accent: '#ff2e97', power: 1.25 },
  { t: 86.5, text: '全花光', color: '#ffd166', accent: '#00f5ff', power: 1.3 },
  { t: 96.5, text: '미쳤어', color: '#ff2e97', accent: '#ffd166', power: 1.45 },
  { t: 124.9, text: '都归我', color: '#ff1744', accent: '#ffd600', power: 1.6 },
  { t: 125.9, text: '都归我', color: '#ffffff', accent: '#ff1744', power: 1.65 },
  { t: 126.9, text: '都归我', color: '#ffd600', accent: '#ff1744', power: 1.7 },
  { t: 127.9, text: '都归我', color: '#ff1744', accent: '#ffffff', power: 1.85 },
  { t: 177.1, text: 'HEY!', color: '#fff066', accent: '#ff2e97', power: 1.9 },
  { t: 179.2, text: '今晚全花光', color: '#ffe57f', accent: '#00ffff', power: 1.7 },
  { t: 182.8, text: '把日历撕成烟花', color: '#ff2e97', accent: '#ffe57f', power: 1.8 },
  { t: 201.1, text: '今晚全花光', color: '#00ffff', accent: '#ff2e97', power: 1.7 },
  { t: 219.6, text: '那今天 就算赢', color: '#ffd180', accent: '#ff8fab', power: 1.2 },
];

const GLITCH_808_CUES = [
  { t: 3.6, dur: 0.32, amp: 0.85 },
  { t: 7.9, dur: 0.35, amp: 0.85 },
  { t: 11.2, dur: 0.25, amp: 0.7 },
  { t: 65.2, dur: 0.22, amp: 0.72 },
  { t: 66.1, dur: 0.22, amp: 0.8 },
  { t: 66.9, dur: 0.22, amp: 0.88 },
  { t: 96.5, dur: 0.38, amp: 0.92 },
  { t: 99.3, dur: 0.24, amp: 0.85 },
  { t: 107.8, dur: 0.2, amp: 0.75 },
  { t: 115.2, dur: 0.24, amp: 0.9 },
  { t: 124.9, dur: 0.18, amp: 0.95 },
  { t: 125.9, dur: 0.18, amp: 0.95 },
  { t: 126.9, dur: 0.18, amp: 0.95 },
  { t: 127.9, dur: 0.18, amp: 1.0 },
  { t: 145.2, dur: 0.45, amp: 0.92 },
  { t: 221.9, dur: 0.24, amp: 0.65 },
  { t: 232.2, dur: 0.28, amp: 0.72 },
];

const FLASH_CUES = [15.0, 67.8, 99.3, 115.2, 124.9, 125.9, 126.9, 127.9, 129.5, 177.1, 179.2];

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

  const transDur = cur.url === prev.url ? 0.001 : cur.transitionDur;
  const mix = idx === 0 ? 1.0 : smoothstep(0, transDur, localTime);

  const palette = {
    primary: lerpHex(prev.palette.primary, cur.palette.primary, mix),
    secondary: lerpHex(prev.palette.secondary, cur.palette.secondary, mix),
    accent: lerpHex(prev.palette.accent, cur.palette.accent, mix),
    bg: lerpHex(prev.palette.bg, cur.palette.bg, mix),
  };

  let glitch = 0.0;
  for (const sp of GLITCH_808_CUES) {
    if (time >= sp.t && time <= sp.t + sp.dur) {
      const env = Math.sin(((time - sp.t) / sp.dur) * Math.PI);
      glitch = Math.max(glitch, sp.amp * env);
    }
  }

  let intensity = lerp(prev.intensity, cur.intensity, mix);
  let bloom = lerp(prev.bloom, cur.bloom, mix);
  let buildZoom = 0;

  if (cur.id === 'prechorus') {
    intensity += progress * 0.14;
    bloom += progress * 0.06;
  } else if (cur.id === 'build') {
    intensity = lerp(0.55, 1.0, progress);
    bloom = lerp(0.42, 0.62, progress);
    buildZoom = progress * progress;
  } else if (cur.id === 'outro') {
    intensity *= 1.0 - progress * 0.45;
  }

  let flash = 0;
  let invert = 0;
  for (const fc of FLASH_CUES) {
    const d = time - fc;
    if (d >= 0 && d < 0.2) {
      flash = Math.max(flash, Math.pow(1 - d / 0.2, 2.4) * 0.58);
      if (d < 0.07 && fc >= 124 && fc <= 128) invert = 0.78;
    }
  }

  const ease = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
  const scale = lerp(cur.fromScale, cur.toScale, ease);
  const panX = lerp(cur.fromPan[0], cur.toPan[0], ease);
  const panY = lerp(cur.fromPan[1], cur.toPan[1], ease);

  const rollAmp = lerp(prev.rollAmp ?? 0, cur.rollAmp ?? 0, mix);
  const roll = rollAmp > 0 ? Math.sin(time * (cur.id === 'rap' || cur.id === 'doubletime' ? 1.8 : 0.72)) * rollAmp : 0;
  const lightLeak = lerp(prev.lightLeak ?? 0, cur.lightLeak ?? 0, mix);
  const spotlight = lerp(prev.spotlight ?? 0, cur.spotlight ?? 0, mix);
  const scanlines = lerp(prev.scanlines ?? 0, cur.scanlines ?? 0, mix);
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
    bloom: Math.max(0.2, Math.min(0.7, bloom)),
    glitch: Math.max(0, Math.min(1, glitch)),
    flash,
    invert,
    buildZoom,
    scale,
    panX,
    panY,
    roll,
    lightLeak,
    spotlight,
    scanlines,
    letterbox,
    lyricMode: cur.lyricMode,
    ambient: cur.ambient,
  };
}

export const HARD_CURRENCY_TRACK = {
  id: '03-hard-currency',
  code: '03',
  shortLabel: '03 硬通货',
  title: '硬通货',
  subtitle: 'HARD CURRENCY',
  pageTitle: '硬通货 · HARD CURRENCY — Three.js WebGPU MV',
  album: '臆断',
  bpm: 122,
  durationFallback: 237.0,
  audioUrl: './tracks/03-hard-currency/track.mp3',
  lrcUrl: './tracks/03-hard-currency/lyrics.lrc',
  defaultOutputRel: '03.硬通货/硬通货-MV-1080p60.mp4',
  splashKicker: 'POP-ART ANIME SLIDES · GPU KINETIC LYRICS · 1080P 60FPS READY',
  splashSub: 'HARD CURRENCY // 122 BPM · 点击任意处播放音乐与 MV',
  idleShowcase: { start: 68.5, span: 14, speed: 0.65 },
  features: {
    dollarRain: true,
    mirrorAtmosphere: false,
  },
  lyricOptions: {
    instrumentalGaps: [
      [12.8, 30.35],
      [129.35, 146.45],
    ],
    fadeOutSec: 0.28,
    lineCaps: [
      { match: '明天见', maxDur: 2.4 },
      { match: '算赢', maxDur: 7.5, finalMaxDur: 2.6 },
      { match: '不留到天亮', minGap: 5.0, maxDur: 4.6 },
    ],
    defaultMaxDur: 5.2,
    defaultGapThreshold: 7.5,
  },
  slides: SLIDES,
  burstCues: BURST_CUES,
  glitchCues: GLITCH_808_CUES,
  flashCues: FLASH_CUES,
  evaluateStoryboard,
};
