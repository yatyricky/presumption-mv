import * as THREE from 'three/webgpu';
import {
  W, H, FONT_BRUSH, FONT_KAI, INK,
  clamp, lerp, smoothstep, hash,
  createShanShuiAssets, drawTiledLayer, drawMistBand,
  drawPaintedMoon, drawPaintedWater, drawPaintedBoat,
  drawPaintedBamboo, drawPaintedGoose, drawCeladonTeacup,
  drawCarvedSeal, drawVerticalPoetry, drawVerticalStanza,
} from './shanshui/inkPrimitives.js';

const STANZA_SEALS = ['青阶', '心灯', '未满', '无端', '归处', '相候', '未满', '清绝'];

/**
 * Living Song-Dynasty Shan-Shui Scroll Stage (`06.卜算子·无端`).
 * - Pale Xuan-paper / cold-celadon silk ground (`月白冷宣`) with pre-baked 3-layer
 *   seamless `3840x1080` 披麻皴 mountains, cliffside pavilions, pines, waterfalls & mist.
 * - Accumulative right-to-left vertical 《卜算子》 calligraphy: each stanza writes
 *   column-by-column (`四句成阙，逐列落墨`) until all 4 columns stand together with a seal.
 */
export class InkWashBusuanziStage {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = W;
    this.canvas.height = H;
    this.ctx = this.canvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;

    this._prevCanvas = document.createElement('canvas');
    this._prevCanvas.width = W;
    this._prevCanvas.height = H;
    this._prevCtx = this._prevCanvas.getContext('2d');

    this.assets = createShanShuiAssets();
    this._stanzasCache = null;
    this._stanzasKey = '';

    this._petals = Array.from({ length: 28 }, (_, i) => ({
      x: hash(i * 11.3 + 1.2),
      y: hash(i * 7.9 + 3.4),
      sp: 0.016 + hash(i * 13.7) * 0.022,
      sw: 0.45 + hash(i * 5.3) * 0.75,
      ph: hash(i * 17.1) * Math.PI * 2,
      sz: 2.4 + hash(i * 3.9) * 3.6,
    }));
  }

  _drawCornerStamp(ctx, alpha = 0.72) {
    drawCarvedSeal(ctx, 72, 68, '无端', alpha, 44);
  }

  /**
   * Dynamically group parsed `.lrc` lines into 4-column 《卜算子》 stanzas
   * (reads text live so any `.lrc` edit like `窗牖` -> `窗眸` updates automatically!).
   */
  _getStanzas(allLines) {
    if (!allLines || !allLines.length) return [];
    const key = `${allLines.length}|${allLines[0]?.text}|${allLines[13]?.text || ''}|${allLines[allLines.length - 1]?.text}`;
    if (this._stanzasCache && this._stanzasKey === key) return this._stanzasCache;

    const stanzas = [];
    const mainLines = allLines.filter((l) => l.time < 197.6);
    const outroLines = allLines.filter((l) => l.time >= 197.6);

    for (let i = 0; i + 2 < mainLines.length; i += 3) {
      const l0 = mainLines[i];
      const l1 = mainLines[i + 1];
      const l2 = mainLines[i + 2];
      const parts = l2.text.trim().split(/\s+/).filter(Boolean);
      const nextLine = mainLines[i + 3];
      const gap = nextLine ? nextLine.time - l2.time : 99;
      const col3Delay = gap < 8.4 ? 3.70 : 3.80;

      const cols = [
        { text: l0.text.trim(), startTime: l0.time },
        { text: l1.text.trim(), startTime: l1.time },
        { text: parts[0] || l2.text.trim(), startTime: l2.time },
      ];
      if (parts.length >= 2) {
        cols.push({ text: parts.slice(1).join(''), startTime: l2.time + col3Delay });
      }

      const stanzaIdx = stanzas.length;
      // Clean act boundaries before Interlude (`98.2s`) and Outro (`197.4s`)
      let endTime = nextLine ? nextLine.time - 0.12 : 197.4;
      if (l2.time > 85 && l2.time < 98.0) endTime = Math.min(endTime, 98.2);
      if (l2.time > 185) endTime = Math.min(endTime, 197.4);

      stanzas.push({
        cols,
        endTime,
        seal: STANZA_SEALS[stanzaIdx] || '无端',
      });
    }

    if (outroLines.length >= 2) {
      const o0 = outroLines[0];
      const o1 = outroLines[1];
      const oParts = o1.text.trim().split(/\s+/).filter(Boolean);
      const oCols = [
        { text: o0.text.trim(), startTime: o0.time },
        { text: oParts[0] || o1.text.trim(), startTime: o1.time },
      ];
      if (oParts.length >= 2) {
        oCols.push({ text: oParts.slice(1).join(''), startTime: o1.time + 1.75 });
      }
      stanzas.push({
        cols: oCols,
        endTime: 224.5,
        seal: '清绝',
      });
    }

    this._stanzasCache = stanzas;
    this._stanzasKey = key;
    return stanzas;
  }

  _findActiveStanza(allLines, t) {
    const stanzas = this._getStanzas(allLines);
    for (const s of stanzas) {
      if (t >= s.cols[0].startTime && t <= s.endTime) return s;
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  // ACT 01: INTRO (`0.0 – 34.5s`) — Song Scroll Opening + Boat + Vertical Title
  // ---------------------------------------------------------------------------
  _renderIntroRiverBoat(ctx, t) {
    ctx.drawImage(this.assets.paperCool, 0, 0);
    drawPaintedMoon(ctx, 560, 232, 66, 0.88);

    const scroll = t * 14;
    drawTiledLayer(ctx, this.assets.farLayer, scroll * 0.28, 0.72, -16);
    drawMistBand(ctx, 520, t, 14, 0.44, 130);
    drawTiledLayer(ctx, this.assets.midLayer, scroll * 0.56, 0.94, 0);
    drawMistBand(ctx, 595, t + 9, 10, 0.36, 95);

    drawPaintedWater(ctx, 622, t, { moonX: 560, moonAlpha: 0.78 });

    const bx = lerp(240, 880, smoothstep(0.0, 34.5, t));
    drawPaintedBoat(ctx, bx, 725, 1.02, t, 1);

    const gx = 1280 - t * 18;
    if (gx > -120) {
      drawPaintedGoose(ctx, gx, 278 + Math.sin(t * 0.55) * 14, 0.95, t, 0);
      drawPaintedGoose(ctx, gx + 68, 304 + Math.sin(t * 0.55 + 0.9) * 12, 0.72, t, 1.4);
    }

    drawTiledLayer(ctx, this.assets.nearLayer, scroll * 0.88, 0.85, 6);

    if (t >= 3.2 && t <= 33.2) {
      const titleFade = smoothstep(3.2, 5.2, t) * (1 - smoothstep(29.8, 33.0, t));
      drawVerticalPoetry(ctx, ['卜算子', '无端'], t - 3.6, {
        x: 1560,
        y: 195,
        fontSize: 102,
        fontFamily: FONT_BRUSH,
        colGap: 132,
        charStep: 118,
        charInterval: 0.36,
        subNote: '臆断卷六·闻星',
        seal: '无端',
        sealSize: 52,
        alpha: titleFade,
      });
    }
    this._drawCornerStamp(ctx, 0.76);
  }

  // ---------------------------------------------------------------------------
  // ACT 02: VERSE 1 (`34.5 – 67.0s`) — Moonlit Steps, Swaying Bamboo & 4-Column Stanza
  // ---------------------------------------------------------------------------
  _renderVerse1Steps(ctx, t, lyric) {
    ctx.drawImage(this.assets.paperCool, 0, 0);
    const skyWash = ctx.createLinearGradient(0, 0, 0, 560);
    skyWash.addColorStop(0.0, 'rgba(69, 95, 110, 0.14)');
    skyWash.addColorStop(1.0, 'rgba(69, 95, 110, 0)');
    ctx.fillStyle = skyWash;
    ctx.fillRect(0, 0, W, 560);

    drawPaintedMoon(ctx, 430, 222, 58, 0.86);
    drawTiledLayer(ctx, this.assets.farLayer, 260 + (t - 34.5) * 4, 0.62, 16);
    drawMistBand(ctx, 505, t, 12, 0.48, 130);
    drawTiledLayer(ctx, this.assets.midLayer, 140 + (t - 34.5) * 6, 0.42, 46);
    drawMistBand(ctx, 590, t + 7, 10, 0.56, 120);

    // Receding sumi-ink stone courtyard steps (`夜色漫青阶`)
    ctx.save();
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      const sy = lerp(520, 810, Math.pow(u, 1.15));
      const sw = lerp(340, 1080, u);
      const sh = lerp(12, 24, u);
      const sx = W / 2 - sw / 2 - 120;
      const sg = ctx.createLinearGradient(sx, sy, sx, sy + sh);
      sg.addColorStop(0, `rgba(66, 86, 88, ${(0.22 + u * 0.28).toFixed(2)})`);
      sg.addColorStop(1, `rgba(38, 52, 56, ${(0.34 + u * 0.34).toFixed(2)})`);
      ctx.fillStyle = sg;
      ctx.fillRect(sx, sy, sw, sh);
      ctx.strokeStyle = `rgba(28, 38, 42, ${(0.18 + u * 0.22).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + sw, sy);
      ctx.stroke();
    }
    ctx.restore();

    // Hanging warm ochre courtyard paper lantern (`且把心灯守`)
    const lx = W / 2 - 120;
    const ly = 328 + Math.sin(t * 0.85) * 4;
    const lSway = Math.sin(t * 0.65) * 14;
    ctx.strokeStyle = 'rgba(42, 52, 54, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx + lSway, ly - 32);
    ctx.stroke();
    const lg = ctx.createRadialGradient(lx + lSway, ly, 4, lx + lSway, ly, 165);
    lg.addColorStop(0.0, 'rgba(216, 150, 67, 0.55)');
    lg.addColorStop(0.35, 'rgba(216, 150, 67, 0.16)');
    lg.addColorStop(1.0, 'rgba(216, 150, 67, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx + lSway, ly, 165, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F2CE85';
    ctx.strokeStyle = INK.nong;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(lx + lSway, ly, 20, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK.jiao;
    ctx.fillRect(lx + lSway - 11, ly - 30, 22, 6);
    ctx.fillRect(lx + lSway - 11, ly + 24, 22, 6);

    // Autumn gust surge during `风过林梢叶微颤`; right bamboo pushed near edge for open calligraphy sky
    const wind = 1.0 + smoothstep(41.5, 44.0, t) * (1 - smoothstep(48.0, 52.0, t)) * 1.45;
    drawPaintedBamboo(ctx, 132, H + 40, 890, 0.16, t, { wind, thickness: 14, seed: 1.4, alpha: 0.92 });
    drawPaintedBamboo(ctx, 250, H + 50, 740, 0.24, t, { wind, thickness: 9, seed: 4.1, alpha: 0.72 });
    drawPaintedBamboo(ctx, 1805, H + 40, 910, -0.10, t, { wind, thickness: 13, seed: 7.3, alpha: 0.78 });
    drawPaintedBamboo(ctx, 1880, H + 60, 740, -0.16, t, { wind, thickness: 9, seed: 9.8, alpha: 0.62 });

    // Drifting pale-gold osmanthus petals (`暗香浮衣袖`)
    ctx.save();
    for (let i = 0; i < 22; i++) {
      const p = this._petals[i];
      const py = ((p.y + t * p.sp) % 1) * H;
      const px = ((p.x + Math.sin(t * p.sw + p.ph) * 0.045 * wind + 1) % 1) * W;
      ctx.fillStyle = 'rgba(202, 146, 62, 0.52)';
      ctx.beginPath();
      ctx.ellipse(px, py, p.sz, p.sz * 0.58, t + p.ph, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const stanza = this._findActiveStanza(lyric?.allLines, t);
    drawVerticalStanza(ctx, stanza, t, {
      x: 1635,
      y: 178,
      fontSize: 62,
      fontFamily: FONT_KAI,
      colGap: 92,
      charStep: 74,
      charInterval: 0.14,
      sealSize: 46,
    });
    this._drawCornerStamp(ctx, 0.78);
  }

  // ---------------------------------------------------------------------------
  // ACT 03 & 06: CHORUS 1 & 2 — `烘云托月` Three-Tenths Moon + 4-Column Brush Stanza
  // ---------------------------------------------------------------------------
  _renderChorusTarnMoon(ctx, t, lyric, isSecond = false) {
    ctx.drawImage(this.assets.paperCool, 0, 0);
    const moonX = isSecond ? 620 : 590;
    const moonY = isSecond ? 255 : 265;
    drawPaintedMoon(ctx, moonX, moonY, isSecond ? 98 : 88, 0.96);

    drawTiledLayer(ctx, this.assets.farLayer, (isSecond ? 1420 : 620) + t * 3, 0.66, -12);
    drawMistBand(ctx, 515, t, 11, 0.50, 128);
    drawTiledLayer(ctx, this.assets.midLayer, (isSecond ? 1850 : 880) + t * 6, 0.88, 12);
    drawMistBand(ctx, 595, t + 5, 9, 0.45, 95);

    drawPaintedWater(ctx, 616, t, { moonX, moonAlpha: 0.92 });

    ctx.save();
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.14 + i * 0.25) % 1;
      const rx = 56 + ph * 430;
      const ry = rx * 0.14;
      ctx.strokeStyle = `rgba(58, 78, 86, ${((1 - ph) * 0.30).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(moonX, 745, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    if (isSecond) {
      const bx = lerp(520, 145, clamp((t - 165.0) / 32.5));
      drawPaintedBoat(ctx, bx, 720, 0.72, t, -1);

      const bp = clamp((t - 176.0) / 18.0);
      if (bp > 0.01 && bp < 0.99) {
        const gx = lerp(1280, 140, bp);
        const gy = 390 - Math.sin(bp * Math.PI) * 165;
        drawPaintedGoose(ctx, gx, gy, 1.38, t, 0.3, true);
      }
    } else {
      drawPaintedBamboo(ctx, 76, H + 40, 760, 0.20, t, { wind: 0.65, thickness: 11, seed: 2.2, alpha: 0.72 });
    }

    ctx.save();
    for (let i = 0; i < 20; i++) {
      const p = this._petals[i];
      const sy = ((p.y + t * (p.sp * 0.68)) % 1) * H;
      const sx = ((p.x + Math.sin(t * 0.4 + p.ph) * 0.025 + 1) % 1) * W;
      ctx.fillStyle = 'rgba(252, 253, 248, 0.78)';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.0 + (p.sz - 2) * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const stanza = this._findActiveStanza(lyric?.allLines, t);
    drawVerticalStanza(ctx, stanza, t, {
      x: 1660,
      y: 176,
      fontSize: 72,
      fontFamily: FONT_BRUSH,
      colGap: 104,
      charStep: 82,
      charInterval: 0.14,
      sealSize: 48,
    });
    this._drawCornerStamp(ctx, 0.84);
  }

  // ---------------------------------------------------------------------------
  // ACT 04: INTERLUDE (`98.5 – 132.5s`) — Full-Bleed 青绿山水长卷 Horizontal Pan
  // ---------------------------------------------------------------------------
  _renderInterludeScroll(ctx, t) {
    ctx.drawImage(this.assets.paperCool, 0, 0);
    drawPaintedMoon(ctx, 590, 212, 54, 0.78);

    const scroll = (t - 98.5) * 28;
    drawTiledLayer(ctx, this.assets.farLayer, scroll * 0.30, 0.78, -14);
    drawMistBand(ctx, 505, t + 6, 18, 0.48, 138);
    drawTiledLayer(ctx, this.assets.midLayer, scroll * 0.62, 0.96, 0);
    drawMistBand(ctx, 595, t + 14, 12, 0.38, 102);

    drawPaintedWater(ctx, 622, t, { moonX: 590, moonAlpha: 0.64 });

    const bx = 660 + Math.sin((t - 98.5) * 0.14) * 230;
    drawPaintedBoat(ctx, bx, 728, 1.06, t, 1);

    const fly = ((t - 98.5) * 28) % (W + 400);
    drawPaintedGoose(ctx, 1820 - fly, 272 + Math.sin(t * 0.5) * 16, 0.94, t, 0);
    drawPaintedGoose(ctx, 1894 - fly, 300 + Math.sin(t * 0.5 + 0.8) * 14, 0.70, t, 1.2);

    drawTiledLayer(ctx, this.assets.nearLayer, scroll * 0.94, 0.90, 4);
    this._drawCornerStamp(ctx, 0.80);
  }

  // ---------------------------------------------------------------------------
  // ACT 05: VERSE 2 (`132.5 – 165.0s`) — Asymmetric Courtyard + Right Calligraphy Wall
  // ---------------------------------------------------------------------------
  _renderVerse2Doors(ctx, t, lyric) {
    ctx.drawImage(this.assets.paperWarm, 0, 0);

    const closeProg = smoothstep(135.5, 163.2, t);
    const doorCX = 805;
    const doorTop = 152;
    const doorW = 560;
    const doorH = 590;
    const halfW = doorW / 2;
    const leafW = halfW * lerp(0.20, 0.978, closeProg);
    const slitGlow = 1.0 - closeProg * 0.45;

    ctx.save();
    const wallGrad = ctx.createLinearGradient(0, 0, 0, H);
    wallGrad.addColorStop(0, 'rgba(130,118,98,0.14)');
    wallGrad.addColorStop(0.75, 'rgba(130,118,98,0.04)');
    wallGrad.addColorStop(1, 'rgba(92,82,68,0.22)');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(56,48,38,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, doorTop + doorH + 4);
    ctx.lineTo(W, doorTop + doorH + 4);
    ctx.stroke();

    // Left carved lattice window (`云影移窗牖/窗眸`)
    const wx = 95, wy = 215, ww = 310, wh = 330;
    const wg = ctx.createRadialGradient(wx + ww / 2, wy + wh / 2, 16, wx + ww / 2, wy + wh / 2, ww * 0.78);
    wg.addColorStop(0.0, 'rgba(248,242,226,0.92)');
    wg.addColorStop(0.7, 'rgba(218,220,210,0.72)');
    wg.addColorStop(1.0, 'rgba(164,174,168,0.65)');
    ctx.fillStyle = wg;
    ctx.fillRect(wx, wy, ww, wh);

    ctx.save();
    ctx.beginPath();
    ctx.rect(wx, wy, ww, wh);
    ctx.clip();
    const cloudX = wx + ((t * 16 + 78) % (ww + 220)) - 110;
    const cg = ctx.createRadialGradient(cloudX, wy + wh * 0.42, 18, cloudX, wy + wh * 0.42, 150);
    cg.addColorStop(0, 'rgba(72,88,92,0.22)');
    cg.addColorStop(1, 'rgba(72,88,92,0)');
    ctx.fillStyle = cg;
    ctx.fillRect(wx, wy, ww, wh);
    drawPaintedBamboo(ctx, wx + ww * 0.38, wy + wh + 30, wh * 1.15, 0.22, t, { wind: 0.75, alpha: 0.28, thickness: 6, seed: 1.3 });
    ctx.restore();

    ctx.strokeStyle = '#332C24';
    ctx.lineWidth = 8;
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.lineWidth = 3.2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(wx + (ww * i) / 4, wy);
      ctx.lineTo(wx + (ww * i) / 4, wy + wh);
      ctx.stroke();
    }
    for (let j = 1; j < 5; j++) {
      ctx.beginPath();
      ctx.moveTo(wx, wy + (wh * j) / 5);
      ctx.lineTo(wx + ww, wy + (wh * j) / 5);
      ctx.stroke();
    }

    // Misty distant garden glimpsed through the open courtyard doorway
    ctx.save();
    ctx.beginPath();
    ctx.rect(doorCX - halfW, doorTop, doorW, doorH);
    ctx.clip();
    const garden = ctx.createRadialGradient(doorCX, doorTop + doorH * 0.52, 20, doorCX, doorTop + doorH * 0.5, 420);
    garden.addColorStop(0.0, `rgba(246, 224, 178, ${(0.95 * slitGlow).toFixed(2)})`);
    garden.addColorStop(0.5, `rgba(186, 198, 190, ${(0.88 * slitGlow).toFixed(2)})`);
    garden.addColorStop(1.0, 'rgba(92, 108, 104, 0.90)');
    ctx.fillStyle = garden;
    ctx.fillRect(doorCX - halfW, doorTop, doorW, doorH);

    ctx.fillStyle = 'rgba(72, 92, 90, 0.34)';
    ctx.beginPath();
    ctx.moveTo(doorCX - halfW, doorTop + doorH);
    ctx.quadraticCurveTo(doorCX - 80, doorTop + 260, doorCX + 40, doorTop + 340);
    ctx.quadraticCurveTo(doorCX + 170, doorTop + 220, doorCX + halfW, doorTop + 310);
    ctx.lineTo(doorCX + halfW, doorTop + doorH);
    ctx.closePath();
    ctx.fill();
    drawPaintedBamboo(ctx, doorCX - 105, doorTop + doorH + 10, 420, 0.14, t, { wind: 0.55, alpha: 0.42, thickness: 5, seed: 3.1 });
    ctx.restore();

    // Soft warm amber light spill stretching across courtyard floor
    const gapW = Math.max(8, doorW - leafW * 2);
    const spill = ctx.createLinearGradient(0, doorTop + doorH, 0, H);
    spill.addColorStop(0.0, `rgba(216,158,76,${(0.28 * slitGlow).toFixed(2)})`);
    spill.addColorStop(1.0, 'rgba(216,158,76,0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(doorCX - gapW / 2, doorTop + doorH);
    ctx.lineTo(doorCX + gapW / 2, doorTop + doorH);
    ctx.lineTo(doorCX + gapW * 1.45 + 110, H);
    ctx.lineTo(doorCX - gapW * 1.45 - 110, H);
    ctx.closePath();
    ctx.fill();

    // Carved wooden double door leaves swinging gently shut (`关闭的门扉`)
    const drawDoorLeaf = (x, w, isLeft) => {
      const dg = ctx.createLinearGradient(x, doorTop, x + w, doorTop);
      dg.addColorStop(0, '#322921');
      dg.addColorStop(0.5, '#3E3328');
      dg.addColorStop(1, '#261E18');
      ctx.fillStyle = dg;
      ctx.fillRect(x, doorTop, w, doorH);
      ctx.strokeStyle = 'rgba(176,144,104,0.34)';
      ctx.lineWidth = 2.4;
      ctx.strokeRect(x + 2, doorTop + 2, Math.max(0, w - 4), doorH - 4);
      if (w > 52) {
        ctx.strokeStyle = 'rgba(196,174,142,0.22)';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(x + 16, doorTop + 26, w - 32, doorH * 0.42);
        ctx.strokeRect(x + 16, doorTop + doorH * 0.56, w - 32, doorH * 0.36);
        const kx = isLeft ? x + w - 26 : x + 26;
        ctx.fillStyle = 'rgba(168,124,62,0.82)';
        ctx.beginPath();
        ctx.arc(kx, doorTop + doorH * 0.51, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#D9AD62';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(kx, doorTop + doorH * 0.51 + 7, 11, 0, Math.PI * 2);
        ctx.stroke();
      }
    };
    drawDoorLeaf(doorCX - halfW, leafW, true);
    drawDoorLeaf(doorCX + halfW - leafW, leafW, false);

    ctx.strokeStyle = '#241E18';
    ctx.lineWidth = 16;
    ctx.strokeRect(doorCX - halfW - 6, doorTop - 6, doorW + 12, doorH + 12);

    // Foreground left Song celadon teacup + curling ink tea smoke (`茶烟绕指柔`)
    ctx.fillStyle = '#3B3228';
    ctx.fillRect(0, 742, 445, 22);
    ctx.fillStyle = 'rgba(92,76,58,0.16)';
    ctx.fillRect(0, 764, 445, 14);
    drawCeladonTeacup(ctx, 260, 708, t, 1.05);

    // Faint far-right decorative bamboo accent (keeps wall x=1200..1760 clean for 4-col calligraphy)
    drawPaintedBamboo(ctx, 1850, H + 40, 860, -0.14, t, { wind: 0.55, alpha: 0.24, thickness: 9, seed: 6.2 });
    ctx.restore();

    const stanza = this._findActiveStanza(lyric?.allLines, t);
    drawVerticalStanza(ctx, stanza, t, {
      x: 1675,
      y: 188,
      fontSize: 62,
      fontFamily: FONT_KAI,
      colGap: 94,
      charStep: 74,
      charInterval: 0.14,
      sealSize: 46,
    });
    this._drawCornerStamp(ctx, 0.78);
  }

  // ---------------------------------------------------------------------------
  // ACT 07: OUTRO (`197.5 – 238.2s`) — Expansive Pale Xuan-Paper `留白` & 3-Col Final Poem
  // Moon betrayal arc:
  //   - 198.1–210.7s 「留得三分未满月」: cool, disciplined 70% gibbous moon
  //   - 210.8–215.8s 「照影……两清绝……」: involuntarily waxes 70%→97% with warm glow & ripples
  //   - 216.3–222.8s tail: reluctantly recoils 97%→76%, leaving an unextinguished warm rim
  // ---------------------------------------------------------------------------
  _renderOutroStillness(ctx, t, lyric) {
    ctx.drawImage(this.assets.paperCool, 0, 0);
    const prog = clamp((t - 197.5) / 40.7);
    const inkFade = 1 - smoothstep(0.55, 0.96, prog);

    const swell = smoothstep(210.8, 215.8, t);
    const recoil = smoothstep(216.3, 222.8, t);
    const tremor = Math.sin(t * 2.1) * 0.006 * swell * (1 - recoil * 0.65);
    const phase = clamp(0.70 + 0.27 * swell - 0.21 * recoil + tremor, 0.5, 0.99);
    const warmth = clamp(swell * 0.82 * (1 - 0.45 * recoil));
    const haloScale = 1.0 + 0.34 * swell * (1 - 0.55 * recoil);
    const rimGlow = smoothstep(215.6, 219.2, t) * (1 - smoothstep(229.0, 237.5, t));

    const preDrop = lerp(270, 288, smoothstep(197.5, 210.8, t));
    const postDrop = lerp(0, 28, smoothstep(215.8, 238.2, t));
    const moonY = preDrop - 6 * swell * (1 - recoil) + postDrop;
    const moonR = 72 + 4.5 * swell * (1 - 0.6 * recoil);
    const moonBrightness = (0.84 + 0.15 * swell * (1 - 0.45 * recoil)) * (1 - 0.72 * smoothstep(222.5, 237.8, t));

    drawPaintedMoon(ctx, 560, moonY, moonR, moonBrightness, {
      phase,
      warmth,
      haloScale,
      rimGlow,
    });
    drawTiledLayer(ctx, this.assets.farLayer, 480, 0.34 * inkFade, 36);
    drawMistBand(ctx, 575, t * 0.45, 8, 0.62, 140);
    drawPaintedWater(ctx, 642, t * 0.35, {
      moonX: 560,
      moonAlpha: (0.45 + 0.30 * swell * (1 - 0.5 * recoil)) * inkFade,
      rippleAmp: 0.55 + 0.35 * swell,
    });

    // Trembling water-moon reflection & spreading concentric ripples (`照影`动摇)
    if (t >= 210.6 && inkFade > 0.02) {
      const reflX = 560;
      const reflY = 774;
      const reflStrength = smoothstep(210.6, 212.2, t) * inkFade;
      ctx.save();
      // 11 soft inverted horizontal shimmer ellipses waxing with `phase`
      const phaseSpan = lerp(0.72, 1.05, clamp((phase - 0.70) / 0.27));
      for (let i = 0; i < 11; i++) {
        const u = (i / 10) * 2 - 1; // -1..1
        const bandY = reflY + u * 54;
        const circleProfile = Math.sqrt(Math.max(0.08, 1 - u * u * 0.88));
        const rx = 56 * circleProfile * phaseSpan;
        const ry = 3.2 + (1 - Math.abs(u)) * 2.2;
        const sway = Math.sin(t * 1.9 + i * 0.7) * (5 + Math.abs(u) * 6);
        const rr = Math.round(lerp(248, 248, warmth));
        const gg = Math.round(lerp(246, 224, warmth));
        const bb = Math.round(lerp(236, 174, warmth));
        const a = (0.16 + 0.22 * (1 - Math.abs(u)) * (0.55 + 0.45 * swell)) * reflStrength;
        ctx.fillStyle = `rgba(${rr}, ${gg}, ${bb}, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(reflX + sway, bandY, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Three quiet concentric elliptical ink-and-gold water ripples
      const triggers = [210.9, 212.7, 216.4];
      for (const t0 of triggers) {
        const dt = t - t0;
        if (dt < 0 || dt > 4.8) continue;
        const p = dt / 4.8;
        const ease = 1 - Math.pow(1 - p, 2.2);
        const rx = lerp(24, 215, ease);
        const ry = rx * 0.22;
        const env = smoothstep(0.0, 0.14, p) * (1 - smoothstep(0.45, 1.0, p)) * inkFade;

        ctx.strokeStyle = `rgba(72, 92, 96, ${(0.34 * env).toFixed(3)})`;
        ctx.lineWidth = lerp(1.9, 0.9, p);
        ctx.beginPath();
        ctx.ellipse(reflX, reflY, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(232, 194, 134, ${(0.30 * env * (0.45 + 0.55 * warmth)).toFixed(3)})`;
        ctx.lineWidth = lerp(1.3, 0.6, p);
        ctx.beginPath();
        ctx.ellipse(reflX, reflY, Math.max(8, rx - 5.5), Math.max(2, (rx - 5.5) * 0.22), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    const stanza = this._findActiveStanza(lyric?.allLines, t);
    drawVerticalStanza(ctx, stanza, t, {
      x: 1365,
      y: 218,
      fontSize: 80,
      fontFamily: FONT_BRUSH,
      colGap: 122,
      charStep: 90,
      charInterval: 0.22,
      sealSize: 52,
    });
    this._drawCornerStamp(ctx, lerp(0.76, 0.36, smoothstep(0.65, 1.0, prog)));
  }

  _drawSceneById(ctx, id, t, lyric) {
    switch (id) {
      case 'busuanzi_intro':
        this._renderIntroRiverBoat(ctx, t);
        break;
      case 'busuanzi_verse1':
        this._renderVerse1Steps(ctx, t, lyric);
        break;
      case 'busuanzi_chorus1':
        this._renderChorusTarnMoon(ctx, t, lyric, false);
        break;
      case 'busuanzi_interlude':
        this._renderInterludeScroll(ctx, t);
        break;
      case 'busuanzi_verse2':
        this._renderVerse2Doors(ctx, t, lyric);
        break;
      case 'busuanzi_chorus2':
        this._renderChorusTarnMoon(ctx, t, lyric, true);
        break;
      case 'busuanzi_outro':
        this._renderOutroStillness(ctx, t, lyric);
        break;
      default:
        this._renderIntroRiverBoat(ctx, t);
    }
  }

  render(t, sb, lyric) {
    const ctx = this.ctx;
    const curId = sb.slide.id;
    const prevId = sb.prevSlide?.id || curId;
    const mix = sb.mix ?? 1.0;

    if (mix < 0.995 && prevId !== curId) {
      this._drawSceneById(this._prevCtx, prevId, t, lyric);
      this._drawSceneById(ctx, curId, t, lyric);
      ctx.save();
      ctx.globalAlpha = 1.0 - mix;
      ctx.drawImage(this._prevCanvas, 0, 0);
      ctx.restore();
    } else {
      this._drawSceneById(ctx, curId, t, lyric);
    }

    this.texture.needsUpdate = true;
  }
}
