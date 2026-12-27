import * as THREE from 'three/webgpu';

const W = 1920;
const H = 1080;

const FONT_CN = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Malgun Gothic", "Noto Sans KR", "Noto Sans SC", "Source Han Sans SC", sans-serif';
const FONT_EN = '"Segoe UI", "Montserrat", "Inter", system-ui, sans-serif';
const FONT_SERIF = '"Songti SC", "STSong", "Noto Serif SC", "Source Han Serif SC", "SimSun", "FangSong", "Microsoft YaHei", serif';

function clamp(v, lo = 0, hi = 1) {
  return Math.max(lo, Math.min(hi, v));
}
function easeOutBack(x) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const u = clamp(x);
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
}
function easeOutCubic(x) {
  return 1 - Math.pow(1 - clamp(x), 3);
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * High-resolution 1920x1080 Deterministic Kinetic Typography Engine.
 * Delivers 10 bespoke YOASOBI / Ado-style visual lyric archetypes + pixel sampling
 * so lyrics can literally explode into WebGPU fireworks particles!
 */
export class KineticLyricsEngine {
  constructor(trackConfig = null) {
    this.trackConfig = trackConfig;
    this.canvas = document.createElement('canvas');
    this.canvas.width = W;
    this.canvas.height = H;
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;

    // Offscreen scratch canvas for caching text-pixel burst silhouettes
    this.sampleCanvas = document.createElement('canvas');
    this.sampleCanvas.width = 960;
    this.sampleCanvas.height = 540;
    this.sampleCtx = this.sampleCanvas.getContext('2d', { willReadFrequently: true });
    this._burstCache = new Map();

    // Phrase pools for deterministic Danmaku / 弹幕刷屏 barrages
    this._rapDanmaku = [
      '我的姓', '不是谁的谁', '账单自己付', '眼泪自己擦干', '不能没有存款',
      '选修 不必修', '钥匙归我管', '不写进遗嘱', 'YEAH!!', '听好了',
      '脆弱可以', '清醒到底', 'HARD CURRENCY', '不靠谁', 'ALL MINE',
    ];
    this._doubleTimeDanmaku = [
      '不靠谁', '不等谁', '不求谁', '不还人情', '不看脸色', '不掉眼泪',
      '我的房', '我的床', '我的账', '我的胃', '我的猫', '我的花',
      '我的病', '我的药', '我的姓名', '我的命', '我的梦', '我的疯',
    ];
    this._allMineDanmaku = [
      '都归我', 'ALL MINE', '全归我!!', '都归我!!', 'MINE!', '我的!!', '都归我~~~',
    ];
    this._heyDanmaku = [
      'Hey~~~~~~~~~~', 'HEY!!!!!!!!', 'Hey~~~~~', '高能预警!!', '升调了升调了!!',
      '今晚全花光!!', '别眨眼!!', 'HEY~~~~~~', '起飞!!', 'HARD CURRENCY!!',
      '全员起立!!', 'BURN IT DOWN!!', 'EYYYYY~~~~', '炸裂!!', 'Hey Hey Hey!!',
    ];

    // Pre-rendered pop-art anime $100 banknote sprites: [mint-green, gold-foil VIP]
    this._dollarSprites = [
      this._createDollarSprite(false),
      this._createDollarSprite(true),
    ];
  }

  /**
   * Generates a crisp 220x100 pop-art anime US $100 bill sprite offscreen
   * for deterministic multi-layer dollar rain during "发财了".
   */
  _createDollarSprite(isGold = false) {
    const bw = 220;
    const bh = 100;
    const c = document.createElement('canvas');
    c.width = bw;
    c.height = bh;
    const g = c.getContext('2d');

    const ink = isGold ? '#3b2400' : '#081c15';
    const rim = isGold ? '#fff8db' : '#e9f5db';

    // Outer cream/ivory rim + bold ink border
    g.fillStyle = rim;
    roundRect(g, 2, 2, bw - 4, bh - 4, 8);
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = ink;
    g.stroke();

    // Inner banknote body gradient
    const bg = g.createLinearGradient(8, 8, bw - 8, bh - 8);
    if (isGold) {
      bg.addColorStop(0, '#fff6cc');
      bg.addColorStop(0.5, '#ffd166');
      bg.addColorStop(1, '#d99026');
    } else {
      bg.addColorStop(0, '#b7e4c7');
      bg.addColorStop(0.5, '#52b788');
      bg.addColorStop(1, '#2d6a4f');
    }
    g.fillStyle = bg;
    roundRect(g, 9, 9, bw - 18, bh - 18, 5);
    g.fill();

    // Double ornate inner engraving border
    g.strokeStyle = isGold ? '#6b4200' : '#1b4332';
    g.lineWidth = 2;
    roundRect(g, 13, 13, bw - 26, bh - 26, 4);
    g.stroke();
    g.setLineDash([4, 3]);
    g.lineWidth = 1.2;
    roundRect(g, 17, 17, bw - 34, bh - 34, 3);
    g.stroke();
    g.setLineDash([]);

    // Subtle horizontal engraving lines
    g.strokeStyle = isGold ? 'rgba(91, 56, 0, 0.22)' : 'rgba(8, 28, 21, 0.2)';
    g.lineWidth = 1;
    for (let y = 26; y <= bh - 26; y += 8) {
      g.beginPath();
      g.moveTo(22, y);
      g.lineTo(bw - 22, y);
      g.stroke();
    }

    // Left & right treasury seal circles
    const sealColor = isGold ? 'rgba(13, 99, 64, 0.55)' : 'rgba(255, 209, 102, 0.65)';
    for (const sx of [52, bw - 52]) {
      g.beginPath();
      g.arc(sx, bh / 2, 16, 0, Math.PI * 2);
      g.fillStyle = sealColor;
      g.fill();
      g.lineWidth = 1.6;
      g.strokeStyle = ink;
      g.stroke();
      g.beginPath();
      g.arc(sx, bh / 2, 11, 0, Math.PI * 2);
      g.strokeStyle = isGold ? '#081c15' : '#1b4332';
      g.lineWidth = 1;
      g.stroke();
    }

    // Central oval medallion with bold "$" emblem
    g.save();
    g.beginPath();
    g.ellipse(bw / 2, bh / 2, 26, 31, 0, 0, Math.PI * 2);
    g.fillStyle = isGold ? '#1b7a52' : '#ffd166';
    g.fill();
    g.lineWidth = 2.6;
    g.strokeStyle = ink;
    g.stroke();

    g.fillStyle = isGold ? '#fff8db' : '#081c15';
    g.font = `900 40px ${FONT_EN}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('$', bw / 2, bh / 2 + 2);
    g.restore();

    // "100" denominations in all 4 corners
    g.fillStyle = ink;
    g.font = `900 18px ${FONT_EN}`;
    g.textAlign = 'left';
    g.textBaseline = 'top';
    g.fillText('100', 22, 18);
    g.fillText('100', 22, bh - 34);
    g.textAlign = 'right';
    g.fillText('100', bw - 22, 18);
    g.fillText('100', bw - 22, bh - 34);

    // Tiny micro-header strip
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `800 9px ${FONT_EN}`;
    g.fillStyle = isGold ? '#4a2e00' : '#0d2b1f';
    g.fillText('HARD CURRENCY', bw / 2, 13);

    // Diagonal anime specular sheen band
    g.save();
    roundRect(g, 9, 9, bw - 18, bh - 18, 5);
    g.clip();
    const sheen = g.createLinearGradient(45, 0, 125, bh);
    sheen.addColorStop(0, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.45, 'rgba(255,255,255,0.34)');
    sheen.addColorStop(0.55, 'rgba(255,255,255,0.12)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sheen;
    g.fillRect(0, 0, bw, bh);
    g.restore();

    return c;
  }

  /**
   * Deterministic 2-layer falling US dollar rain synced to "我妈问我何时嫁 我说等我发财了".
   * Active window: [38.35, 43.4] — bills cascade from above the top edge with 3D flutter flips.
   */
  _drawDollarRain(ctx, t, layer = 'back') {
    if (!this.trackConfig?.features?.dollarRain) return;
    const START = 38.35;
    const RAMP_END = 39.25;
    const FADE_START = 42.15;
    const END = 43.4;

    if (t < START || t > END) return;

    let env = 1.0;
    if (t < RAMP_END) {
      env = 0.35 + ((t - START) / (RAMP_END - START)) * 0.65;
    } else if (t > FADE_START) {
      env = clamp(1.0 - (t - FADE_START) / (END - FADE_START));
    }
    if (env <= 0.005) return;

    const isFront = layer === 'front';
    const count = isFront ? 18 : 34;
    const seedBase = isFront ? 91.3 : 17.7;
    const spanY = H + 320;
    const spawnStop = 42.05;

    ctx.save();
    for (let i = 0; i < count; i++) {
      const s = i + seedBase;
      const h1 = Math.abs(Math.sin(s * 19.31) * 43758.5453) % 1;
      const h2 = Math.abs(Math.sin(s * 31.17 + 4.1) * 19283.719) % 1;
      const h3 = Math.abs(Math.sin(s * 47.73 + 9.2) * 32917.213) % 1;
      const h4 = Math.abs(Math.sin(s * 13.89 + 2.7) * 51823.431) % 1;
      const h5 = Math.abs(Math.sin(s * 61.43 + 7.5) * 27182.818) % 1;

      const delay = h2 * 1.4;
      const localT = (t - START) - delay;
      if (localT < 0) continue;

      const speed = isFront ? 520 + h1 * 360 : 340 + h1 * 280;
      const rawDist = localT * speed;
      const cycle = Math.floor(rawDist / spanY);
      if (cycle > 0 && START + delay + (cycle * spanY) / speed > spawnStop) continue;

      const y = -160 + (rawDist % spanY);
      const baseX = -40 + h4 * (W + 80);
      const swayFreq = 1.4 + h3 * 1.8;
      const swayAmp = isFront ? 58 + h5 * 52 : 34 + h5 * 38;
      const x = baseX + Math.sin(t * swayFreq + h2 * Math.PI * 2) * swayAmp;

      const baseScale = isFront ? 0.78 + h3 * 0.34 : 0.42 + h3 * 0.3;
      const flipPhase = t * (2.6 + h5 * 2.8) + h1 * Math.PI * 2;
      const flipY = 0.42 + 0.58 * Math.abs(Math.cos(flipPhase));
      const rot = (h4 - 0.5) * 0.9 + Math.sin(t * (1.8 + h1 * 1.6) + h3 * 6.28) * 0.45;

      const isGold = h5 > 0.8;
      const sprite = this._dollarSprites[isGold ? 1 : 0];
      const baseAlpha = isFront ? 0.82 + h1 * 0.14 : 0.58 + h1 * 0.24;

      ctx.save();
      ctx.globalAlpha = baseAlpha * env;
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(baseScale, baseScale * flipY);
      if (isFront) {
        ctx.shadowColor = isGold ? 'rgba(255, 209, 102, 0.35)' : 'rgba(4, 18, 12, 0.55)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
      }
      ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
      ctx.restore();
    }
    ctx.restore();
  }

  /**
   * Deterministic multi-lane Bilibili/NicoNico-style Danmaku barrage renderer.
   * Identical frames during live scrubbing, 60fps playback, and offline MP4 export.
   */
  _drawDanmakuStream(ctx, phrases, t, {
    count = 24,
    lanes = 12,
    yMin = 70,
    yMax = 1010,
    speedMin = 680,
    speedMax = 1280,
    sizeMin = 38,
    sizeMax = 78,
    alpha = 0.85,
    colors = ['#ffffff', '#ffd166', '#00f5ff', '#ff2e97'],
    boxed = false,
    seedOffset = 1,
    loopDur = 4.2,
  } = {}) {
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < count; i++) {
      const h1 = Math.abs(Math.sin((i + seedOffset * 13.7) * 19.31) * 43758.5) % 1;
      const h2 = Math.abs(Math.sin((i + seedOffset * 7.3) * 31.17) * 19283.7) % 1;
      const h3 = Math.abs(Math.sin((i + seedOffset * 3.1) * 47.73) * 32917.2) % 1;

      const text = phrases[i % phrases.length];
      const lane = i % lanes;
      const y = yMin + (lane / Math.max(1, lanes - 1)) * (yMax - yMin) + (h2 - 0.5) * 18;
      const speed = speedMin + h1 * (speedMax - speedMin);
      const fontSize = Math.round(sizeMin + h3 * (sizeMax - sizeMin));
      const color = colors[i % colors.length];

      const localPhase = ((t + h2 * loopDur) % loopDur) / loopDur;
      const x = W + 260 - localPhase * (W + 1350) * (speed / 920);

      if (x < -1100 || x > W + 320) continue;

      ctx.font = `italic 900 ${fontSize}px ${FONT_CN}`;
      ctx.globalAlpha = alpha * (0.72 + h3 * 0.28);

      if (boxed && i % 2 === 0) {
        const tw = ctx.measureText(text).width;
        ctx.fillStyle = 'rgba(8, 2, 16, 0.72)';
        ctx.fillRect(x - 16, y - fontSize * 0.58, tw + 32, fontSize * 1.16);
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.strokeRect(x - 16, y - fontSize * 0.58, tw + 32, fontSize * 1.16);
      }

      ctx.lineWidth = Math.max(6, fontSize * 0.14);
      ctx.strokeStyle = 'rgba(8, 2, 14, 0.88)';
      ctx.strokeText(text, x, y);
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
    }
    ctx.restore();
  }

  /**
   * Extracts normalized orthographic (-8..8, -4.5..4.5) pixel coordinates
   * matching the exact shape of a burst cue word so particles shatter FROM the letters.
   */
  sampleWordPixels(text, colorHex, accentHex, maxPoints = 1600) {
    const cacheKey = `${text}|${colorHex}|${accentHex}|${maxPoints}`;
    if (this._burstCache.has(cacheKey)) return this._burstCache.get(cacheKey);

    const sw = this.sampleCanvas.width;
    const sh = this.sampleCanvas.height;
    const ctx = this.sampleCtx;
    ctx.clearRect(0, 0, sw, sh);

    const fontSize = text.length <= 4 ? 190 : text.length <= 7 ? 128 : 96;
    ctx.font = `900 ${fontSize}px ${FONT_CN}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const grad = ctx.createLinearGradient(sw * 0.2, 0, sw * 0.8, 0);
    grad.addColorStop(0, colorHex);
    grad.addColorStop(0.55, '#ffffff');
    grad.addColorStop(1, accentHex);
    ctx.fillStyle = grad;
    ctx.fillText(text, sw / 2, sh / 2);

    const img = ctx.getImageData(0, 0, sw, sh).data;
    const raw = [];
    const step = 4;
    for (let y = 0; y < sh; y += step) {
      for (let x = 0; x < sw; x += step) {
        const i = (y * sw + x) * 4;
        if (img[i + 3] > 140) {
          raw.push({
            x: (x / sw - 0.5) * 16,
            y: -(y / sh - 0.5) * 9,
            r: img[i] / 255,
            g: img[i + 1] / 255,
            b: img[i + 2] / 255,
          });
        }
      }
    }

    // Uniform deterministic downsample to maxPoints
    const out = [];
    if (raw.length > 0) {
      const stride = Math.max(1, raw.length / maxPoints);
      for (let k = 0; k < maxPoints; k++) {
        const pick = raw[Math.min(raw.length - 1, Math.floor(k * stride))];
        out.push(pick);
      }
    }
    this._burstCache.set(cacheKey, out);
    return out;
  }

  render(t, sb, lyric, audio) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);

    // Back-layer deterministic $100 dollar rain ("发财了")
    this._drawDollarRain(ctx, t, 'back');

    const text = lyric.current ? lyric.current.text : '';
    const nextText = lyric.next ? lyric.next.text : '';
    const mode = sb.lyricMode;
    const lineAge = lyric.current ? Math.max(0, t - lyric.current.time) : 0;

    // Instrumental Build / Dance Break visual accents even without vocal line
    if (!text) {
      this._drawCornerStamp(ctx, sb);
      this._drawDollarRain(ctx, t, 'front');
      this.texture.needsUpdate = true;
      return;
    }

    ctx.save();
    switch (mode) {
      case 'terminal-glitch':
        this._drawTerminalGlitch(ctx, text, nextText, lineAge, t, sb, audio);
        break;
      case 'magazine-editorial':
        this._drawMagazineEditorial(ctx, text, nextText, lineAge, t, sb, audio);
        break;
      case 'stamp-stack':
        this._drawStampStack(ctx, text, nextText, lineAge, t, sb, audio);
        break;
      case 'anthem-firework':
        this._drawAnthemFirework(ctx, text, nextText, lineAge, t, sb, audio);
        break;
      case 'postchorus-chant':
        this._drawPostChorusChant(ctx, text, lineAge, t, sb, audio);
        break;
      case 'brutalist-rap':
        this._drawBrutalistRap(ctx, text, lineAge, t, sb, audio);
        break;
      case 'strobe-slam':
        this._drawStrobeSlam(ctx, text, lineAge, lyric.progress, t, sb, audio);
        break;
      case 'whisper-lullaby':
        this._drawWhisperLullaby(ctx, text, lineAge, t, sb);
        break;
      case 'countdown-impact':
        this._drawCountdownImpact(ctx, text, lineAge, lyric.progress, t, sb, audio);
        break;
      case 'dawn-outro':
        this._drawDawnOutro(ctx, text, lineAge, t, sb);
        break;
      case 'mirror-attic':
        this._drawMirrorAttic(ctx, text, nextText, lineAge, t, sb);
        break;
      case 'frozen-clock':
        this._drawFrozenClock(ctx, text, nextText, lineAge, lyric.progress, t, sb);
        break;
      case 'mirror-chorus':
        this._drawMirrorChorus(ctx, text, nextText, lineAge, lyric.progress, t, sb, audio);
        break;
      case 'puzzle-bridge':
        this._drawPuzzleBridge(ctx, text, lineAge, lyric.progress, t, sb);
        break;
      case 'evaporate-outro':
        this._drawEvaporateOutro(ctx, text, lineAge, lyric.progress, t, sb);
        break;
      case 'wet-ink-script':
        this._drawWetInkScript(ctx, text, lineAge, lyric.progress, t, sb);
        break;
      case 'editorial-notebook':
        this._drawEditorialNotebook(ctx, text, nextText, lineAge, lyric.progress, t, sb);
        break;
      case 'funk-call-stack':
        this._drawFunkCallStack(ctx, text, lineAge, lyric.progress, t, sb, audio);
        break;
      case 'sunbleached-margin':
        this._drawSunbleachedMargin(ctx, text, lineAge, lyric.progress, t, sb);
        break;
      case 'polaroid-stack-bridge':
        this._drawPolaroidStackBridge(ctx, text, lineAge, lyric.progress, t, sb);
        break;
      case 'corridor-slit-serif':
        this._drawCorridorSlitSerif(ctx, text, lineAge, lyric.progress, t);
        break;
      case 'tremor-pulse-line':
        this._drawTremorPulseLine(ctx, text, lineAge, lyric.progress, t, sb);
        break;
      case 'kintsugi-fracture-gold':
        this._drawKintsugiFractureGold(ctx, text, lineAge, lyric.progress, t, sb);
        break;
      case 'clinical-moss-serif':
        this._drawClinicalMossSerif(ctx, text, lineAge, lyric.progress);
        break;
      case 'cosmic-ash-whisper':
        this._drawCosmicAshWhisper(ctx, text, lineAge, lyric.progress, t, sb);
        break;
      case 'overfit-integrated':
        break;
      case 'overfit-terminal':
        this._drawOverfitTerminal(ctx, text, lineAge, lyric.progress, t);
        break;
      case 'overfit-branch':
        this._drawOverfitBranch(ctx, text, lineAge, lyric.progress, t);
        break;
      case 'overfit-lock':
        this._drawOverfitLock(ctx, text, lineAge, lyric.progress, t, sb, audio);
        break;
      case 'overfit-singularity':
        this._drawOverfitSingularity(ctx, text, lineAge, lyric.progress, t, sb);
        break;
      case 'overfit-halting':
        this._drawOverfitHalting(ctx, text, lineAge, lyric.progress, t);
        break;
      case 'overfit-bias':
        this._drawOverfitBias(ctx, text, lineAge, lyric.progress, t);
        break;
      case 'overfit-fixedpoint':
        this._drawOverfitFixedPoint(ctx, text, lineAge, lyric.progress, t);
        break;
      case 'busuanzi-integrated':
      case 'gothic-integrated':
        break;
      case 'busuanzi-ink-verse':
        this._drawBusuanziInk(ctx, text, lineAge, lyric.progress, 'verse');
        break;
      case 'busuanzi-ink-chorus':
        this._drawBusuanziInk(ctx, text, lineAge, lyric.progress, 'chorus');
        break;
      case 'busuanzi-ink-outro':
        this._drawBusuanziInk(ctx, text, lineAge, lyric.progress, 'outro');
        break;
      default:
        this._drawAnthemFirework(ctx, text, nextText, lineAge, t, sb, audio);
    }
    ctx.restore();

    const fade = lyric.fade ?? 1;
    if (fade < 0.999) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = `rgba(0, 0, 0, ${fade})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // Front-layer deterministic $100 dollar rain for parallax depth over lyrics
    this._drawDollarRain(ctx, t, 'front');

    this.texture.needsUpdate = true;
  }

  _drawCornerStamp(ctx, sb) {
    if (sb.slide.id === 'dancebreak') {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 132px ${FONT_EN}`;
      ctx.strokeStyle = sb.palette.primary;
      ctx.lineWidth = 3.5;
      ctx.globalAlpha = 0.24;
      ctx.strokeText('DANCE BREAK // 122 BPM', W / 2, H / 2);
      ctx.restore();
      return;
    }
    if (sb.slide.id === 'oldscar_interlude') {
      const local = sb.localTime || 0;
      if (local < 1.0 || local > 12.2) return;
      const fi = clamp((local - 1.0) / 1.4);
      const fo = clamp((12.2 - local) / 1.6);
      const env = Math.sin(Math.min(fi, fo) * Math.PI * 0.5);
      if (env <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = env * 0.42;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `600 22px ${FONT_EN}`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = '12px';
      ctx.fillStyle = '#FDE68A';
      ctx.fillText('OLD SCAR', W / 2 + 6, H * 0.78);
      ctx.restore();
      return;
    }
    if (sb.slide.id === 'answer_intro') {
      const local = sb.localTime || 0;
      if (local < 1.4 || local > 8.1) return;
      const fi = clamp((local - 1.4) / 0.9);
      const fo = clamp((8.1 - local) / 0.7);
      const env = Math.sin(Math.min(fi, fo) * Math.PI * 0.5);
      if (env <= 0.01) return;

      const cx = W / 2;
      const cy = H * 0.69;
      ctx.save();
      ctx.globalAlpha = env;
      this._drawBaselinePillow(ctx, cx, cy + 8, 440, 118, 0.36);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 22px ${FONT_EN}`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = '7px';
      ctx.fillStyle = '#0F2942';
      ctx.fillText('TRACK 08 // THE ANSWER · 110 BPM FUNK POP', cx + 2, cy - 66);
      ctx.fillStyle = '#FFFDF7';
      ctx.fillText('TRACK 08 // THE ANSWER · 110 BPM FUNK POP', cx, cy - 68);

      ctx.font = `900 108px ${FONT_SERIF}`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = '24px';
      ctx.fillStyle = '#0F2942';
      ctx.fillText('答案', cx + 16, cy + 12);
      const tg = ctx.createLinearGradient(cx - 140, cy - 48, cx + 140, cy + 48);
      tg.addColorStop(0, '#FFFDF7');
      tg.addColorStop(0.55, '#FDE68A');
      tg.addColorStop(1, '#38BDF8');
      ctx.fillStyle = tg;
      ctx.fillText('答案', cx + 12, cy + 8);

      // Animated brass-gold fountain-pen rule drawing left-to-right
      const drawProg = easeOutCubic(clamp((local - 1.8) / 2.6));
      const rw = 360 * drawProg;
      const ruleGrad = ctx.createLinearGradient(cx - rw, 0, cx + rw, 0);
      ruleGrad.addColorStop(0, 'rgba(245, 158, 11, 0.15)');
      ruleGrad.addColorStop(0.5, '#F59E0B');
      ruleGrad.addColorStop(1, '#1D4ED8');
      ctx.strokeStyle = ruleGrad;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx - rw, cy + 68);
      ctx.lineTo(cx + rw, cy + 68);
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (sb.slide.id === 'erised_interlude' || sb.slide.id === 'erised_intro') {
      const local = sb.localTime || 0;
      let env = 0;
      if (sb.slide.id === 'erised_intro' && local >= 4.0 && local <= 22.0) {
        const fi = clamp((local - 4.0) / 3.0);
        const fo = clamp((22.0 - local) / 3.0);
        env = Math.sin(Math.min(fi, fo) * Math.PI * 0.5);
      } else if (sb.slide.id === 'erised_interlude' && local >= 4.0 && local <= 28.0) {
        const fi = clamp((local - 4.0) / 3.0);
        const fo = clamp((28.0 - local) / 3.0);
        env = Math.sin(Math.min(fi, fo) * Math.PI * 0.5);
      }
      if (env <= 0.005) return;

      const alpha = env * 0.2;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.globalAlpha = alpha;
      ctx.font = `400 88px ${FONT_SERIF}`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = '24px';
      ctx.fillStyle = '#d8e6ff';
      ctx.shadowColor = 'rgba(180, 210, 255, 0.42)';
      ctx.shadowBlur = 22;
      ctx.fillText('ERISED', W / 2, H * 0.47);

      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = '#f4c97a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 210, H * 0.525);
      ctx.lineTo(W / 2 + 210, H * 0.525);
      ctx.stroke();

      ctx.globalAlpha = alpha * 0.55;
      ctx.translate(W / 2, H * 0.58);
      ctx.scale(1, -0.78);
      ctx.fillStyle = '#a5b4fc';
      ctx.fillText('DESIRE', 0, 0);
      ctx.restore();
    }
  }

  _drawBaselinePillow(ctx, cx, cy, rx = 460, ry = 95, alpha = 0.28) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 12, 0, 0, rx);
    g.addColorStop(0, `rgba(5, 10, 26, ${alpha})`);
    g.addColorStop(0.62, `rgba(5, 10, 26, ${alpha * 0.42})`);
    g.addColorStop(1, 'rgba(5, 10, 26, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * ERISED Archetype 1 (Act-Contextual!):
   * - Act 02 (`erised_verse1a`): crisp serif over dry attic + soft echo.
   * - Act 03 (`erised_verse1b`): whisper-faint horizontally mirrored palindrome echo (zero water!).
   * - Act 07 (`erised_verse2`): solitary left-balanced cinema serif at H*0.78, zero ghosts/water!
   */
  _drawMirrorAttic(ctx, text, _nextText, age, t, sb) {
    const id = sb.slide.id;
    const isVerse2 = id === 'erised_verse2';
    const isInscriptions = id === 'erised_verse1b';
    const hasWater = (sb.waterRipple ?? 0) > 0.05;

    const floatX = isVerse2 ? 0 : Math.sin(t * 0.3) * 10;
    const floatY = isVerse2 ? Math.sin(t * 0.35) * 2 : Math.cos(t * 0.25) * 4;
    const cx = (isVerse2 ? W * 0.45 : W / 2) + floatX;
    const cy = (isVerse2 ? H * 0.78 : H * 0.65) + floatY;
    const alpha = easeOutCubic(age / 0.8);
    const focusPull = Math.max(0, 1 - age / 0.78);
    const entryBlur = focusPull * (isVerse2 ? 2.4 : 4.2);

    ctx.save();
    // Localized soft elliptical baseline shadow pillow (NO muddy full-screen smudge!)
    this._drawBaselinePillow(ctx, cx, cy - 20, 480, 96, isVerse2 ? 0.32 : 0.28);

    const fontSize = isVerse2 ? 60 : text.length > 12 ? 62 : 70;
    ctx.font = `600 ${fontSize}px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = isVerse2 ? 'middle' : 'bottom';
    if ('letterSpacing' in ctx) ctx.letterSpacing = isVerse2 ? '5px' : '4px';

    const driftY = (1 - alpha) * 10;
    const lineY = cy + 12;

    if (isInscriptions) {
      // Act 03: whisper-faint horizontally mirrored palindrome echo behind line
      ctx.save();
      ctx.globalAlpha = alpha * 0.14;
      ctx.translate(cx, lineY - 12 + driftY);
      ctx.scale(-1, 1);
      ctx.fillStyle = '#f4c97a';
      ctx.fillText(text, 0, 0);
      ctx.restore();
    } else if (!isVerse2) {
      // Soft faint echo for Act 02 attic unease
      ctx.save();
      ctx.globalAlpha = alpha * 0.18;
      ctx.filter = `blur(${(2.0 + entryBlur * 0.5).toFixed(1)}px)`;
      ctx.fillStyle = '#a5b4fc';
      ctx.fillText(text, cx - Math.sin(t * 0.4) * 14, lineY - 14 + driftY);
      ctx.restore();
    }

    // Main luminous pearl-silver line
    ctx.save();
    ctx.globalAlpha = alpha;
    if (entryBlur > 0.25) ctx.filter = `blur(${entryBlur.toFixed(1)}px)`;
    ctx.shadowColor = isVerse2 ? 'rgba(226, 232, 240, 0.45)' : sb.palette.primary;
    ctx.shadowBlur = isVerse2 ? 18 : 22;
    ctx.fillStyle = '#f4f7ff';
    ctx.fillText(text, cx, (isVerse2 ? cy : lineY - 12) + driftY);
    ctx.restore();

    // Horizon hairline & inverted water reflection ONLY on real water scenes!
    if (hasWater) {
      const halfW = Math.min(520, Math.max(220, ctx.measureText(text).width * 0.56)) * alpha;
      ctx.save();
      const hg = ctx.createLinearGradient(cx - halfW, lineY, cx + halfW, lineY);
      hg.addColorStop(0, 'rgba(216, 230, 255, 0)');
      hg.addColorStop(0.5, 'rgba(244, 201, 122, 0.55)');
      hg.addColorStop(1, 'rgba(216, 230, 255, 0)');
      ctx.strokeStyle = hg;
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = alpha * 0.78;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, lineY);
      ctx.lineTo(cx + halfW, lineY);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = alpha * 0.26;
      ctx.filter = `blur(${(1.2 + entryBlur * 0.4).toFixed(1)}px)`;
      const waveX = Math.sin(t * 1.1) * 7;
      ctx.translate(cx + waveX, lineY + 12 - driftY * 0.5);
      ctx.scale(1, -0.7);
      const rg = ctx.createLinearGradient(0, -fontSize, 0, 8);
      rg.addColorStop(0, 'rgba(180, 205, 255, 0)');
      rg.addColorStop(0.55, 'rgba(180, 205, 255, 0.5)');
      rg.addColorStop(1, 'rgba(244, 201, 122, 0.85)');
      ctx.fillStyle = rg;
      ctx.fillText(text, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  /**
   * ERISED Archetype 2 (Act 04): Delicate hairline r=185px clock dial shifted
   * left-of-center (W*0.43, H*0.54) to counterbalance the painted pocket watch on right.
   */
  _drawFrozenClock(ctx, text, _nextText, age, progress, t, sb) {
    const cx = W * 0.43 + Math.sin(t * 0.22) * 6;
    const cy = H * 0.54 + Math.cos(t * 0.19) * 4;
    const alpha = easeOutCubic(age / 0.72);
    const entryBlur = Math.max(0, 1 - age / 0.75) * 4.2;

    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.strokeStyle = sb.palette.secondary;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, 185, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = sb.palette.primary;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(cx, cy, 166, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const r0 = i % 3 === 0 ? 152 : 158;
      const r1 = 183;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }

    // Nervous trembling stuck clock hands
    const tremor = Math.sin(t * 3.8) * 0.032 + Math.sin(t * 9.3) * 0.011;
    const stoppedDamp = text.includes('所有的时间') ? 0.35 : 1.0;
    const minuteAngle = -Math.PI / 2 - 0.14 + tremor * stoppedDamp;
    const hourAngle = -Math.PI / 6 + tremor * 0.35 * stoppedDamp;
    ctx.strokeStyle = '#f4c97a';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(minuteAngle) * 142, cy + Math.sin(minuteAngle) * 142);
    ctx.stroke();
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(hourAngle) * 90, cy + Math.sin(hourAngle) * 90);
    ctx.stroke();

    // Subtle localized baseline shadow pillow
    ctx.globalAlpha = 1;
    this._drawBaselinePillow(ctx, cx, cy, 440, 88, 0.32);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = text.length > 10 ? 64 : 74;
    ctx.font = `600 ${fontSize}px ${FONT_SERIF}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '4.5px';

    ctx.save();
    ctx.globalAlpha = alpha * 0.2;
    ctx.filter = `blur(${(2.4 + entryBlur * 0.5).toFixed(1)}px)`;
    ctx.fillStyle = '#c084fc';
    ctx.fillText(text, cx + Math.sin(t * 0.65) * 12, cy - 3);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = alpha;
    if (entryBlur > 0.25) ctx.filter = `blur(${entryBlur.toFixed(1)}px)`;
    ctx.shadowColor = 'rgba(216, 230, 255, 0.68)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#fff9ee';
    ctx.fillText(text, cx, cy);
    ctx.restore();
    ctx.restore();
  }

  /**
   * ERISED Archetype 3 (Acts 05 & 09): Restrained cathedral chorus lyrics at H*0.64
   * so crescent moon & volumetric God Rays above breathe completely unobstructed.
   */
  _drawMirrorChorus(ctx, text, _nextText, age, progress, t, sb) {
    const floatX = Math.sin(t * 0.3) * 12;
    const floatY = Math.cos(t * 0.24) * 6;
    const cx = W / 2 + floatX;
    const cy = H * 0.64 + floatY;
    const alpha = easeOutCubic(age / 0.78);
    const entryBlur = Math.max(0, 1 - age / 0.8) * 4.8;
    const isOverwrite = text.includes('正在覆盖');

    ctx.save();
    // Subtle baseline elliptical shadow pillow (NO muddy full-screen dark circle!)
    this._drawBaselinePillow(ctx, cx, cy, 520, 102, 0.32);

    const fontSize = text.length > 15 ? 66 : text.length > 11 ? 74 : 84;
    ctx.font = `700 ${fontSize}px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '4.5px';

    if (isOverwrite) {
      const merge = easeOutCubic(clamp(progress * 1.12));
      const offsetX = (1 - merge) * 165;

      ctx.save();
      ctx.globalAlpha = alpha * (0.4 + merge * 0.3);
      ctx.filter = `blur(${(2.2 * (1 - merge) + 0.5).toFixed(1)}px)`;
      ctx.translate(cx - offsetX, cy);
      ctx.fillStyle = '#d95f76';
      ctx.shadowColor = '#d95f76';
      ctx.shadowBlur = 28;
      ctx.fillText(text, 0, 0);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = alpha * 0.48;
      ctx.filter = `blur(${(2.0 * (1 - merge) + 0.4).toFixed(1)}px)`;
      ctx.translate(cx + offsetX, cy);
      ctx.fillStyle = '#f4c97a';
      ctx.shadowColor = '#f4c97a';
      ctx.shadowBlur = 22;
      ctx.fillText(text, 0, 0);
      ctx.restore();
    } else {
      const gx = Math.sin(t * 0.55) * 14;
      const gy = Math.cos(t * 0.42) * 5;
      ctx.save();
      ctx.globalAlpha = alpha * 0.2;
      ctx.filter = `blur(${(2.4 + entryBlur * 0.5).toFixed(1)}px)`;
      ctx.fillStyle = '#d9788e';
      ctx.fillText(text, cx - gx, cy - gy);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = alpha * 0.2;
      ctx.filter = `blur(${(2.0 + entryBlur * 0.5).toFixed(1)}px)`;
      ctx.fillStyle = '#8ab4f8';
      ctx.fillText(text, cx + gx, cy + gy);
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    if (entryBlur > 0.25) ctx.filter = `blur(${entryBlur.toFixed(1)}px)`;
    const grad = ctx.createLinearGradient(cx - 500, cy - 32, cx + 500, cy + 32);
    grad.addColorStop(0, '#eef4ff');
    grad.addColorStop(0.5, '#ffffff');
    grad.addColorStop(1, '#f4d9a3');
    ctx.lineWidth = 9;
    ctx.strokeStyle = 'rgba(5, 8, 22, 0.8)';
    ctx.shadowColor = sb.palette.primary;
    ctx.shadowBlur = 28;
    ctx.strokeText(text, cx, cy);
    ctx.fillStyle = grad;
    ctx.fillText(text, cx, cy);
    ctx.restore();

    const lineW = 330 + Math.sin(t * 0.85) * 36;
    ctx.save();
    ctx.globalAlpha = alpha * 0.5;
    const hg = ctx.createLinearGradient(cx - lineW, cy + 62, cx + lineW, cy + 62);
    hg.addColorStop(0, 'rgba(244, 201, 122, 0)');
    hg.addColorStop(0.5, 'rgba(244, 201, 122, 0.85)');
    hg.addColorStop(1, 'rgba(244, 201, 122, 0)');
    ctx.strokeStyle = hg;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - lineW, cy + 62);
    ctx.lineTo(cx + lineW, cy + 62);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  /**
   * ERISED Archetype 4: Bridge realization — "反写的拼图" un-mirrors horizontally
   * into crystal-pure clarity on "从来就是我自己".
   */
  _drawPuzzleBridge(ctx, text, age, progress, t, sb) {
    const cx = W / 2 + (text.includes('我自己') ? 0 : Math.sin(t * 0.25) * 6);
    const cy = H * 0.54 + (text.includes('我自己') ? 0 : Math.cos(t * 0.22) * 4);
    const alpha = easeOutCubic(age / 0.6);
    const isMirrorFlip = text.includes('反写');
    const isSelf = text.includes('我自己');
    const entryBlur = isSelf ? 0 : Math.max(0, 1 - age / 0.65) * 4.0;

    ctx.save();
    this._drawBaselinePillow(ctx, cx, cy, 460, 100, isSelf ? 0.3 : 0.26);

    ctx.translate(cx, cy);
    if (isMirrorFlip) {
      const flip = easeOutCubic(clamp(progress * 1.45));
      const scaleX = -1 + flip * 2;
      ctx.scale(Math.abs(scaleX) < 0.08 ? 0.08 * (scaleX < 0 ? -1 : 1) : scaleX, 1);
    }

    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = isSelf ? 98 : 80;
    ctx.font = `700 ${fontSize}px ${FONT_SERIF}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = isSelf ? '10px' : '5px';

    if (entryBlur > 0.25) ctx.filter = `blur(${entryBlur.toFixed(1)}px)`;
    ctx.shadowColor = isSelf ? '#f4c97a' : sb.palette.primary;
    ctx.shadowBlur = isSelf ? 38 : 22;
    ctx.lineWidth = 9;
    ctx.strokeStyle = 'rgba(4, 8, 20, 0.82)';
    ctx.strokeText(text, 0, 0);
    ctx.fillStyle = isSelf ? '#fff5dc' : '#f2f6ff';
    ctx.fillText(text, 0, 0);
    ctx.filter = 'none';

    if (isSelf) {
      ctx.strokeStyle = '#f4c97a';
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = alpha * (1 - progress) * 0.55;
      ctx.beginPath();
      ctx.arc(0, 0, 120 + progress * 260, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * ERISED Archetype 5: Outro "Fading Into Ether" — each repetition rises higher,
   * widens letter-spacing, and dissolves progressively into soft canvas blur.
   */
  _drawEvaporateOutro(ctx, text, age, progress, t) {
    const cx = W / 2 + Math.sin(t * 0.26) * 14;
    const rep = t < 236 ? 0 : t < 245 ? 1 : t < 254 ? 2 : 3;
    const baseFade = [0.92, 0.78, 0.6, 0.44][rep];
    const baseBlur = [0.6, 1.9, 3.8, 7.0][rep];
    const blurPx = baseBlur + progress * (rep === 3 ? 4.5 : 1.6);
    const cy = H * 0.54 - rep * 14 - progress * 64 + Math.sin(t * 0.45) * 6;
    const alpha = easeOutCubic(age / 0.85) * baseFade * (1 - progress * (rep === 3 ? 0.52 : 0.28));

    ctx.save();
    ctx.globalAlpha = Math.max(0.04, 0.2 - rep * 0.045);
    ctx.filter = `blur(${(0.8 + rep * 0.8).toFixed(1)}px)`;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(W / 2, H * 0.54, 240 + rep * 42 + progress * 24, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalAlpha = Math.max(0.0, alpha);
    ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = text.length <= 5 ? 88 : 74;
    ctx.font = `500 ${fontSize}px ${FONT_SERIF}`;
    const spacing = 5 + rep * 4 + progress * 12;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing.toFixed(1)}px`;
    ctx.shadowColor = '#cbd5f5';
    ctx.shadowBlur = 30 + rep * 12;
    ctx.fillStyle = '#eef4ff';
    ctx.fillText(text, cx, cy);
    ctx.restore();
  }

  _drawTerminalGlitch(ctx, text, nextText, age, t, sb, audio) {
    const cx = W / 2;
    const cy = H * 0.56;
    const cardW = 1340;
    const cardH = 340;
    const pop = easeOutCubic(age / 0.28);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(0.92 + pop * 0.08, 0.92 + pop * 0.08);

    // Translucent dark terminal window
    ctx.fillStyle = 'rgba(4, 12, 30, 0.72)';
    ctx.strokeStyle = sb.palette.primary;
    ctx.lineWidth = 5;
    roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 20);
    ctx.fill();
    ctx.stroke();

    // Top bar
    ctx.fillStyle = sb.palette.primary;
    ctx.fillRect(-cardW / 2, -cardH / 2, cardW, 54);
    ctx.fillStyle = '#040a18';
    ctx.font = `800 24px ${FONT_EN}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('[SYS // EMOTION_RECYCLER.EXE]   —   SECTOR 01', -cardW / 2 + 28, -cardH / 2 + 27);
    ctx.textAlign = 'right';
    ctx.fillText('● ● ✕', cardW / 2 - 28, -cardH / 2 + 27);

    // Typewriter reveal
    const shownCount = Math.max(1, Math.floor((age / 0.48) * text.length));
    const display = text.slice(0, Math.min(text.length, shownCount));
    const cursor = Math.floor(t * 6) % 2 === 0 ? '▌' : '';

    ctx.textAlign = 'center';
    ctx.font = `900 112px ${FONT_CN}`;

    // Chromatic double shadow
    ctx.fillStyle = 'rgba(255, 45, 149, 0.85)';
    ctx.fillText(display + cursor, 6, 28);
    ctx.fillStyle = 'rgba(0, 240, 255, 0.85)';
    ctx.fillText(display + cursor, -6, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(display + cursor, 0, 26);

    // Tiny status line
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = `600 24px ${FONT_EN}`;
    ctx.fillText(`RECOVERING MEMORY...  ${Math.min(100, Math.round(age * 42))}%  |  NEXT: ${nextText}`, 0, cardH / 2 - 40);

    // Beat flash rim
    if (audio.kickPulse > 0.5) {
      ctx.strokeStyle = sb.palette.accent;
      ctx.lineWidth = 3;
      roundRect(ctx, -cardW / 2 - 12, -cardH / 2 - 12, cardW + 24, cardH + 24, 24);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawMagazineEditorial(ctx, text, nextText, age, t, sb, audio) {
    const pop = easeOutBack(age / 0.28);
    const parts = text.split(/\s+/).filter(Boolean);
    const setup = parts.length > 1 ? parts[0] : text;
    const punch = parts.length > 1 ? parts.slice(1).join(' ') : '';

    // Giant subtle hollow background issue number
    ctx.save();
    ctx.font = `900 420px ${FONT_EN}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.strokeStyle = sb.palette.primary;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.14;
    ctx.strokeText('NO.03', W - 70, H - 40);
    ctx.restore();

    // Special hero gag: "老板六十秒语音 我回了个哦" -> colossal slamming "哦"
    if (text.includes('哦')) {
      ctx.save();
      ctx.fillStyle = 'rgba(16, 185, 129, 0.88)';
      roundRect(ctx, 130, 210, 920, 118, 59);
      ctx.fill();
      ctx.fillStyle = '#072219';
      ctx.font = `900 50px ${FONT_CN}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('((( 60″  老板六十秒语音', 180, 269);

      // Giant slamming "哦"
      const slam = age > 1.1 ? easeOutBack((age - 1.1) / 0.18) : 0;
      if (slam > 0) {
        ctx.translate(W * 0.72, H * 0.56);
        const s = 0.6 + slam * 0.4 + audio.kickPulse * 0.08;
        ctx.scale(s, s);
        ctx.rotate(-0.06);
        ctx.shadowColor = sb.palette.accent;
        ctx.shadowBlur = 45;
        ctx.lineWidth = 18;
        ctx.strokeStyle = '#050816';
        ctx.font = `900 420px ${FONT_CN}`;
        ctx.textAlign = 'center';
        ctx.strokeText('哦', 0, 0);
        const grad = ctx.createLinearGradient(-150, -180, 150, 180);
        grad.addColorStop(0, '#67f5c5');
        grad.addColorStop(1, '#ffd166');
        ctx.fillStyle = grad;
        ctx.fillText('哦', 0, 0);
      }
      ctx.restore();
      return;
    }

    // Editorial asymmetric composition
    ctx.save();
    ctx.translate(150, 620);

    const isRichLine = text.includes('发财了');

    // Soft dark radial scrim behind "发财了" editorial block so lyrics stay razor-sharp
    if (isRichLine) {
      ctx.save();
      const scrim = ctx.createRadialGradient(380, -30, 80, 380, -30, 660);
      scrim.addColorStop(0, 'rgba(6, 10, 22, 0.56)');
      scrim.addColorStop(0.65, 'rgba(6, 10, 22, 0.24)');
      scrim.addColorStop(1, 'rgba(6, 10, 22, 0)');
      ctx.fillStyle = scrim;
      ctx.fillRect(-150, -620, W, H);
      ctx.restore();
    }

    // Accent bar & category micro-tag
    ctx.fillStyle = isRichLine ? '#57cc99' : sb.palette.accent;
    ctx.fillRect(0, -195, 110, 10);
    ctx.fillStyle = isRichLine ? '#fff3bf' : 'rgba(255,255,255,0.82)';
    ctx.font = `700 28px ${FONT_EN}`;
    ctx.textAlign = 'left';
    ctx.fillText(isRichLine ? 'EDITORIAL // CASH RAIN · $100' : `EDITORIAL // ${sb.slide.title}`, 136, -182);

    // Thin crisp setup line
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 24;
    ctx.font = `700 84px ${FONT_CN}`;
    ctx.fillText(setup, 0, -90);

    // Giant focal punch phrase with pop & gradient
    if (punch) {
      ctx.save();
      ctx.translate(0, 48);
      ctx.scale(0.9 + pop * 0.1, 0.9 + pop * 0.1);
      const grad = ctx.createLinearGradient(0, 0, 920, 0);
      if (isRichLine) {
        grad.addColorStop(0, '#fff9db');
        grad.addColorStop(0.5, '#ffd166');
        grad.addColorStop(1, '#57cc99');
      } else {
        grad.addColorStop(0, '#fff9db');
        grad.addColorStop(0.5, sb.palette.primary);
        grad.addColorStop(1, sb.palette.accent);
      }
      ctx.lineWidth = 14;
      ctx.strokeStyle = 'rgba(6, 6, 20, 0.85)';
      ctx.font = `900 132px ${FONT_CN}`;
      ctx.strokeText(punch, 0, 0);
      ctx.fillStyle = grad;
      ctx.fillText(punch, 0, 0);

      // Animated brush underline
      const lineW = clamp(age / 0.38) * Math.min(1150, ctx.measureText(punch).width);
      ctx.fillStyle = sb.palette.accent;
      ctx.fillRect(0, 64, lineW, 12);
      ctx.restore();
    }

    if (nextText) {
      ctx.shadowBlur = 12;
      ctx.fillStyle = 'rgba(255,255,255,0.52)';
      ctx.font = `500 34px ${FONT_CN}`;
      ctx.fillText(`NEXT  →  ${nextText}`, 4, 210);
    }
    ctx.restore();
  }

  _drawStampStack(ctx, text, _nextText, age, t, sb, audio) {
    const cx = W / 2;
    const cy = H * 0.5;
    const pop = easeOutBack(age / 0.2);

    // 3 rising translucent echo ghosts stacked vertically
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 3; i >= 1; i--) {
      ctx.globalAlpha = 0.08 + (3 - i) * 0.05;
      ctx.strokeStyle = i % 2 === 0 ? sb.palette.primary : sb.palette.secondary;
      ctx.lineWidth = 4;
      ctx.font = `900 140px ${FONT_CN}`;
      ctx.strokeText(text, cx, cy - i * 84 + Math.sin(t * 2 + i) * 8);
    }
    ctx.restore();

    // Main angled pop-art sticker/headline
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.045 + Math.sin(t * 1.4) * 0.015);
    const s = 0.85 + pop * 0.15 + audio.kickPulse * 0.06;
    ctx.scale(s, s);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = text.length > 10 ? 112 : 148;
    ctx.font = `900 ${fontSize}px ${FONT_CN}`;
    ctx.lineWidth = 18;
    ctx.strokeStyle = '#0c041c';
    ctx.shadowColor = sb.palette.primary;
    ctx.shadowBlur = 32;
    ctx.strokeText(text, 0, 0);
    const grad = ctx.createLinearGradient(-460, -80, 460, 80);
    grad.addColorStop(0, '#fff7cc');
    grad.addColorStop(0.5, sb.palette.primary);
    grad.addColorStop(1, sb.palette.accent);
    ctx.fillStyle = grad;
    ctx.fillText(text, 0, 0);

    // Rubber stamp badge ("EXPIRED" / "NOW")
    const stampLabel = text.includes('过期') || text.includes('保质期')
      ? 'EXPIRED'
      : text.includes('外卖')
        ? 'ORDER NOW'
        : text.includes('排班')
          ? 'NO SHIFT'
          : 'CHARGE IT';
    if (age > 0.18) {
      ctx.save();
      ctx.translate(420, -110);
      ctx.rotate(0.24);
      const stPop = easeOutBack((age - 0.18) / 0.16);
      ctx.scale(1.3 - stPop * 0.3, 1.3 - stPop * 0.3);
      ctx.strokeStyle = '#ff2d95';
      ctx.lineWidth = 8;
      ctx.fillStyle = 'rgba(255, 45, 149, 0.22)';
      roundRect(ctx, -145, -42, 290, 84, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff5f8';
      ctx.font = `900 42px ${FONT_EN}`;
      ctx.fillText(stampLabel, 0, 2);
      ctx.restore();
    }
    ctx.restore();
  }

  _drawAnthemFirework(ctx, text, nextText, age, t, sb, audio) {
    const cx = W / 2;
    const cy = H * 0.52;
    const pop = easeOutBack(age / 0.22);

    // Giant hollow outlined English sub-banner drifting behind main lyric
    ctx.save();
    const banner = sb.slide.id === 'drop'
      ? 'ITALO-DISCO IGNITION // 122 BPM'
      : sb.slide.id === 'finalchorus'
        ? 'SUPERNOVA // SPEND IT ALL TONIGHT'
        : 'BURN THE CALENDAR // TONIGHT';
    const drift = -((t * 140) % 900);
    ctx.font = `900 170px ${FONT_EN}`;
    ctx.strokeStyle = sb.palette.secondary;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.22;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'transparent';
    ctx.strokeText(`${banner}   //   ${banner}`, drift, cy - 165);
    ctx.strokeText(`${banner}   //   ${banner}`, drift - 180, cy + 165);
    ctx.restore();

    // Main explosive anthem typography with animated metallic light-sweep!
    ctx.save();
    ctx.translate(cx, cy);
    const scale = (0.86 + pop * 0.14) * (1.0 + audio.kickPulse * 0.065);
    ctx.scale(scale, scale);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = text.length > 14 ? 98 : text.length > 10 ? 118 : 148;
    ctx.font = `900 ${fontSize}px ${FONT_CN}`;

    // Heavy crisp anime pop-art offset drop block + dark outline
    ctx.fillStyle = sb.palette.accent;
    ctx.globalAlpha = 0.85;
    ctx.fillText(text, 10, 12);
    ctx.globalAlpha = 1.0;

    ctx.lineWidth = 20;
    ctx.strokeStyle = 'rgba(10, 4, 24, 0.92)';
    ctx.shadowColor = sb.palette.secondary;
    ctx.shadowBlur = 38;
    ctx.strokeText(text, 0, 0);

    // Metallic light-sweep gradient moving across characters
    const sweepPos = -900 + ((t * 520) % 1800);
    const grad = ctx.createLinearGradient(sweepPos - 260, -80, sweepPos + 260, 80);
    grad.addColorStop(0, sb.palette.primary);
    grad.addColorStop(0.45, '#ffffff');
    grad.addColorStop(0.55, '#fffdf0');
    grad.addColorStop(1, sb.palette.secondary);
    ctx.fillStyle = grad;
    ctx.fillText(text, 0, 0);
    ctx.restore();

    if (nextText) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = `700 36px ${FONT_CN}`;
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 14;
      ctx.fillText(nextText, cx, cy + 165);
      ctx.restore();
    }
  }

  _drawPostChorusChant(ctx, text, age, t, sb, audio) {
    const cx = W / 2;
    const cy = H * 0.5;
    const pop = easeOutBack(age / 0.16);
    const tilt = Math.floor(t * 2) % 2 === 0 ? -0.05 : 0.05;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.scale(0.8 + pop * 0.2 + audio.kickPulse * 0.1, 0.8 + pop * 0.2 + audio.kickPulse * 0.1);

    // Pop-art framing box
    ctx.fillStyle = 'rgba(255, 46, 151, 0.9)';
    ctx.fillRect(-680, -135, 1360, 270);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 10;
    ctx.strokeRect(-680, -135, 1360, 270);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = text.length > 7 ? 128 : 168;
    ctx.font = `900 ${fontSize}px ${FONT_CN}`;
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#090314';
    ctx.strokeText(text, 0, 8);
    ctx.fillStyle = '#fff9d6';
    ctx.fillText(text, 0, 8);
    ctx.restore();
  }

  _drawBrutalistRap(ctx, text, age, t, sb, audio) {
    // Background attitude Danmaku barrage giving dense Rap kinetic velocity
    this._drawDanmakuStream(ctx, this._rapDanmaku, t, {
      count: 14,
      lanes: 10,
      yMin: 90,
      yMax: 990,
      speedMin: 620,
      speedMax: 1050,
      sizeMin: 36,
      sizeMax: 60,
      alpha: 0.44,
      colors: ['#ffffff', '#ffb703', '#ff2a4b'],
      boxed: false,
      seedOffset: 3,
      loopDur: 4.5,
    });

    const cx = W / 2;
    const cy = H * 0.54;
    const pop = easeOutBack(age / 0.15);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.04);
    const s = 0.88 + pop * 0.12 + audio.kickPulse * 0.06;
    ctx.scale(s, s);

    // Stark Ado-style crimson diagonal slash block
    ctx.fillStyle = 'rgba(255, 22, 60, 0.94)';
    ctx.fillRect(-840, -128, 1680, 256);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-840, -128, 1680, 14);
    ctx.fillRect(-840, 114, 1680, 14);

    // Diagonal hazard ticks on corners
    ctx.fillStyle = '#0a0106';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(-820 + i * 32, -104, 16, 20);
      ctx.fillRect(630 + i * 32, 84, 16, 20);
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = text.length > 13 ? 86 : text.length > 9 ? 108 : 136;
    ctx.font = `italic 900 ${fontSize}px ${FONT_CN}`;
    ctx.fillStyle = '#0a0106';
    ctx.fillText(text, 8, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, 0, 4);
    ctx.restore();
  }

  _drawStrobeSlam(ctx, text, age, progress, t, sb, audio) {
    const isAllMine = text.includes('都归我');

    // Dense 14-lane rapid-fire Danmaku barrage for Double-Time Rap & 28-row 都归我 storm!
    if (isAllMine) {
      this._drawDanmakuStream(ctx, this._allMineDanmaku, t, {
        count: 28,
        lanes: 12,
        yMin: 70,
        yMax: 1010,
        speedMin: 820,
        speedMax: 1460,
        sizeMin: 56,
        sizeMax: 108,
        alpha: 0.72,
        colors: ['#ffd600', '#ff1744', '#ffffff'],
        boxed: true,
        seedOffset: 7,
        loopDur: 2.6,
      });
    } else {
      this._drawDanmakuStream(ctx, this._doubleTimeDanmaku, t, {
        count: 24,
        lanes: 14,
        yMin: 64,
        yMax: 1016,
        speedMin: 780,
        speedMax: 1380,
        sizeMin: 42,
        sizeMax: 78,
        alpha: 0.78,
        colors: ['#ffffff', '#ffd600', '#ff1744', '#ff2e97'],
        boxed: true,
        seedOffset: 5,
        loopDur: 3.1,
      });
    }

    const words = text.split(/\s+/).filter(Boolean);
    const activeWord = words.length > 1
      ? words[Math.min(words.length - 1, Math.floor(progress * words.length))]
      : text;
    const subIdx = words.length > 1 ? Math.floor(progress * words.length) : Math.floor(t * 2);

    ctx.save();
    ctx.translate(W / 2, H * 0.5);
    const recoil = Math.max(0, 1 - (age % 0.5) / 0.2);
    const scale = isAllMine
      ? 1.0 + recoil * 0.22 + audio.kickPulse * 0.1
      : 0.96 + audio.kickPulse * 0.1;
    ctx.scale(scale, scale);
    ctx.rotate(isAllMine ? ((Math.floor(t) % 2 === 0 ? -1 : 1) * 0.035) : ((subIdx % 2 === 0 ? -1 : 1) * 0.025));

    if (isAllMine) {
      ctx.strokeStyle = '#ffd600';
      ctx.lineWidth = 10;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(0, 0, 290 + (age * 380) % 240, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1.0;
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = isAllMine ? 320 : activeWord.length <= 3 ? 230 : 178;
    ctx.font = `italic 900 ${fontSize}px ${FONT_CN}`;

    if (!isAllMine) {
      const tw = ctx.measureText(activeWord).width;
      ctx.fillStyle = 'rgba(10, 2, 16, 0.88)';
      ctx.fillRect(-tw / 2 - 48, -fontSize * 0.6, tw + 96, fontSize * 1.2);
      ctx.strokeStyle = '#ffd600';
      ctx.lineWidth = 8;
      ctx.strokeRect(-tw / 2 - 48, -fontSize * 0.6, tw + 96, fontSize * 1.2);
    }

    ctx.lineWidth = 26;
    ctx.strokeStyle = '#08010d';
    ctx.strokeText(activeWord, 0, 0);

    ctx.fillStyle = isAllMine && Math.floor(t * 4) % 2 === 0 ? '#ffd600' : '#ff1744';
    ctx.fillText(activeWord, 12, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(activeWord, 0, 0);
    ctx.restore();
  }

  _drawWhisperLullaby(ctx, text, age, t, sb) {
    const cx = W / 2;
    const cy = H * 0.54 + Math.sin(t * 0.9) * 14;
    const alpha = easeOutCubic(age / 0.45);

    ctx.save();
    ctx.globalAlpha = alpha;

    // Soft midnight halo for spotless legibility over moonlit hills
    const aura = ctx.createRadialGradient(cx, cy, 40, cx, cy, 620);
    aura.addColorStop(0, 'rgba(4, 9, 28, 0.72)');
    aura.addColorStop(0.65, 'rgba(4, 9, 28, 0.28)');
    aura.addColorStop(1, 'rgba(4, 9, 28, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, W, H);

    // Subtle 3 AM chat timestamp micro-badge
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 228, 181, 0.78)';
    ctx.font = `600 24px ${FONT_EN}`;
    ctx.fillText('03:14 AM  ·  READ', cx, cy - 110);

    ctx.shadowColor = sb.palette.primary;
    ctx.shadowBlur = 32;
    ctx.fillStyle = '#fff9ee';
    ctx.font = `500 98px ${FONT_CN}`;
    ctx.fillText(text, cx, cy);

    // Delicate breathing hairline underline
    const lw = 180 + Math.sin(t * 1.3) * 38;
    ctx.strokeStyle = 'rgba(255, 228, 181, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - lw, cy + 78);
    ctx.lineTo(cx + lw, cy + 78);
    ctx.stroke();
    ctx.restore();
  }

  _drawCountdownImpact(ctx, text, age, progress, t, sb, audio) {
    const cx = W / 2;
    const cy = H * 0.5;
    const isHey = text.toLowerCase().includes('hey') || (t >= 177.0 && t < 179.2);

    // HIGH-NOTE HEY~~~~~~~~~~ DANMAKU BARRAGE STORM!
    if (isHey) {
      this._drawDanmakuStream(ctx, this._heyDanmaku, t, {
        count: 42,
        lanes: 16,
        yMin: 56,
        yMax: 1024,
        speedMin: 860,
        speedMax: 1680,
        sizeMin: 46,
        sizeMax: 112,
        alpha: 0.92,
        colors: ['#fff066', '#ff2e97', '#00ffff', '#ffffff', '#ffd166'],
        boxed: false,
        seedOffset: 11,
        loopDur: 2.2,
      });

      const sustain = clamp(age / 1.8);
      const tildes = '～'.repeat(2 + Math.min(4, Math.floor(sustain * 4)));
      const display = `HEY${tildes}`;
      const stretchX = 1.0 + sustain * 0.18;
      const scaleY = 0.96 + audio.kickPulse * 0.12;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(stretchX, scaleY);

      for (let r = 0; r < 2; r++) {
        ctx.strokeStyle = r === 0 ? '#fff066' : '#ff2e97';
        ctx.lineWidth = 10;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(0, 0, 220 + ((age * 480 + r * 140) % 340), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1.0;

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `italic 900 170px ${FONT_EN}`;
      ctx.lineWidth = 28;
      ctx.strokeStyle = '#ff2e97';
      ctx.shadowColor = '#fff066';
      ctx.shadowBlur = 48;
      ctx.strokeText(display, 0, 0);

      const grad = ctx.createLinearGradient(-480, 0, 480, 0);
      grad.addColorStop(0, '#fff066');
      grad.addColorStop(0.5, '#ffffff');
      grad.addColorStop(1, '#00ffff');
      ctx.fillStyle = grad;
      ctx.fillText(display, 0, 0);
      ctx.restore();
      return;
    }

    const isCount = text.includes('三');
    let display = text;
    let beatScale = 1.0;
    let fontSpec = `900 ${text.length <= 4 ? 260 : 168}px ${FONT_CN}`;
    let tagLabel = '';

    if (isCount) {
      const clampedProg = clamp(progress ?? 0, 0, 0.9999);
      const stepIdx = Math.min(2, Math.floor(clampedProg * 3));
      const sub = (clampedProg * 3) % 1;
      beatScale = 1.32 - easeOutCubic(sub / 0.45) * 0.32;

      if (t < 169.3) {
        display = ['THREE', 'TWO', 'ONE'][stepIdx];
        tagLabel = 'COUNTDOWN // EN';
        fontSpec = `italic 900 260px ${FONT_EN}`;
      } else if (t < 171.3) {
        display = ['셋', '둘', '하나'][stepIdx];
        tagLabel = 'COUNTDOWN // KR';
        fontSpec = `900 320px ${FONT_CN}`;
      } else if (t < 173.3) {
        display = ['三', '二', '一'][stepIdx];
        tagLabel = 'COUNTDOWN // CN';
        fontSpec = `900 400px ${FONT_CN}`;
      } else {
        display = ['3', '2', '1'][stepIdx];
        tagLabel = 'FINAL DROP // 3-2-1';
        fontSpec = `italic 900 500px ${FONT_EN}`;
      }
    } else {
      beatScale = 0.85 + easeOutBack(age / 0.16) * 0.18 + audio.kickPulse * 0.1;
    }

    if (tagLabel) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 30px ${FONT_EN}`;
      ctx.letterSpacing = '6px';
      ctx.fillStyle = sb.palette.accent;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = 16;
      ctx.globalAlpha = 0.92;
      ctx.fillText(tagLabel, cx, cy - 255);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(beatScale, beatScale);

    ctx.strokeStyle = sb.palette.primary;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 260 + ((t * 420) % 240), 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = fontSpec;
    ctx.lineWidth = 24;
    ctx.strokeStyle = sb.palette.secondary;
    ctx.shadowColor = sb.palette.primary;
    ctx.shadowBlur = 45;
    ctx.strokeText(display, 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(display, 0, 0);
    ctx.restore();
  }

  _drawDawnOutro(ctx, text, age, t, sb) {
    const cx = W / 2;
    const cy = H * 0.56 + Math.sin(t * 0.7) * 10;
    const alpha = easeOutCubic(age / 0.5);

    ctx.save();
    ctx.globalAlpha = alpha;
    const aura = ctx.createRadialGradient(cx, cy, 40, cx, cy, 620);
    aura.addColorStop(0, 'rgba(12, 6, 26, 0.65)');
    aura.addColorStop(1, 'rgba(12, 6, 26, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = sb.palette.primary;
    ctx.shadowBlur = 32;
    const grad = ctx.createLinearGradient(cx - 380, 0, cx + 380, 0);
    grad.addColorStop(0, '#fff7dc');
    grad.addColorStop(0.5, sb.palette.primary);
    grad.addColorStop(1, sb.palette.accent);
    ctx.fillStyle = grad;
    ctx.font = `700 ${text.length <= 4 ? 148 : 106}px ${FONT_CN}`;
    ctx.fillText(text, cx, cy);
    ctx.restore();
  }

  /**
   * 08.答案 Archetype 1 (Acts 01 Intro & 11 Outro):
   * Wet Prussian-ink & golden sheen sweep clipped inside the glyphs + fountain-pen stroke.
   */
  _drawWetInkScript(ctx, text, age, progress, t, sb) {
    const isOutro = sb.slide.id === 'answer_outro';
    const frozen = isOutro && t >= 214.7;
    const tEff = frozen ? 214.7 : t;
    const pop = easeOutBack(age / 0.24);
    const alpha = easeOutCubic(age / 0.35);

    if (text.trim() === '嘿') {
      ctx.save();
      ctx.translate(W / 2, H * 0.66);
      ctx.rotate(-0.105);
      const s = 0.72 + pop * 0.28;
      ctx.scale(s, s);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#FF5A36';
      roundRect(ctx, -110, -68, 220, 136, 22);
      ctx.fill();
      ctx.strokeStyle = '#FFFDF5';
      ctx.lineWidth = 6;
      roundRect(ctx, -100, -58, 200, 116, 16);
      ctx.stroke();
      ctx.font = `900 84px ${FONT_CN}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFDF5';
      ctx.fillText('嘿!', 0, 4);
      ctx.restore();
      return;
    }

    const cx = W / 2;
    const cy = H * 0.74;
    ctx.save();
    ctx.globalAlpha = alpha;
    this._drawBaselinePillow(ctx, cx, cy, 430, 96, isOutro ? 0.38 : 0.32);

    ctx.translate(cx, cy);
    const s = 0.94 + easeOutCubic(age / 0.32) * 0.06;
    ctx.scale(s, s);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = 86;
    ctx.font = `800 ${fontSize}px ${FONT_SERIF}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '10px';

    // Crisp Prussian-umber editorial shadow
    ctx.fillStyle = isOutro ? 'rgba(30, 27, 75, 0.78)' : 'rgba(15, 41, 66, 0.76)';
    ctx.fillText(text, 4, 6);

    // Subtle dark outer stroke for sunlit paper legibility
    ctx.lineWidth = 6;
    ctx.strokeStyle = isOutro ? 'rgba(28, 16, 48, 0.7)' : 'rgba(10, 28, 54, 0.65)';
    ctx.strokeText(text, 0, 0);

    // Clipped internal wet-ink sheen gradient across the phrase
    const sheenX = frozen ? 60 : -360 + ((tEff * 190) % 720);
    const inkGrad = ctx.createLinearGradient(sheenX - 180, -35, sheenX + 180, 35);
    if (isOutro) {
      inkGrad.addColorStop(0.0, '#FFF5E1');
      inkGrad.addColorStop(0.42, '#FDBA74');
      inkGrad.addColorStop(0.55, '#FFFFFF');
      inkGrad.addColorStop(0.7, '#93C5FD');
      inkGrad.addColorStop(1.0, '#FFF5E1');
    } else {
      inkGrad.addColorStop(0.0, '#FFFDF7');
      inkGrad.addColorStop(0.38, '#38BDF8');
      inkGrad.addColorStop(0.52, '#FFFDF5');
      inkGrad.addColorStop(0.66, '#F59E0B');
      inkGrad.addColorStop(1.0, '#FFFDF7');
    }
    ctx.fillStyle = inkGrad;
    ctx.fillText(text, 0, 0);

    // Fountain-pen baseline underline drawing left-to-right
    const halfW = Math.min(340, ctx.measureText(text).width * 0.56);
    const drawProg = frozen ? 1.0 : easeOutCubic(clamp(age / 0.85));
    const uGrad = ctx.createLinearGradient(-halfW, 0, halfW, 0);
    uGrad.addColorStop(0, isOutro ? '#FDBA74' : '#1D4ED8');
    uGrad.addColorStop(0.55, '#F59E0B');
    uGrad.addColorStop(1, isOutro ? '#FB7185' : '#38BDF8');
    ctx.strokeStyle = uGrad;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-halfW, 54);
    ctx.lineTo(-halfW + halfW * 2 * drawProg, 54);
    ctx.stroke();

    // Small gleaming nib dot at tip
    if (drawProg > 0.05) {
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath();
      ctx.arc(-halfW + halfW * 2 * drawProg, 54, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * 08.答案 Archetype 2 (Verse 1, Pre-Chorus 1, Pre-Chorus 2):
   * Tactile open-notebook margin typography with coral-to-marigold melisma flourish.
   */
  _drawEditorialNotebook(ctx, text, _nextText, age, progress, _t, sb) {
    const cx = W / 2;
    const cy = H * 0.76;
    const pop = easeOutBack(age / 0.24);
    const alpha = easeOutCubic(age / 0.28);
    const isPre = sb.slide.id === 'answer_pre1' || sb.slide.id === 'answer_pre2';
    const isMelisma = text.includes('我来写完');
    const tag = isPre ? 'PRE-CHORUS // PEN IN HAND' : 'VERSE 01 // FIELD NOTES';

    ctx.save();
    ctx.globalAlpha = alpha;
    this._drawBaselinePillow(ctx, cx, cy - 4, 520, 96, 0.34);

    // Subtle ruled ivory notebook baseline
    const ruleW = 440 * easeOutCubic(age / 0.4);
    ctx.strokeStyle = 'rgba(255, 253, 247, 0.56)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - ruleW, cy + 48);
    ctx.lineTo(cx + ruleW, cy + 48);
    ctx.stroke();

    // Subtle fountain-pen section kicker above baseline
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 18px ${FONT_EN}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '5px';
    ctx.fillStyle = 'rgba(255, 253, 247, 0.74)';
    ctx.shadowColor = 'rgba(15, 41, 66, 0.7)';
    ctx.shadowBlur = 10;
    ctx.fillText(tag, cx, cy - 58);
    ctx.shadowBlur = 0;

    // Main syncopated editorial phrase
    ctx.save();
    ctx.translate(cx, cy);
    const s = 0.92 + pop * 0.08;
    ctx.scale(s, s);
    const fontSize = text.length > 12 ? 66 : 74;
    ctx.font = `800 ${fontSize}px ${FONT_CN}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';

    // Crisp cobalt block offset shadow
    ctx.fillStyle = '#0F2942';
    ctx.fillText(text, 3, 5);
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(15, 41, 66, 0.72)';
    ctx.strokeText(text, 0, 0);
    ctx.fillStyle = '#FFFDF7';
    ctx.fillText(text, 0, 0);

    // Melisma sweeping ink flourish on "这一行 我来写完"
    if (isMelisma) {
      const mw = Math.min(480, ctx.measureText(text).width * 0.54);
      const mp = easeOutCubic(clamp(progress * 1.15));
      const mg = ctx.createLinearGradient(-mw, 0, mw, 0);
      mg.addColorStop(0, '#FF6B35');
      mg.addColorStop(0.55, '#F59E0B');
      mg.addColorStop(1, '#FFFDF7');
      ctx.strokeStyle = mg;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-mw, 48);
      ctx.lineTo(-mw + mw * 2 * mp, 48);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  /**
   * 08.答案 Archetype 3 (Chorus 1, Interlude, Chorus 2, Final Chorus):
   * City-Pop 3D block funk display + rubber-ink gang-vocal stamp slams + 3-card stack motif.
   */
  _drawFunkCallStack(ctx, text, age, _progress, t, sb) {
    const isFinal = sb.slide.id === 'answer_final';
    const isInterlude = sb.slide.id === 'answer_interlude';
    const isStack = text.includes('叠起来');
    const isLeadCall = /^\((嘿)\)\s*(.+)$/.exec(text);
    const isTrailCall = /^(.+?)\s*\((不!|嘿!)\)$/.exec(text);

    const cx = W / 2;
    const cy = isInterlude ? H * 0.72 : H * 0.73;

    // 1) Interlude playful call-and-response: "(嘿) 急什么" / "(嘿) 慢慢来"
    if (isLeadCall) {
      const tag = `${isLeadCall[1]}!`;
      const body = isLeadCall[2].trim();
      ctx.save();
      this._drawBaselinePillow(ctx, cx, cy, 420, 96, 0.34);

      const tagPop = easeOutBack(age / 0.18);
      ctx.save();
      ctx.translate(cx - 210, cy - 26);
      ctx.rotate(-0.14);
      ctx.scale(1.3 - tagPop * 0.3, 1.3 - tagPop * 0.3);
      ctx.fillStyle = '#FFB703';
      roundRect(ctx, -68, -44, 136, 88, 16);
      ctx.fill();
      ctx.strokeStyle = '#FFFDF5';
      ctx.lineWidth = 5;
      roundRect(ctx, -60, -36, 120, 72, 12);
      ctx.stroke();
      ctx.font = `900 50px ${FONT_CN}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#0F2942';
      ctx.fillText(tag, 0, 2);
      ctx.restore();

      const bodyAge = Math.max(0, age - 0.85);
      if (age >= 0.78) {
        const bp = easeOutBack(bodyAge / 0.22);
        ctx.save();
        ctx.translate(cx + 68, cy + 8);
        ctx.scale(0.86 + bp * 0.14, 0.86 + bp * 0.14);
        ctx.font = `900 84px ${FONT_CN}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#0B3152';
        ctx.fillText(body, 6, 7);
        ctx.lineWidth = 8;
        ctx.strokeStyle = '#0B3152';
        ctx.strokeText(body, 0, 0);
        ctx.fillStyle = '#FFFDF7';
        ctx.fillText(body, 0, 0);
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    const mainText = isTrailCall ? isTrailCall[1].trim() : text;
    const callTag = isTrailCall ? isTrailCall[2] : null;
    const pop = easeOutBack(age / 0.2);

    ctx.save();
    this._drawBaselinePillow(ctx, cx, cy, 560, 114, isFinal ? 0.36 : 0.32);

    // 2) Physical 3-card stack motif behind "叠起来"
    if (isStack) {
      const layers = [
        { dx: -20, dy: 14, rot: -0.04, delay: 0.0 },
        { dx: -9, dy: 7, rot: 0.022, delay: 0.1 },
        { dx: 0, dy: 0, rot: 0.0, delay: 0.2 },
      ];
      const cardW = 860;
      const cardH = 136;
      for (const lyr of layers) {
        const lp = easeOutBack(clamp((age - lyr.delay) / 0.28));
        if (lp <= 0.01) continue;
        ctx.save();
        ctx.translate(cx + lyr.dx, cy + lyr.dy + (1 - lp) * 18);
        ctx.rotate(lyr.rot);
        ctx.globalAlpha = 0.88 * lp;
        ctx.fillStyle = '#FFFDF5';
        ctx.shadowColor = 'rgba(15, 23, 42, 0.34)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
        roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 12);
        ctx.fill();
        ctx.strokeStyle = isFinal ? 'rgba(245, 158, 11, 0.65)' : 'rgba(14, 116, 144, 0.4)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3) Main City-Pop 3D extruded headline
    ctx.save();
    ctx.translate(cx - (callTag ? 48 : 0), cy);
    const s = 0.9 + pop * 0.1;
    ctx.scale(s, s);
    const fontSize = isFinal && (text.includes('你在身边') || text.includes('沿途')) ? 86 : 78;
    ctx.font = `900 ${fontSize}px ${FONT_CN}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';

    const mainW = ctx.measureText(mainText).width;
    const extCol = isFinal ? '#9A3412' : '#0B3152';
    const accentExt = isFinal ? '#E11D48' : '#FF6B35';

    if (isStack) {
      // Dark crisp ink directly on cream Polaroid stack card!
      ctx.fillStyle = isFinal ? '#B45309' : '#0284C7';
      ctx.fillText(mainText, 3, 4);
      ctx.fillStyle = '#0F2942';
      ctx.fillText(mainText, 0, 0);
    } else {
      ctx.fillStyle = accentExt;
      ctx.fillText(mainText, 8, 9);
      ctx.fillStyle = extCol;
      ctx.fillText(mainText, 5, 6);
      ctx.lineWidth = 8;
      ctx.strokeStyle = extCol;
      ctx.strokeText(mainText, 0, 0);
      if (isFinal) {
        const fg = ctx.createLinearGradient(-mainW / 2, -38, mainW / 2, 38);
        fg.addColorStop(0, '#FFFDF5');
        fg.addColorStop(0.55, '#FFE082');
        fg.addColorStop(1, '#FFFDF5');
        ctx.fillStyle = fg;
      } else {
        ctx.fillStyle = '#FFFDF7';
      }
      ctx.fillText(mainText, 0, 0);
    }

    // 4) Flank final hook lines with crisp 4-point City-Pop star ticks
    if (isFinal && (text.includes('你在身边') || text.includes('沿途'))) {
      const pulse = 0.78 + 0.22 * Math.sin(t * 5.2);
      ctx.font = `700 ${Math.round(44 * pulse)}px ${FONT_EN}`;
      ctx.fillStyle = '#FFE082';
      ctx.shadowColor = '#FF6B35';
      ctx.shadowBlur = 14;
      ctx.fillText('✦', -mainW / 2 - 58, -4);
      ctx.fillText('✦', mainW / 2 + 58, -4);
    }

    // 5) Trailing Gang-Vocal Rubber-Ink Stamp Slam: (不!) or (嘿!)
    if (callTag) {
      const isNo = callTag.includes('不');
      const shoutDelay = isNo ? 2.55 : 2.35;
      if (age >= shoutDelay) {
        const sa = easeOutBack(clamp((age - shoutDelay) / 0.16));
        ctx.save();
        ctx.translate(mainW / 2 + 86, -8);
        ctx.rotate(isNo ? 0.14 : -0.12);
        const stScale = 1.44 - sa * 0.44;
        ctx.scale(stScale, stScale);
        ctx.fillStyle = isNo ? '#FF5A36' : '#FFB703';
        ctx.shadowColor = 'rgba(0,0,0,0.42)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 5;
        roundRect(ctx, -64, -46, 128, 92, 16);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#FFFDF5';
        ctx.lineWidth = 5;
        roundRect(ctx, -56, -38, 112, 76, 12);
        ctx.stroke();
        ctx.font = `900 54px ${FONT_CN}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isNo ? '#FFFDF5' : '#0F2942';
        ctx.fillText(callTag, 0, 3);
        ctx.restore();
      }
    }
    ctx.restore();
    ctx.restore();
  }

  /**
   * 08.答案 Archetype 4 (Act 06 Verse 2 — "再美的字 也晒不过夏天"):
   * Sun-bleached bittersweet serif margin typography inside the train window shade.
   */
  _drawSunbleachedMargin(ctx, text, age, progress) {
    const cx = W * 0.48;
    const cy = H * 0.76;
    const alpha = easeOutCubic(age / 0.55);
    const isFadingLine = text.includes('再美的字') || text.includes('牵到尽头');

    ctx.save();
    ctx.globalAlpha = alpha;
    this._drawBaselinePillow(ctx, cx, cy, 480, 92, 0.36);

    const fontSize = 64;
    ctx.font = `600 ${fontSize}px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '5px';

    const tw = ctx.measureText(text).width;
    // Delicate vertical margin hairline on the left
    ctx.strokeStyle = isFadingLine ? 'rgba(251, 191, 36, 0.65)' : 'rgba(224, 122, 95, 0.78)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - tw / 2 - 28, cy - 32);
    ctx.lineTo(cx - tw / 2 - 28, cy + 32);
    ctx.stroke();

    ctx.shadowColor = 'rgba(40, 26, 12, 0.68)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 3;

    if (isFadingLine) {
      const bleachStart = -tw / 2 + tw * (1.0 - clamp(progress * 0.75));
      const g = ctx.createLinearGradient(cx - tw / 2, 0, cx + tw / 2, 0);
      g.addColorStop(0, '#FFF9EE');
      g.addColorStop(clamp((bleachStart + tw / 2) / Math.max(1, tw)), '#FEF3C7');
      g.addColorStop(1, 'rgba(253, 230, 138, 0.78)');
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = '#FFF5DD';
    }
    ctx.fillText(text, cx, cy);
    ctx.restore();
  }

  /**
   * 08.答案 Archetype 5 (Act 09 Bridge — half-time cumulative 4-card Polaroid stack):
   * Each Bridge line adds a tactile cream keepsake card edge underneath!
   */
  _drawPolaroidStackBridge(ctx, text, age) {
    const steps = ['一天 一天 叠起来', '一年 一年 叠起来', '叠成 掌心 那点暖', '叠成 我们的晴天'];
    const idx = Math.max(0, steps.indexOf(text));
    const cx = W / 2;
    const cy = H * 0.74;
    const cardW = 860;
    const cardH = 148;
    const angles = [-0.031, 0.021, -0.012, 0.0];
    const offsets = [[-22, 18], [16, 12], [-8, 6], [0, 0]];
    const alpha = easeOutCubic(age / 0.35);

    ctx.save();
    // Render cumulative previously-sung Polaroid bottom margins underneath active card
    for (let i = 0; i <= idx; i++) {
      const isTop = i === idx;
      const enter = isTop ? easeOutBack(age / 0.32) : 1.0;
      ctx.save();
      ctx.translate(cx + offsets[i][0], cy + offsets[i][1] + (1 - enter) * 26);
      ctx.rotate(angles[i]);
      ctx.globalAlpha = isTop ? Math.max(0.2, alpha) : 0.72;
      ctx.fillStyle = isTop ? '#FEFCE8' : '#F3E8D2';
      ctx.shadowColor = 'rgba(28, 12, 4, 0.5)';
      ctx.shadowBlur = isTop ? 28 : 14;
      ctx.shadowOffsetY = isTop ? 10 : 5;
      roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 10);
      ctx.fill();
      ctx.strokeStyle = isTop ? 'rgba(217, 119, 6, 0.55)' : 'rgba(120, 53, 15, 0.28)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Subtle inner tape/index label on top card
      if (isTop) {
        ctx.shadowBlur = 0;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `700 66px ${FONT_SERIF}`;
        if ('letterSpacing' in ctx) ctx.letterSpacing = '5px';
        ctx.fillStyle = '#29160A';
        ctx.fillText(text, 0, -4);

        // Delicate warm amber dot progress indicator (4 days stacked)
        for (let d = 0; d < 4; d++) {
          ctx.beginPath();
          ctx.arc(-42 + d * 28, 52, d <= idx ? 5.5 : 4, 0, Math.PI * 2);
          ctx.fillStyle = d <= idx ? '#D97706' : 'rgba(120, 53, 15, 0.25)';
          ctx.fill();
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  /**
   * 02.旧伤 Archetype 1 (Act 01 Verse 1): Glowing left vertical door-crack slit serif
   * with warm-amber-to-cold-shadow horizontal chiaroscuro gradient.
   */
  _drawCorridorSlitSerif(ctx, text, age) {
    const cx = W / 2;
    const cy = H * 0.76;
    const alpha = easeOutCubic(age / 0.55);
    const isAddict = text.includes('上瘾的光');

    ctx.save();
    ctx.globalAlpha = alpha;
    this._drawBaselinePillow(ctx, cx, cy, 520, 96, 0.48);

    ctx.font = `600 66px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '8px';
    const tw = ctx.measureText(text).width;
    const leftX = cx - tw / 2 - 28;

    // Razor-thin vertical amber door-crack light bar opening on entry
    const barH = 38 * easeOutCubic(age / 0.42);
    const barG = ctx.createLinearGradient(0, cy - barH, 0, cy + barH);
    barG.addColorStop(0, 'rgba(245, 158, 11, 0)');
    barG.addColorStop(0.5, '#FFFBEB');
    barG.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = barG;
    ctx.shadowColor = '#F59E0B';
    ctx.shadowBlur = 18;
    ctx.fillRect(leftX, cy - barH, 3, barH * 2);

    ctx.shadowColor = isAddict ? 'rgba(245, 158, 11, 0.52)' : 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = isAddict ? 26 : 16;
    const g = ctx.createLinearGradient(leftX, 0, cx + tw / 2, 0);
    g.addColorStop(0.0, '#FEF3C7');
    g.addColorStop(0.45, '#F8FAFC');
    g.addColorStop(1.0, isAddict ? '#FDE68A' : '#94A3B8');
    ctx.fillStyle = g;
    ctx.fillText(text, cx + 4, cy);
    ctx.restore();
  }

  /**
   * 02.旧伤 Archetype 2 (Act 02 Pre-Chorus 1 & Act 06 Pre-Chorus 2):
   * Brass-crimson tension hairline with 76 BPM heartbeat blip; micro-tremor ONLY on "我的手就抖".
   */
  _drawTremorPulseLine(ctx, text, age, progress, t, sb) {
    const isPre2 = sb.slide.id === 'oldscar_pre2';
    const cx = W / 2;
    const cy = H * 0.75;
    const alpha = easeOutCubic(age / 0.35);

    ctx.save();
    ctx.globalAlpha = alpha;
    this._drawBaselinePillow(ctx, cx, cy, 520, 102, 0.48);

    // 76 BPM hairline heartbeat pulse beneath line
    const beatP = (t * (76 / 60)) % 1;
    const pulse = beatP < 0.16 ? Math.sin((beatP / 0.16) * Math.PI) : 0;
    const halfW = 360 * easeOutCubic(age / 0.45);
    ctx.strokeStyle = isPre2 ? 'rgba(249, 115, 22, 0.72)' : 'rgba(185, 28, 28, 0.78)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - halfW, cy + 52);
    ctx.lineTo(cx - 28, cy + 52);
    ctx.lineTo(cx - 12, cy + 52 - pulse * 18);
    ctx.lineTo(cx + 4, cy + 52 + pulse * 12);
    ctx.lineTo(cx + 20, cy + 52);
    ctx.lineTo(cx + halfW, cy + 52);
    ctx.stroke();

    ctx.font = `600 68px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';

    if (text.includes('我的手就抖')) {
      const idx = text.indexOf('我的手就抖');
      const totalW = ctx.measureText(text).width;
      let cursorX = cx - totalW / 2;
      ctx.textAlign = 'left';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const chW = ctx.measureText(ch).width;
        const isShake = i >= idx && i < idx + 5;
        const jx = isShake ? Math.sin(t * 118 + i * 7.3) * 1.1 : 0;
        const jy = isShake ? Math.cos(t * 104 + i * 5.1) * 0.9 : 0;
        ctx.shadowColor = isShake ? 'rgba(220, 38, 38, 0.65)' : 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 16;
        ctx.fillStyle = isShake ? '#FEF08A' : '#F1F5F9';
        ctx.fillText(ch, cursorX + jx, cy + jy);
        cursorX += chW;
      }
    } else if (isPre2 && text.includes('烧得这么滚烫')) {
      const heat = clamp(progress * 1.25);
      const g = ctx.createLinearGradient(cx - 380, cy - 30, cx + 380, cy + 30);
      g.addColorStop(0.0, heat > 0.4 ? '#FFFBEB' : '#CBD5E1');
      g.addColorStop(0.55, heat > 0.25 ? '#F97316' : '#E2E8F0');
      g.addColorStop(1.0, heat > 0.55 ? '#DC2626' : '#94A3B8');
      ctx.shadowColor = heat > 0.35 ? 'rgba(249, 115, 22, 0.62)' : 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 22;
      ctx.fillStyle = g;
      ctx.fillText(text, cx, cy);
    } else {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#F8FAFC';
      ctx.fillText(text, cx, cy);
    }
    ctx.restore();
  }

  /**
   * 02.旧伤 Archetype 3 (Choruses 1, 2, Final Chorus + sustained "啊" wails):
   * Monumental alabaster serif crossed internally by a 24k molten-gold Kintsugi fracture seam.
   */
  _drawKintsugiFractureGold(ctx, text, age, _progress, t, sb) {
    const isFinal = sb.slide.id === 'oldscar_final';
    const isWail = text.trim() === '啊';
    const isParted = isFinal && text.includes('我不求谁回来');
    const cx = W / 2;
    const cy = isWail ? H * 0.48 : H * 0.74;
    const alpha = easeOutCubic(age / 0.36);

    ctx.save();
    ctx.globalAlpha = alpha;
    this._drawBaselinePillow(ctx, cx, cy, isWail ? 260 : 590, isWail ? 110 : 120, 0.46);

    const fontSize = isWail ? 156 : isFinal ? 86 : 80;
    ctx.font = `800 ${fontSize}px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = isWail ? '0px' : '6px';

    const drawHalf = (clipY0, clipY1, dy) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, clipY0, W, clipY1 - clipY0);
      ctx.clip();

      ctx.lineWidth = 10;
      ctx.strokeStyle = 'rgba(9, 8, 12, 0.92)';
      ctx.shadowColor = isFinal ? '#E11D48' : '#DC2626';
      ctx.shadowBlur = isFinal ? 30 : 22;
      ctx.strokeText(text, cx, cy + dy);

      ctx.shadowBlur = 0;
      ctx.shadowColor = 'transparent';
      const g = ctx.createLinearGradient(0, cy - fontSize * 0.55, 0, cy + fontSize * 0.55);
      g.addColorStop(0.0, '#FFFFFF');
      g.addColorStop(0.55, '#FFF6E3');
      g.addColorStop(1.0, '#FDE68A');
      ctx.fillStyle = g;
      ctx.fillText(text, cx, cy + dy);
      ctx.restore();
    };

    if (isParted) {
      drawHalf(0, cy, -2.5);
      drawHalf(cy, H, 2.5);
    } else {
      drawHalf(0, H, 0);
    }

    // Glowing molten-gold seam line ONLY on the intentionally parted line in A9
    if (isParted) {
      const tw = Math.min(920, ctx.measureText(text).width * 0.56);
      const seamG = ctx.createLinearGradient(cx - tw, 0, cx + tw, 0);
      seamG.addColorStop(0.0, 'rgba(220, 38, 38, 0)');
      seamG.addColorStop(0.25, '#DC2626');
      seamG.addColorStop(0.5, '#FFFFFF');
      seamG.addColorStop(0.75, '#FBBF24');
      seamG.addColorStop(1.0, 'rgba(251, 191, 36, 0)');
      ctx.strokeStyle = seamG;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx - tw, cy + 2);
      ctx.lineTo(cx - tw * 0.45, cy - 2);
      ctx.lineTo(cx, cy + 3);
      ctx.lineTo(cx + tw * 0.45, cy - 1);
      ctx.lineTo(cx + tw, cy + 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * 02.旧伤 Archetype 4 (Act 05 Verse 2): Cold clinical bone-porcelain serif in [ ] brackets.
   */
  _drawClinicalMossSerif(ctx, text, age, progress) {
    const cx = W / 2;
    const cy = H * 0.76;
    const alpha = easeOutCubic(age / 0.5);

    ctx.save();
    ctx.globalAlpha = alpha;
    this._drawBaselinePillow(ctx, cx, cy, 520, 90, 0.42);

    ctx.font = `500 62px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '10px';
    const tw = ctx.measureText(text).width;

    // 1px surgical specimen brackets [   ]
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.58)';
    ctx.lineWidth = 1.6;
    const bx = tw / 2 + 34;
    ctx.beginPath();
    ctx.moveTo(cx - bx + 12, cy - 36);
    ctx.lineTo(cx - bx, cy - 36);
    ctx.lineTo(cx - bx, cy + 36);
    ctx.lineTo(cx - bx + 12, cy + 36);
    ctx.moveTo(cx + bx - 12, cy - 36);
    ctx.lineTo(cx + bx, cy - 36);
    ctx.lineTo(cx + bx, cy + 36);
    ctx.lineTo(cx + bx - 12, cy + 36);
    ctx.stroke();

    ctx.shadowColor = 'rgba(6, 78, 59, 0.78)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#ECFDF5';
    ctx.fillText(text, cx, cy);

    if (text.includes('切掉它')) {
      // Cold steel scalpel line under left phrase
      const lineP = easeOutCubic(clamp(progress * 2.0));
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - tw / 2 + 12, cy + 40);
      ctx.lineTo(cx - tw / 2 + 12 + 220 * lineP, cy + 40);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * 02.旧伤 Archetype 5 (Act 08 Bridge stardust convergence & Act 10 Outro dying ash whisper).
   */
  _drawCosmicAshWhisper(ctx, text, age, progress, _t, sb) {
    const isOutro = sb.slide.id === 'oldscar_outro';
    const cx = W / 2;
    const cy = isOutro ? H * 0.68 : H * 0.74;

    ctx.save();
    if (isOutro) {
      const fade = progress > 0.65 ? clamp(1 - (progress - 0.65) / 0.35) : 1.0;
      ctx.globalAlpha = easeOutCubic(age / 0.75) * 0.78 * fade;

      // Subtle closing 360° golden hairline ring
      ctx.strokeStyle = 'rgba(217, 119, 6, 0.32)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy - 8, 128, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(progress * 1.15));
      ctx.stroke();

      ctx.font = `500 58px ${FONT_SERIF}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '9px';
      ctx.shadowColor = 'rgba(127, 29, 29, 0.5)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#E5E7EB';
      ctx.fillText(text, cx, cy);
    } else {
      const isBurn = text.includes('烧光');
      const alpha = easeOutCubic(age / 0.5);
      const spacing = 22 - easeOutCubic(clamp(age / 0.6)) * 14;
      ctx.globalAlpha = alpha;
      this._drawBaselinePillow(ctx, cx, cy, 560, 102, 0.4);

      ctx.font = `600 68px ${FONT_SERIF}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing.toFixed(1)}px`;
      ctx.shadowColor = isBurn ? '#F97316' : '#FEF08A';
      ctx.shadowBlur = isBurn ? 32 : 20;
      ctx.fillStyle = isBurn ? '#FFFBEB' : '#FEF9C3';
      ctx.fillText(text, cx, cy);
    }
    ctx.restore();
  }

  _isOverfitRoot(t, sb) {
    const id = sb?.slide?.id || '';
    return t >= 208.8 || id.startsWith('overfit_final') || id === 'overfit_post' || id === 'overfit_outro';
  }

  _drawShellSigil(ctx, x, y, isRoot, fontSize = 54, alpha = 1.0) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.font = `800 ${fontSize}px "Cascadia Mono", "Consolas", "SFMono-Regular", monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const sigil = isRoot ? '#' : '$';
    ctx.shadowColor = isRoot ? 'rgba(255, 46, 147, 0.85)' : 'rgba(34, 211, 238, 0.72)';
    ctx.shadowBlur = isRoot ? 18 : 12;
    ctx.fillStyle = isRoot ? '#FF2E93' : '#22D3EE';
    ctx.fillText(sigil, x, y - 1);
    ctx.shadowBlur = 0;
    ctx.fillStyle = isRoot ? '#FFF1F2' : '#A5F3FC';
    ctx.fillText(sigil, x, y - 1);
    ctx.restore();
  }

  /**
   * 05.过拟合 Archetype 1 (Intro / Verse 1 / Verse 2): Crisp sci-tech sans + shell `$` sigil.
   */
  _drawOverfitTerminal(ctx, text, age, _progress, _t, sb) {
    const isRoot = this._isOverfitRoot(_t, sb);
    const cx = W / 2;
    const cy = H * 0.79;
    const alpha = easeOutCubic(age / 0.26);
    const rise = (1 - easeOutCubic(age / 0.32)) * 10;

    ctx.save();
    ctx.globalAlpha = alpha;
    this._drawBaselinePillow(ctx, cx, cy, 650, 94, 0.6);

    const fontBody = `600 58px ${FONT_CN}`;
    const sigilW = 54;
    ctx.font = fontBody;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
    const tw = ctx.measureText(text).width;
    const totalW = sigilW + tw;
    const startX = cx - totalW / 2;
    const rx = Math.min(840, totalW / 2 + 32);

    ctx.strokeStyle = isRoot ? 'rgba(255, 46, 147, 0.72)' : 'rgba(34, 211, 238, 0.68)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy - 12);
    ctx.lineTo(cx - rx, cy + 12);
    ctx.moveTo(cx + rx, cy - 12);
    ctx.lineTo(cx + rx, cy + 12);
    ctx.stroke();

    ctx.strokeStyle = isRoot ? 'rgba(255, 46, 147, 0.28)' : 'rgba(34, 211, 238, 0.26)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - rx + 10, cy + 40);
    ctx.lineTo(cx + rx - 10, cy + 40);
    ctx.stroke();

    this._drawShellSigil(ctx, startX, cy + rise, isRoot, 52, 1.0);

    ctx.font = fontBody;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
    ctx.shadowColor = isRoot ? 'rgba(255, 46, 147, 0.42)' : 'rgba(34, 211, 238, 0.42)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = isRoot ? 'rgba(255, 46, 147, 0.16)' : 'rgba(34, 211, 238, 0.16)';
    ctx.fillText(text, startX + sigilW, cy + rise);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(text, startX + sigilW, cy + rise);
    ctx.restore();
  }

  /**
   * 05.过拟合 Archetype 2 (Pre-Chorus): Shell `$` + monospace `if` / `else` token pill + crisp body.
   */
  _drawOverfitBranch(ctx, text, age, _progress, _t, sb) {
    const isRoot = this._isOverfitRoot(_t, sb);
    const cx = W / 2;
    const cy = H * 0.835;
    const alpha = easeOutCubic(age / 0.24);
    const m = text.match(/^(if|else)\s+(.+)$/i);
    const sigilW = 54;

    ctx.save();
    ctx.globalAlpha = alpha;
    this._drawBaselinePillow(ctx, cx, cy, 620, 96, 0.62);

    if (m) {
      const kw = m[1];
      const rest = m[2];
      const isElse = kw.toLowerCase() === 'else';
      const accent = isElse ? '#FF2E93' : '#22D3EE';
      const kwFont = '700 44px "Consolas", "Cascadia Mono", "SFMono-Regular", monospace';
      const bodyFont = `700 62px ${FONT_CN}`;

      ctx.font = kwFont;
      const kwW = ctx.measureText(kw).width + 32;
      ctx.font = bodyFont;
      if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
      const restW = ctx.measureText(rest).width;
      const gap = 22;
      const totalW = sigilW + kwW + gap + restW;
      const startX = cx - totalW / 2;

      this._drawShellSigil(ctx, startX, cy, isRoot, 52, 1.0);

      const pillX = startX + sigilW;
      roundRect(ctx, pillX, cy - 30, kwW, 58, 8);
      ctx.fillStyle = isElse ? 'rgba(255, 46, 147, 0.18)' : 'rgba(34, 211, 238, 0.18)';
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = kwFont;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowBlur = 0;
      ctx.fillStyle = isElse ? '#F472B6' : '#67E8F9';
      ctx.fillText(kw, pillX + kwW / 2, cy - 1);

      ctx.font = bodyFont;
      ctx.textAlign = 'left';
      ctx.shadowColor = isElse ? 'rgba(255, 46, 147, 0.45)' : 'rgba(34, 211, 238, 0.45)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(248, 250, 252, 0.25)';
      ctx.fillText(rest, pillX + kwW + gap, cy);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#F8FAFC';
      ctx.fillText(rest, pillX + kwW + gap, cy);
    } else {
      const bodyFont = `700 60px ${FONT_CN}`;
      ctx.font = bodyFont;
      if ('letterSpacing' in ctx) ctx.letterSpacing = '5px';
      const tw = ctx.measureText(text).width;
      const startX = cx - (sigilW + tw) / 2;

      this._drawShellSigil(ctx, startX, cy, isRoot, 52, 1.0);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(232, 121, 249, 0.45)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(34, 211, 238, 0.2)';
      ctx.fillText(text, startX + sigilW, cy);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#F8FAFC';
      ctx.fillText(text, startX + sigilW, cy);
    }
    ctx.restore();
  }

  /**
   * 05.过拟合 Archetype 3 (Choruses / Final Chorus):
   * - Chorus 1 & 2: User-mode cyan `$` + `[  ]` target brackets.
   * - Final Chorus (`>= 208.8s`): ROOT superuser acid-magenta `#` badge + `root@universe:~` tag!
   */
  _drawOverfitLock(ctx, text, age, _progress, _t, sb, audio) {
    const isRoot = this._isOverfitRoot(_t, sb);
    const cx = W / 2;
    const cy = H * 0.785;
    const punch = easeOutBack(clamp(age / 0.2));
    const bassHit = audio?.bassPulse ?? 0;
    const scale = 0.94 + 0.06 * punch + bassHit * 0.022;
    const jitter = (sb.glitch || 0) * 14 * Math.sin(_t * 60);
    const alpha = easeOutCubic(age / 0.16);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx + jitter, cy);
    ctx.scale(scale, scale);

    this._drawBaselinePillow(ctx, 0, 0, 740, 124, isRoot ? 0.7 : 0.62);

    const bodyFont = `800 66px ${FONT_CN}`;
    ctx.font = bodyFont;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
    const tw = Math.min(1520, ctx.measureText(text).width);
    const sigilW = isRoot ? 68 : 60;
    const totalW = sigilW + tw;
    const startX = -totalW / 2;
    const bx = totalW / 2 + 34;

    // Target brackets [   ] — upgraded double rim in ROOT Final Chorus
    ctx.strokeStyle = isRoot ? '#FF2E93' : 'rgba(255, 46, 147, 0.85)';
    ctx.lineWidth = isRoot ? 3.2 : 2.6;
    ctx.beginPath();
    ctx.moveTo(-bx + 20, -44); ctx.lineTo(-bx, -44); ctx.lineTo(-bx, 44); ctx.lineTo(-bx + 20, 44);
    ctx.moveTo(bx - 20, -44); ctx.lineTo(bx, -44); ctx.lineTo(bx, 44); ctx.lineTo(bx - 20, 44);
    ctx.stroke();

    if (isRoot) {
      // Crisp micro privilege label perched cleanly above left bracket
      ctx.font = '700 13px "Cascadia Mono", "Consolas", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#F472B6';
      ctx.fillText('root@universe:~  UID=0', -bx + 8, -58);

      // Glowing magenta ROOT `#` pill
      roundRect(ctx, startX, -32, 54, 64, 8);
      ctx.fillStyle = 'rgba(255, 46, 147, 0.28)';
      ctx.fill();
      ctx.strokeStyle = '#FF2E93';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      this._drawShellSigil(ctx, startX + 12, 0, true, 50, 1.0);
    } else {
      this._drawShellSigil(ctx, startX, 0, false, 58, 1.0);
    }

    // Subtle micro-split cyan & acid-magenta chromatic offsets
    const split = (isRoot ? 2.6 : 1.8) + (sb.glitch || 0) * 5.0;
    ctx.font = bodyFont;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
    ctx.shadowBlur = 0;
    ctx.fillStyle = isRoot ? 'rgba(34, 211, 238, 0.85)' : 'rgba(34, 211, 238, 0.72)';
    ctx.fillText(text, startX + sigilW - split, 0);
    ctx.fillStyle = isRoot ? 'rgba(255, 46, 147, 0.88)' : 'rgba(255, 46, 147, 0.72)';
    ctx.fillText(text, startX + sigilW + split, 0);

    // Crisp pure-white main foreground text
    ctx.fillStyle = isRoot ? '#FFFDFD' : '#F8FAFC';
    ctx.fillText(text, startX + sigilW, 0);
    ctx.restore();
  }

  /**
   * 05.过拟合 Archetype 4 (Bridge Denoise / Black Hole / Heat Death): `$` prefix + wide tracking.
   */
  _drawOverfitSingularity(ctx, text, age, _progress, _t, sb) {
    const id = sb?.slide?.id || '';
    const isBH = id === 'overfit_bridge_blackhole' || id === 'overfit_bridge_will';
    const cx = W / 2;
    const cy = H * 0.79;
    const alpha = easeOutCubic(age / 0.35);
    const tracking = 13 - easeOutCubic(clamp(age / 0.5)) * 8;
    const sigilW = 54;

    ctx.save();
    ctx.globalAlpha = alpha;
    this._drawBaselinePillow(ctx, cx, cy, 690, 108, 0.64);

    const bodyFont = `700 60px ${FONT_CN}`;
    ctx.font = bodyFont;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${tracking.toFixed(1)}px`;
    const tw = ctx.measureText(text).width;
    const startX = cx - (sigilW + tw) / 2;

    this._drawShellSigil(ctx, startX, cy, false, 52, isBH ? 0.95 : 0.85);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = isBH ? 'rgba(255, 46, 147, 0.78)' : 'rgba(34, 211, 238, 0.65)';
    ctx.shadowBlur = isBH ? 20 : 14;
    ctx.fillStyle = isBH ? 'rgba(255, 46, 147, 0.25)' : 'rgba(34, 211, 238, 0.22)';
    ctx.fillText(text, startX + sigilW, cy);
    ctx.shadowBlur = 0;
    ctx.fillStyle = isBH ? '#FFF1F2' : '#ECFEFF';
    ctx.fillText(text, startX + sigilW, cy);
    ctx.restore();
  }

  /**
   * 05.过拟合 Archetype 5 (Break — Halting Problem): Dead-center `$` terminal prompt + blinking cursor.
   */
  _drawOverfitHalting(ctx, text, age, _progress, t) {
    const cx = W / 2;
    const cy = H * 0.59;
    const alpha = easeOutCubic(age / 0.22);
    const isStutter = t >= 202.2;
    const stutterSplit = isStutter ? Math.abs(Math.sin(t * 28)) * 3.8 : 0;
    const sigilW = 58;

    ctx.save();
    ctx.globalAlpha = alpha;
    this._drawBaselinePillow(ctx, cx, cy, 670, 118, 0.74);

    const bodyFont = `700 62px "Consolas", "Cascadia Mono", ${FONT_CN}`;
    ctx.font = bodyFont;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
    const tw = ctx.measureText(text).width;
    const startX = cx - (sigilW + tw) / 2;

    this._drawShellSigil(ctx, startX, cy, false, 58, 1.0);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    if (stutterSplit > 0.4) {
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(34, 211, 238, 0.68)';
      ctx.fillText(text, startX + sigilW - stutterSplit, cy);
      ctx.fillStyle = 'rgba(255, 46, 147, 0.68)';
      ctx.fillText(text, startX + sigilW + stutterSplit, cy);
    }

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(text, startX + sigilW, cy);

    // Blinking ice-cyan / magenta block cursor
    const blinkOn = Math.floor(t * (isStutter ? 7.0 : 2.6)) % 2 === 0;
    if (blinkOn) {
      ctx.fillStyle = isStutter ? '#FF2E93' : '#22D3EE';
      ctx.fillRect(startX + sigilW + tw + 18, cy - 30, 22, 60);
    }
    ctx.restore();
  }

  /**
   * 05.过拟合 Archetype 6 (Post-Chorus — RLHF Bias): Tilted -2.8° caption + ROOT `#` + glowing RLHF badge.
   */
  _drawOverfitBias(ctx, text, age, _progress, _t) {
    const cx = W / 2;
    const cy = H * 0.775;
    const alpha = easeOutCubic(age / 0.18);
    const m = text.match(/^(RLHF)\s+(.+)$/);
    const sigilW = 58;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(-2.8 * (Math.PI / 180));
    this._drawBaselinePillow(ctx, 0, 0, 680, 112, 0.68);

    if (m) {
      const kw = m[1];
      const rest = m[2];
      const kwFont = '800 50px "Consolas", "Cascadia Mono", monospace';
      const bodyFont = `800 66px ${FONT_CN}`;
      ctx.font = kwFont;
      const kwW = ctx.measureText(kw).width + 38;
      ctx.font = bodyFont;
      if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
      const restW = ctx.measureText(rest).width;
      const gap = 22;
      const startX = -(sigilW + kwW + gap + restW) / 2;

      this._drawShellSigil(ctx, startX, 0, true, 56, 1.0);

      const pillX = startX + sigilW;
      roundRect(ctx, pillX, -34, kwW, 68, 10);
      ctx.fillStyle = 'rgba(255, 46, 147, 0.28)';
      ctx.fill();
      ctx.strokeStyle = '#FF2E93';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.font = kwFont;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFF1F2';
      ctx.fillText(kw, pillX + kwW / 2, 0);

      ctx.font = bodyFont;
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(34, 211, 238, 0.72)';
      ctx.fillText(rest, pillX + kwW + gap - 2, 0);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillText(rest, pillX + kwW + gap, 0);
    } else {
      const bodyFont = `800 68px ${FONT_CN}`;
      ctx.font = bodyFont;
      if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
      const tw = ctx.measureText(text).width;
      const startX = -(sigilW + tw) / 2;
      this._drawShellSigil(ctx, startX, 0, true, 56, 1.0);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255, 46, 147, 0.78)';
      ctx.fillText(text, startX + sigilW + 2.4, 0);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillText(text, startX + sigilW, 0);
    }
    ctx.restore();
  }

  /**
   * 05.过拟合 Archetype 7 (Outro — Fixed Point): Quiet ROOT `#` prefix + wide-tracked minimal line.
   */
  _drawOverfitFixedPoint(ctx, text, age, progress, _t) {
    const cx = W / 2;
    const cy = H * 0.78;
    const fadeOut = progress > 0.72 ? clamp(1 - (progress - 0.72) / 0.28) : 1.0;
    const alpha = easeOutCubic(age / 0.55) * 0.92 * fadeOut;
    const sigilW = 50;

    ctx.save();
    ctx.globalAlpha = alpha;
    this._drawBaselinePillow(ctx, cx, cy, 560, 92, 0.46);

    ctx.fillStyle = '#FF2E93';
    ctx.beginPath();
    ctx.arc(cx, cy - 52, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy - 52, 10.5, 0, Math.PI * 2);
    ctx.stroke();

    const bodyFont = `500 58px ${FONT_CN}`;
    ctx.font = bodyFont;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '12px';
    const tw = ctx.measureText(text).width;
    const startX = cx - (sigilW + tw) / 2;

    this._drawShellSigil(ctx, startX, cy, true, 46, 0.85);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(34, 211, 238, 0.42)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = 'rgba(34, 211, 238, 0.16)';
    ctx.fillText(text, startX + sigilW, cy);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(text, startX + sigilW, cy);
    ctx.restore();
  }

  /**
   * 06.卜算子·无端 — Classical Song-serif ink-wash lyrics with subtle vermilion seal dot.
   */
  _drawBusuanziInk(ctx, text, age, progress, variant = 'verse') {
    const isChorus = variant === 'chorus';
    const isOutro = variant === 'outro';
    const cx = W / 2;
    const cy = isOutro ? H * 0.74 : H * 0.79;
    const fadeIn = easeOutCubic(age / (isOutro ? 0.85 : 0.55));
    const fadeOut = isOutro && progress > 0.72 ? clamp(1 - (progress - 0.72) / 0.28) : 1.0;
    const drift = (1 - easeOutCubic(age / 0.65)) * 10;

    ctx.save();
    ctx.globalAlpha = fadeIn * fadeOut * (isOutro ? 0.90 : 0.96);
    this._drawBaselinePillow(ctx, cx, cy, isChorus ? 640 : 540, 102, 0.42);

    const fontSize = isChorus ? 66 : isOutro ? 62 : 58;
    const tracking = isChorus ? 10 : isOutro ? 14 : 9;
    ctx.font = `${isChorus ? 600 : 500} ${fontSize}px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${tracking}px`;
    const tw = ctx.measureText(text).width;

    // Delicate celadon hairline divider beneath chorus/outro
    if (isChorus || isOutro) {
      const ruleW = Math.min(540, tw * 0.55);
      const rg = ctx.createLinearGradient(cx - ruleW, cy, cx + ruleW, cy);
      rg.addColorStop(0.0, 'rgba(203,213,225,0)');
      rg.addColorStop(0.5, 'rgba(203,213,225,0.42)');
      rg.addColorStop(1.0, 'rgba(203,213,225,0)');
      ctx.strokeStyle = rg;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx - ruleW, cy + 44);
      ctx.lineTo(cx + ruleW, cy + 44);
      ctx.stroke();

      // Tiny traditional vermilion dot accent
      ctx.fillStyle = '#A62639';
      ctx.beginPath();
      ctx.arc(cx + tw / 2 + 26, cy - 10 + drift, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp ivory fill with soft sumi shadow only (zero dirty sheen!)
    ctx.shadowColor = 'rgba(4, 9, 14, 0.85)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = 'rgba(245, 240, 230, 0.16)';
    ctx.fillText(text, cx, cy + drift);
    ctx.shadowBlur = 0;
    ctx.fillStyle = isChorus ? '#FAF6EE' : '#EFEAE0';
    ctx.fillText(text, cx, cy + drift);
    ctx.restore();
  }
}
