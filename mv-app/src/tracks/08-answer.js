/**
 * Track 08: 《答案》 (THE ANSWER) — 11-Act Visual & Shader Choreography
 * Designed by Gemini Carbon (High):
 * - Sun-drenched City-Pop & Japanese editorial gouache / 35mm analog summer
 * - Image-derived luminance-cutoff bloom (`uLightCutoff`) locked pixel-perfectly to artwork
 * - 5 fresh, non-cliché 2D TSL shader modules:
 *   `uFilmHalation`, `uSunBleach`, `uRisoGrain`, `uSummerShimmer`, `uApertureFrame`
 * - Zero sweeping lights, zero glitch tearing, zero particle pollution (0–14 sprites max!)
 */

const SLIDE_BASE = './tracks/08-answer/slides';

// Reusable UV-pinned 2D skeletal bone rigs (coordinates measured from UV contact sheets)
const CURTAIN_RIG = {
  root: [0.09, 0.96],
  radius: 0.16,
  clampBox: [0.0, 0.22, 0.36, 1.0],
  bones: [
    { len: 0.2, restAngle: -1.55, swayAmp: 0.032, swayFreq: 1.05, phase: 0.2, lag: 0.4 },
    { len: 0.2, restAngle: -1.62, swayAmp: 0.055, swayFreq: 1.05, phase: 0.2, lag: 0.55 },
    { len: 0.18, restAngle: -1.68, swayAmp: 0.072, swayFreq: 1.05, phase: 0.2, lag: 0.7 },
  ],
};
const BOUGAINVILLEA_RIG = {
  root: [0.18, 0.92],
  radius: 0.16,
  clampBox: [0.0, 0.45, 0.58, 1.0],
  bones: [
    { len: 0.16, restAngle: -2.4, swayAmp: 0.025, swayFreq: 1.35, phase: 0.4, lag: 0.4 },
    { len: 0.15, restAngle: -2.25, swayAmp: 0.038, swayFreq: 1.35, phase: 0.4, lag: 0.6 },
  ],
};
const SHRUB_LEFT_RIG = {
  root: [0.04, 0.44],
  radius: 0.13,
  clampBox: [0.0, 0.25, 0.22, 0.65],
  bones: [
    { len: 0.12, restAngle: 0.3, swayAmp: 0.032, swayFreq: 1.5, phase: 1.1, lag: 0.5 },
    { len: 0.1, restAngle: 0.6, swayAmp: 0.045, swayFreq: 1.5, phase: 1.1, lag: 0.6 },
  ],
};
const TREE_RIGHT_RIG = {
  root: [0.96, 0.62],
  radius: 0.14,
  clampBox: [0.78, 1.0, 0.38, 0.85],
  bones: [
    { len: 0.12, restAngle: 2.6, swayAmp: 0.028, swayFreq: 1.25, phase: 2.2, lag: 0.45 },
    { len: 0.1, restAngle: 2.35, swayAmp: 0.042, swayFreq: 1.25, phase: 2.2, lag: 0.55 },
  ],
};
const SKETCHBOOK_RIG = {
  root: [0.79, 0.2],
  radius: 0.12,
  clampBox: [0.68, 0.96, 0.14, 0.38],
  bones: [
    { len: 0.08, restAngle: 0.4, swayAmp: 0.042, swayFreq: 2.1, phase: 0.3, lag: 0.5 },
    { len: 0.07, restAngle: 0.72, swayAmp: 0.068, swayFreq: 2.1, phase: 0.3, lag: 0.65 },
  ],
};
const TOP_RIGHT_PALM_RIG = {
  root: [0.96, 0.94],
  radius: 0.15,
  clampBox: [0.76, 1.0, 0.68, 1.0],
  bones: [
    { len: 0.14, restAngle: -2.4, swayAmp: 0.036, swayFreq: 1.35, phase: 0.9, lag: 0.5 },
    { len: 0.12, restAngle: -2.6, swayAmp: 0.052, swayFreq: 1.35, phase: 0.9, lag: 0.6 },
  ],
};
const CHORUS_PALM_RIGS = [
  {
    root: [0.055, 0.46], radius: 0.14, clampBox: [0.0, 0.15, 0.42, 1.0],
    bones: [
      { len: 0.2, restAngle: 1.56, swayAmp: 0.022, swayFreq: 1.15, phase: 0.0, lag: 0.4 },
      { len: 0.2, restAngle: 1.55, swayAmp: 0.036, swayFreq: 1.15, phase: 0.0, lag: 0.55 },
    ],
  },
  {
    root: [0.135, 0.48], radius: 0.12, clampBox: [0.06, 0.22, 0.44, 0.88],
    bones: [
      { len: 0.16, restAngle: 1.55, swayAmp: 0.025, swayFreq: 1.25, phase: 0.8, lag: 0.4 },
      { len: 0.15, restAngle: 1.57, swayAmp: 0.04, swayFreq: 1.25, phase: 0.8, lag: 0.55 },
    ],
  },
  {
    root: [0.925, 0.48], radius: 0.14, clampBox: [0.83, 1.0, 0.45, 1.0],
    bones: [
      { len: 0.2, restAngle: 1.57, swayAmp: 0.022, swayFreq: 1.18, phase: 1.6, lag: 0.4 },
      { len: 0.19, restAngle: 1.59, swayAmp: 0.038, swayFreq: 1.18, phase: 1.6, lag: 0.55 },
    ],
  },
  {
    root: [0.975, 0.46], radius: 0.11, clampBox: [0.89, 1.0, 0.42, 0.82],
    bones: [
      { len: 0.13, restAngle: 1.57, swayAmp: 0.028, swayFreq: 1.32, phase: 2.3, lag: 0.4 },
      { len: 0.12, restAngle: 1.58, swayAmp: 0.042, swayFreq: 1.32, phase: 2.3, lag: 0.55 },
    ],
  },
];
const TONEARM_RIG = {
  root: [0.355, 0.78], radius: 0.08, clampBox: [0.31, 0.44, 0.5, 0.84],
  bones: [{ len: 0.22, restAngle: -1.44, swayAmp: 0.014, swayFreq: 0.75, phase: 0.0, lag: 0.0 }],
};
const TRAIN_NOTEBOOK_RIG = {
  root: [0.37, 0.44], radius: 0.1, clampBox: [0.3, 0.46, 0.4, 0.56],
  bones: [
    { len: 0.055, restAngle: 0.65, swayAmp: 0.052, swayFreq: 2.3, phase: 0.5, lag: 0.45 },
    { len: 0.045, restAngle: 0.9, swayAmp: 0.078, swayFreq: 2.3, phase: 0.5, lag: 0.6 },
  ],
};
const POLAROID_RIGS = [
  { root: [0.23, 0.78], radius: 0.11, clampBox: [0.16, 0.3, 0.5, 0.82], bones: [{ len: 0.21, restAngle: -1.58, swayAmp: 0.052, swayFreq: 1.45, phase: 0.0, lag: 0.0 }] },
  { root: [0.37, 0.76], radius: 0.11, clampBox: [0.3, 0.44, 0.48, 0.8], bones: [{ len: 0.2, restAngle: -1.55, swayAmp: 0.048, swayFreq: 1.62, phase: 1.2, lag: 0.0 }] },
  { root: [0.5, 0.77], radius: 0.11, clampBox: [0.43, 0.57, 0.49, 0.81], bones: [{ len: 0.2, restAngle: -1.59, swayAmp: 0.056, swayFreq: 1.38, phase: 2.4, lag: 0.0 }] },
  { root: [0.64, 0.8], radius: 0.11, clampBox: [0.57, 0.71, 0.52, 0.84], bones: [{ len: 0.2, restAngle: -1.54, swayAmp: 0.046, swayFreq: 1.56, phase: 3.5, lag: 0.0 }] },
  { root: [0.78, 0.84], radius: 0.11, clampBox: [0.71, 0.85, 0.56, 0.88], bones: [{ len: 0.2, restAngle: -1.56, swayAmp: 0.054, swayFreq: 1.48, phase: 4.6, lag: 0.0 }] },
];
const FESTOON_RIG = {
  root: [0.0, 0.68], radius: 0.12, clampBox: [0.0, 0.28, 0.42, 0.74],
  bones: [
    { len: 0.2, restAngle: -0.32, swayAmp: 0.022, swayFreq: 1.3, phase: 0.2, lag: 0.4 },
    { len: 0.2, restAngle: -0.38, swayAmp: 0.032, swayFreq: 1.3, phase: 0.2, lag: 0.55 },
  ],
};
const DIST_PALM_RIG = {
  root: [0.175, 0.28], radius: 0.08, clampBox: [0.12, 0.22, 0.25, 0.46],
  bones: [{ len: 0.12, restAngle: 1.55, swayAmp: 0.028, swayFreq: 1.4, phase: 1.4, lag: 0.0 }],
};

export const SLIDES = [
  {
    id: 'answer_intro',
    act: '01',
    label: 'INTRO',
    title: 'WET INK & MORNING PAPER',
    url: `${SLIDE_BASE}/slide_01_wet_ink_desk.jpg`,
    start: 0.0,
    end: 20.3,
    lyricMode: 'wet-ink-script',
    transitionType: 3,
    transitionDur: 1.1,
    fromScale: 1.01,
    toScale: 1.032,
    fromPan: [-0.005, 0.003],
    toPan: [0.004, -0.002],
    rollAmp: 0.0,
    letterbox: 0.045,
    lightCutoff: 0.55,
    cutoffThresh: 0.58,
    filmHalation: 0.18,
    sunBleach: 0.0,
    risoGrain: 0.0,
    summerShimmer: 0.0,
    shimmerBandY: 0.44,
    apertureFrame: 0.0,
    rigs: [CURTAIN_RIG],
    localFxType: 1,
    localFxAmt: 0.95,
    seaRippleMode: 0,
    seaRippleAmt: 0.0,
    parallelRay: 0.0,
    palette: { primary: '#38BDF8', secondary: '#1D4ED8', accent: '#F59E0B', bg: '#0F2942' },
    intensity: 0.42,
    bloom: 0.28,
    ambient: 'bokeh',
    swatch: '#38BDF8',
  },
  {
    id: 'answer_verse1',
    act: '02',
    label: 'VERSE 1',
    title: 'FOLDED ROAD STEPS',
    url: `${SLIDE_BASE}/slide_02_folded_road_steps.jpg`,
    start: 20.3,
    end: 38.1,
    lyricMode: 'editorial-notebook',
    transitionType: 3,
    transitionDur: 1.0,
    fromScale: 1.012,
    toScale: 1.035,
    fromPan: [-0.006, -0.003],
    toPan: [0.006, 0.004],
    rollAmp: 0.0,
    letterbox: 0.035,
    lightCutoff: 0.68,
    cutoffThresh: 0.52,
    filmHalation: 0.28,
    sunBleach: 0.0,
    risoGrain: 0.0,
    summerShimmer: 0.0,
    shimmerBandY: 0.44,
    apertureFrame: 0.0,
    rigs: [BOUGAINVILLEA_RIG, SHRUB_LEFT_RIG, TREE_RIGHT_RIG],
    localFxType: 7,
    localFxAmt: 0.9,
    seaRippleMode: 0,
    seaRippleAmt: 0.0,
    parallelRay: 0.0,
    palette: { primary: '#38BDF8', secondary: '#0284C7', accent: '#F97316', bg: '#0B3152' },
    intensity: 0.54,
    bloom: 0.3,
    ambient: 'bokeh',
    swatch: '#0284C7',
  },
  {
    id: 'answer_pre1',
    act: '03',
    label: 'PRE-CHORUS 1',
    title: 'PEN & HORIZON RAIL',
    url: `${SLIDE_BASE}/slide_03_pen_horizon_rail.jpg`,
    start: 38.1,
    end: 53.2,
    lyricMode: 'editorial-notebook',
    transitionType: 3,
    transitionDur: 0.95,
    fromScale: 1.01,
    toScale: 1.032,
    fromPan: [0.005, 0.002],
    toPan: [-0.006, -0.003],
    rollAmp: 0.0,
    letterbox: 0.025,
    lightCutoff: 0.74,
    cutoffThresh: 0.48,
    filmHalation: 0.52,
    sunBleach: 0.0,
    risoGrain: 0.0,
    summerShimmer: 0.0,
    shimmerBandY: 0.46,
    apertureFrame: 0.0,
    rigs: [SKETCHBOOK_RIG, TOP_RIGHT_PALM_RIG],
    localFxType: 8,
    localFxAmt: 1.0,
    seaRippleMode: 1,
    seaRippleAmt: 0.92,
    parallelRay: 0.92,
    palette: { primary: '#2DD4BF', secondary: '#0284C7', accent: '#FF6B35', bg: '#0B3152' },
    intensity: 0.68,
    bloom: 0.32,
    ambient: 'bokeh',
    swatch: '#2DD4BF',
  },
  {
    id: 'answer_chorus1',
    act: '04',
    label: 'CHORUS 1',
    title: 'SUNNY FUNK COAST',
    url: `${SLIDE_BASE}/slide_04_sunny_funk_coast.jpg`,
    start: 53.2,
    end: 79.8,
    lyricMode: 'funk-call-stack',
    transitionType: 3,
    transitionDur: 0.85,
    fromScale: 1.012,
    toScale: 1.038,
    fromPan: [-0.007, 0.002],
    toPan: [0.008, -0.002],
    rollAmp: 0.0,
    letterbox: 0.0,
    lightCutoff: 0.82,
    cutoffThresh: 0.5,
    filmHalation: 0.42,
    sunBleach: 0.0,
    risoGrain: 0.0,
    summerShimmer: 0.0,
    shimmerBandY: 0.42,
    apertureFrame: 0.0,
    rigs: CHORUS_PALM_RIGS,
    localFxType: 9,
    localFxAmt: 0.95,
    seaRippleMode: 2,
    seaRippleAmt: 0.72,
    parallelRay: 0.0,
    palette: { primary: '#2DD4BF', secondary: '#0284C7', accent: '#FF6B35', bg: '#0B3152' },
    intensity: 0.86,
    bloom: 0.34,
    ambient: 'bokeh',
    swatch: '#FF6B35',
  },
  {
    id: 'answer_interlude',
    act: '05',
    label: 'INTERLUDE',
    title: 'VINYL & CREAM SODA',
    url: `${SLIDE_BASE}/slide_05_funk_patio_groove.jpg`,
    start: 79.8,
    end: 88.6,
    lyricMode: 'funk-call-stack',
    transitionType: 3,
    transitionDur: 0.85,
    fromScale: 1.01,
    toScale: 1.028,
    fromPan: [0.004, -0.003],
    toPan: [-0.004, 0.003],
    rollAmp: 0.0,
    letterbox: 0.0,
    lightCutoff: 0.0,
    cutoffThresh: 0.55,
    filmHalation: 0.34,
    sunBleach: 0.0,
    risoGrain: 0.0,
    summerShimmer: 0.0,
    shimmerBandY: 0.44,
    apertureFrame: 0.65,
    rigs: [TONEARM_RIG],
    localFxType: 2,
    localFxAmt: 0.95,
    seaRippleMode: 0,
    seaRippleAmt: 0.0,
    parallelRay: 0.0,
    palette: { primary: '#FFB703', secondary: '#2DD4BF', accent: '#FF5A36', bg: '#1E293B' },
    intensity: 0.62,
    bloom: 0.28,
    ambient: 'bokeh',
    swatch: '#FFB703',
  },
  {
    id: 'answer_verse2',
    act: '06',
    label: 'VERSE 2',
    title: 'SUN-BLEACHED TRAIN',
    url: `${SLIDE_BASE}/slide_06_sunbleached_train_window.jpg`,
    start: 88.6,
    end: 106.1,
    lyricMode: 'sunbleached-margin',
    transitionType: 3,
    transitionDur: 1.2,
    fromScale: 1.01,
    toScale: 1.028,
    fromPan: [-0.005, 0.001],
    toPan: [0.006, -0.001],
    rollAmp: 0.0,
    letterbox: 0.045,
    lightCutoff: 0.64,
    cutoffThresh: 0.46,
    filmHalation: 0.22,
    sunBleach: 0.76,
    risoGrain: 0.0,
    summerShimmer: 0.0,
    shimmerBandY: 0.44,
    apertureFrame: 0.0,
    rigs: [TRAIN_NOTEBOOK_RIG],
    localFxType: 3,
    localFxAmt: 0.92,
    seaRippleMode: 0,
    seaRippleAmt: 0.0,
    parallelRay: 0.0,
    palette: { primary: '#FBBF24', secondary: '#7DD3C8', accent: '#E07A5F', bg: '#475569' },
    intensity: 0.46,
    bloom: 0.26,
    ambient: 'bokeh',
    swatch: '#E07A5F',
  },
  {
    id: 'answer_pre2',
    act: '07',
    label: 'PRE-CHORUS 2',
    title: 'LATE-AFTERNOON RESOLVE',
    url: `${SLIDE_BASE}/slide_03_pen_horizon_rail.jpg`,
    start: 106.1,
    end: 121.2,
    lyricMode: 'editorial-notebook',
    transitionType: 3,
    transitionDur: 1.0,
    fromScale: 1.032,
    toScale: 1.012,
    fromPan: [-0.006, -0.002],
    toPan: [0.006, 0.002],
    rollAmp: 0.0,
    letterbox: 0.025,
    lightCutoff: 0.72,
    cutoffThresh: 0.48,
    filmHalation: 0.68,
    sunBleach: 0.18,
    risoGrain: 0.0,
    summerShimmer: 0.0,
    shimmerBandY: 0.46,
    apertureFrame: 0.0,
    rigs: [SKETCHBOOK_RIG, TOP_RIGHT_PALM_RIG],
    localFxType: 8,
    localFxAmt: 1.0,
    seaRippleMode: 1,
    seaRippleAmt: 0.92,
    parallelRay: 0.85,
    palette: { primary: '#F59E0B', secondary: '#0369A1', accent: '#F97316', bg: '#0B3152' },
    intensity: 0.72,
    bloom: 0.34,
    ambient: 'bokeh',
    swatch: '#F59E0B',
  },
  {
    id: 'answer_chorus2',
    act: '08',
    label: 'CHORUS 2',
    title: 'STACKED SKY POSTCARDS',
    url: `${SLIDE_BASE}/slide_07_stacked_sky_postcards.jpg`,
    start: 121.2,
    end: 148.5,
    lyricMode: 'funk-call-stack',
    transitionType: 3,
    transitionDur: 0.9,
    fromScale: 1.01,
    toScale: 1.036,
    fromPan: [0.006, 0.002],
    toPan: [-0.007, -0.002],
    rollAmp: 0.0,
    letterbox: 0.0,
    lightCutoff: 0.78,
    cutoffThresh: 0.5,
    filmHalation: 0.56,
    sunBleach: 0.0,
    risoGrain: 0.0,
    summerShimmer: 0.0,
    shimmerBandY: 0.38,
    apertureFrame: 0.0,
    rigs: POLAROID_RIGS,
    localFxType: 4,
    localFxAmt: 0.95,
    seaRippleMode: 0,
    seaRippleAmt: 0.0,
    parallelRay: 0.0,
    palette: { primary: '#FBBF24', secondary: '#0369A1', accent: '#F97316', bg: '#0B3152' },
    intensity: 0.88,
    bloom: 0.34,
    ambient: 'bokeh',
    swatch: '#F97316',
  },
  {
    id: 'answer_bridge',
    act: '09',
    label: 'BRIDGE',
    title: 'KEEPSAKE STACK',
    url: `${SLIDE_BASE}/slide_08_stacked_days_amber.jpg`,
    start: 148.5,
    end: 159.9,
    lyricMode: 'polaroid-stack-bridge',
    transitionType: 3,
    transitionDur: 1.15,
    fromScale: 1.01,
    toScale: 1.028,
    fromPan: [-0.003, 0.002],
    toPan: [0.003, -0.002],
    rollAmp: 0.0,
    letterbox: 0.0,
    lightCutoff: 0.0,
    cutoffThresh: 0.55,
    filmHalation: 0.48,
    sunBleach: 0.34,
    risoGrain: 0.0,
    summerShimmer: 0.0,
    shimmerBandY: 0.44,
    apertureFrame: 0.88,
    rigs: [],
    localFxType: 5,
    localFxAmt: 0.95,
    seaRippleMode: 0,
    seaRippleAmt: 0.0,
    parallelRay: 0.0,
    palette: { primary: '#D97706', secondary: '#FDA4AF', accent: '#FEFCE8', bg: '#451A03' },
    intensity: 0.52,
    bloom: 0.28,
    ambient: 'bokeh',
    swatch: '#D97706',
  },
  {
    id: 'answer_final',
    act: '10',
    label: 'FINAL CHORUS',
    title: 'GOLDEN-HOUR HIGHWAY',
    url: `${SLIDE_BASE}/slide_09_golden_hour_highway.jpg`,
    start: 159.9,
    end: 206.5,
    lyricMode: 'funk-call-stack',
    transitionType: 3,
    transitionDur: 0.65,
    fromScale: 1.012,
    toScale: 1.042,
    fromPan: [-0.007, 0.003],
    toPan: [0.007, -0.003],
    rollAmp: 0.0,
    letterbox: 0.0,
    lightCutoff: 0.9,
    cutoffThresh: 0.45,
    filmHalation: 0.88,
    sunBleach: 0.0,
    risoGrain: 0.0,
    summerShimmer: 0.0,
    shimmerBandY: 0.44,
    apertureFrame: 0.0,
    rigs: [FESTOON_RIG, DIST_PALM_RIG],
    localFxType: 6,
    localFxAmt: 1.0,
    seaRippleMode: 3,
    seaRippleAmt: 0.8,
    parallelRay: 0.0,
    palette: { primary: '#FFB703', secondary: '#1D4ED8', accent: '#FB7185', bg: '#1E1B4B' },
    intensity: 0.96,
    bloom: 0.38,
    ambient: 'bokeh',
    swatch: '#FB7185',
  },
  {
    id: 'answer_outro',
    act: '11',
    label: 'OUTRO',
    title: 'INK STILL WET',
    url: `${SLIDE_BASE}/slide_01_wet_ink_desk.jpg`,
    start: 206.5,
    end: 217.63,
    lyricMode: 'wet-ink-script',
    transitionType: 3,
    transitionDur: 1.25,
    fromScale: 1.028,
    toScale: 1.01,
    fromPan: [0.004, -0.002],
    toPan: [0.0, 0.0],
    rollAmp: 0.0,
    letterbox: 0.05,
    lightCutoff: 0.48,
    cutoffThresh: 0.56,
    filmHalation: 0.64,
    sunBleach: 0.24,
    risoGrain: 0.0,
    summerShimmer: 0.0,
    shimmerBandY: 0.44,
    apertureFrame: 0.0,
    rigs: [CURTAIN_RIG],
    localFxType: 1,
    localFxAmt: 0.85,
    seaRippleMode: 0,
    seaRippleAmt: 0.0,
    parallelRay: 0.0,
    freezeAt: 214.7,
    palette: { primary: '#FDBA74', secondary: '#9A3412', accent: '#38BDF8', bg: '#1E1B4B' },
    intensity: 0.36,
    bloom: 0.28,
    ambient: 'bokeh',
    swatch: '#FDBA74',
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
  const lightCutoff = lerp(prev.lightCutoff ?? 0, cur.lightCutoff ?? 0, mix);
  const cutoffThresh = lerp(prev.cutoffThresh ?? 0.5, cur.cutoffThresh ?? 0.5, mix);
  const filmHalation = lerp(prev.filmHalation ?? 0, cur.filmHalation ?? 0, mix);
  const sunBleach = lerp(prev.sunBleach ?? 0, cur.sunBleach ?? 0, mix);
  const risoGrain = lerp(prev.risoGrain ?? 0, cur.risoGrain ?? 0, mix);
  const summerShimmer = lerp(prev.summerShimmer ?? 0, cur.summerShimmer ?? 0, mix);
  const shimmerBandY = lerp(prev.shimmerBandY ?? 0.44, cur.shimmerBandY ?? 0.44, mix);
  let apertureFrame = lerp(prev.apertureFrame ?? 0, cur.apertureFrame ?? 0, mix);
  const letterbox = lerp(prev.letterbox ?? 0, cur.letterbox ?? 0, mix);

  // Bridge Polaroid frame opens wide into the whole-step Final Chorus key lift!
  if (cur.id === 'answer_bridge' && time >= 158.2) {
    apertureFrame *= 1.0 - smoothstep(158.2, 159.9, time);
  }

  // Freeze camera crisply on final stop "墨迹还没干" at 214.70s!
  const freezeAt = 214.7;
  const effTime = cur.id === 'answer_outro' ? Math.min(time, freezeAt) : time;
  const effLocal = Math.max(0, effTime - cur.start);
  const effProg = Math.max(0, Math.min(1, effLocal / dur));
  const ease = effProg < 0.5 ? 2 * effProg * effProg : 1 - Math.pow(-2 * effProg + 2, 2) / 2;

  const scale = lerp(cur.fromScale, cur.toScale, ease);
  const panX = lerp(cur.fromPan[0], cur.toPan[0], ease);
  const panY = lerp(cur.fromPan[1], cur.toPan[1], ease);
  const roll = 0.0;
  const fxFade = mix > 0.2 ? (mix - 0.2) / 0.8 : 0.0;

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
    bloom: Math.max(0.2, Math.min(0.45, bloom)),
    glitch: 0.0,
    flash: 0.0,
    invert: 0.0,
    buildZoom: 0.0,
    scale,
    panX,
    panY,
    roll,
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
    dreamBlur: 0.0,
    multiEcho: 0.0,
    mirrorFold: 0.0,
    nocturneMood: 0.0,
    prismHaze: 0.0,
    etherFade: 0.0,
    // Sunny Funk / 35mm Analog Summer uniforms
    filmHalation,
    sunBleach,
    risoGrain,
    summerShimmer,
    shimmerBandY,
    apertureFrame,
    localFxType: cur.localFxType ?? 0,
    localFxAmt: (cur.localFxAmt ?? 0) * fxFade,
    seaRippleMode: cur.seaRippleMode ?? 0,
    seaRippleAmt: (cur.seaRippleAmt ?? 0) * fxFade,
    parallelRay: lerp(prev.parallelRay ?? 0, cur.parallelRay ?? 0, mix),
    freezeAt: cur.freezeAt ?? 9999.0,
    lyricMode: cur.lyricMode,
    ambient: cur.ambient,
  };
}

export const ANSWER_TRACK = {
  id: '08-answer',
  code: '08',
  shortLabel: '08 答案',
  title: '答案',
  subtitle: 'THE ANSWER',
  pageTitle: '答案 · THE ANSWER — Three.js WebGPU MV',
  album: '臆断',
  bpm: 110,
  bpmLabel: '110 BPM · FUNK POP',
  noDrums: false,
  durationFallback: 217.63,
  audioUrl: './tracks/08-answer/track.mp3',
  lrcUrl: './tracks/08-answer/lyrics.lrc',
  defaultOutputRel: '08.答案/答案-MV-1080p60.mp4',
  splashKicker: 'MANDARIN FUNK POP · 110 BPM · 35MM SUMMER EDITION',
  splashSub: '《臆断》TRACK 08 // SUNNY FUNK · 点击任意处播放音乐与 MV',
  idleShowcase: { start: 54.5, span: 16, speed: 0.55 },
  features: {
    dollarRain: false,
    mirrorAtmosphere: false,
    sunnyFunk: true,
    sunnyFunkAtmosphere: true,
    rigged2DProps: true,
  },
  lyricOptions: {
    instrumentalGaps: [
      [0, 8.45],
      [13.3, 20.2],
      [79.8, 82.65],
      [209.0, 214.6],
      [216.9, 220.0],
    ],
    fadeOutSec: 0.34,
    lineCaps: [
      { match: '嘿', maxDur: 2.3 },
      { match: '墨迹还没干', maxDur: 2.0, finalMaxDur: 2.2 },
      { match: '(嘿) 慢慢来', maxDur: 2.6 },
      { match: '这一行 我来写完', maxDur: 8.1 },
      { match: '你和我 走过的晴天', maxDur: 5.5 },
      { match: '叠起来 就是答案', maxDur: 3.6 },
      { match: '叠成 我们的晴天', maxDur: 4.5 },
      { match: '你在身边 就是答案', maxDur: 8.6 },
      { match: '沿途 就是答案', maxDur: 5.5 },
    ],
    defaultMaxDur: 4.8,
    defaultGapThreshold: 7.5,
  },
  slides: SLIDES,
  burstCues: BURST_CUES,
  glitchCues: [],
  flashCues: [],
  evaluateStoryboard,
};
