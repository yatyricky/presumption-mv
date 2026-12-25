import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(APP_ROOT, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const AVATAR_PATH = path.join(WORKSPACE_ROOT, 'producer.webp');
const ALBUM_ART_PATH = path.join(WORKSPACE_ROOT, 'album_art.jpeg');

function parseArgs(argv) {
  const args = { track: '02-old-scar' };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--track' && argv[i + 1]) {
      args.track = argv[i + 1];
      i++;
    }
  }
  return args;
}

function toDataUri(filePath, mime) {
  const b64 = fs.readFileSync(filePath).toString('base64');
  return `data:${mime};base64,${b64}`;
}

const COVER_PRESETS = {
  '06-erised': {
    bgPath: path.join(APP_ROOT, 'public', 'tracks', '06-erised', 'slides', 'slide_05_mirror_dream.jpg'),
    outDir: path.join(WORKSPACE_ROOT, '06.ERISED'),
    filePrefix: 'ERISED-封面',
    kicker: 'TRACK 06 // DREAM POP',
    mainTitle: 'ERISED',
    reflectionTitle: 'DESIRE',
    subLeft: '厄里斯魔镜',
    subRight: '镜中人影在晃动',
    lyricLine: '原来我凝视的 · 从来就是我自己',
    accentColor: '#d8e6ff',
    goldColor: '#f4c97a',
    roseColor: '#d95f76',
    mode: 'erised',
  },
  '03-hard-currency': {
    bgPath: path.join(APP_ROOT, 'public', 'tracks', '03-hard-currency', 'slides', 'slide_06_chorus_fireworks.jpg'),
    outDir: path.join(WORKSPACE_ROOT, '03.硬通货'),
    filePrefix: '硬通货-封面',
    kicker: 'ORIGINAL MV · 122 BPM',
    mainTitle: '硬通货',
    subLeft: 'HARD CURRENCY',
    subRight: '今晚全花光',
    lyricLine: '明天的太阳未必给我排班 · 今晚的月亮只赊给现在',
    accentColor: '#00f0ff',
    goldColor: '#ffd166',
    roseColor: '#ff2e97',
    mode: 'hard-currency',
  },
  '08-answer': {
    bgPath: path.join(APP_ROOT, 'public', 'tracks', '08-answer', 'slides', 'slide_04_sunny_funk_coast.jpg'),
    outDir: path.join(WORKSPACE_ROOT, '08.答案'),
    filePrefix: '答案-封面',
    kicker: 'TRACK 08 // MANDARIN FUNK POP · 110 BPM',
    mainTitle: '答案',
    stampText: '墨迹还没干',
    subLeft: 'THE ANSWER',
    subRight: '沿途的笑脸 · 叠起来就是一辈子',
    lyricLine: '别许我满分的答案 · 走过的晴天叠起来就是答案',
    mode: 'answer',
  },
  '02-old-scar': {
    bgPath: path.join(APP_ROOT, 'public', 'tracks', '02-old-scar', 'slides', 'slide_08_cathedral_furnace_scar.jpg'),
    outDir: path.join(WORKSPACE_ROOT, '02.旧伤'),
    filePrefix: '旧伤-封面',
    kicker: 'TRACK 02 // DARK ALT-POP BALLAD · 76 BPM',
    mainTitle: '旧伤',
    stampText: '痛在老地方',
    subLeft: 'OLD SCAR',
    subRight: '我是一道旧伤 · 被自己反复地烫',
    lyricLine: '在意识反应过来之前 · 记忆早已替身体开了口',
    mode: 'old-scar',
  },
};

function buildErisedHtml({ width, height, variant, bgUri, avatarUri, albumArtUri, preset }) {
  const is43 = variant === '4x3';
  const padX = is43 ? 34 : 44;
  const padY = is43 ? 28 : 34;
  const heroTop = is43 ? 176 : 168;
  const titleSize = is43 ? 168 : 196;
  const reflSize = is43 ? 104 : 120;
  const cardTop = is43 ? 748 : 746;

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
    background: #060c1f;
    font-family: "Songti SC", "STSong", "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif;
    -webkit-font-smoothing: antialiased;
  }
  .stage {
    position: relative;
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
  }
  .bg {
    position: absolute;
    inset: 0;
    width: ${width}px;
    height: ${height}px;
    object-fit: cover;
    object-position: 50% 45%;
    filter: contrast(1.06) saturate(1.06) brightness(0.92);
  }
  .scrim {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(ellipse ${is43 ? '780px 520px' : '960px 560px'} at 50% 42%, rgba(6, 10, 28, 0.62) 0%, rgba(8, 14, 34, 0.34) 55%, rgba(6, 10, 28, 0.08) 100%),
      linear-gradient(180deg, rgba(4, 8, 22, 0.42) 0%, rgba(4, 8, 22, 0.08) 38%, rgba(4, 8, 22, 0.14) 68%, rgba(4, 8, 22, 0.68) 100%);
  }
  /* Thin gothic frame line */
  .frame {
    position: absolute;
    inset: ${is43 ? 22 : 24}px;
    border: 1px solid rgba(216, 230, 255, 0.24);
    pointer-events: none;
  }
  .frame::before {
    content: "";
    position: absolute;
    inset: 6px;
    border: 1px solid rgba(244, 201, 122, 0.14);
  }
  .watermark {
    position: absolute;
    top: ${is43 ? 34 : 30}px;
    right: ${is43 ? 38 : 38}px;
    height: 52px;
    padding: 0 20px;
    border-radius: 999px;
    background: linear-gradient(180deg, rgba(16, 22, 46, 0.68) 0%, rgba(6, 10, 24, 0.72) 100%);
    border: 1.5px solid rgba(225, 238, 255, 0.28);
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.18);
    backdrop-filter: blur(12px);
    display: flex;
    align-items: center;
    gap: 14px;
    font-family: "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  }
  .wm-brand {
    font-size: 21px;
    font-weight: 800;
    letter-spacing: 2px;
    color: rgba(244, 248, 255, 0.96);
  }
  .wm-divider {
    width: 1.5px;
    height: 22px;
    background: rgba(255, 255, 255, 0.34);
  }
  .wm-avatar-wrap {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    overflow: hidden;
    border: 1.8px solid rgba(225, 245, 255, 0.88);
    box-shadow: 0 0 10px rgba(216, 230, 255, 0.28);
    flex-shrink: 0;
  }
  .wm-avatar-wrap canvas {
    display: block;
    width: 36px;
    height: 36px;
  }
  .wm-name {
    font-size: 23px;
    font-weight: 800;
    color: rgba(248, 250, 255, 0.98);
    letter-spacing: 0.8px;
  }

  .spec-tl {
    position: absolute;
    top: ${padY + 12}px;
    left: ${padX + 14}px;
    font-family: "Segoe UI", "Montserrat", sans-serif;
    font-size: ${is43 ? 15 : 17}px;
    font-weight: 700;
    letter-spacing: 0.24em;
    color: rgba(220, 232, 255, 0.72);
  }

  /* Centered ethereal mirror hero */
  .hero {
    position: absolute;
    top: ${heroTop}px;
    left: 0;
    right: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .kicker {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    padding: 8px 26px;
    margin-bottom: 18px;
    border-radius: 999px;
    background: rgba(6, 12, 32, 0.62);
    border: 1.4px solid rgba(244, 201, 122, 0.6);
    box-shadow: 0 0 24px rgba(244, 201, 122, 0.18);
    font-family: "Segoe UI", "Montserrat", sans-serif;
    font-size: ${is43 ? 18 : 20}px;
    font-weight: 700;
    letter-spacing: 5px;
    color: #f6e7c4;
  }
  .main-title {
    font-size: ${titleSize}px;
    font-weight: 700;
    letter-spacing: ${is43 ? 28 : 38}px;
    padding-left: ${is43 ? 28 : 38}px;
    line-height: 1.02;
    background: linear-gradient(180deg, #ffffff 0%, #dbe8ff 56%, #f4d69c 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 0 38px rgba(216, 230, 255, 0.45)) drop-shadow(0 12px 30px rgba(0, 0, 0, 0.72));
  }
  .mirror-line {
    width: ${is43 ? 640 : 820}px;
    height: 2px;
    margin: 10px 0 6px;
    background: linear-gradient(90deg, rgba(244,201,122,0) 0%, rgba(244,201,122,0.88) 50%, rgba(244,201,122,0) 100%);
    box-shadow: 0 0 18px rgba(244, 201, 122, 0.48);
  }
  .reflection-title {
    font-size: ${reflSize}px;
    font-weight: 600;
    letter-spacing: ${is43 ? 24 : 34}px;
    padding-left: ${is43 ? 24 : 34}px;
    line-height: 0.96;
    transform: scaleY(-0.78);
    transform-origin: center top;
    margin-top: ${is43 ? 84 : 96}px;
    margin-bottom: -${is43 ? 28 : 32}px;
    background: linear-gradient(180deg, rgba(216, 230, 255, 0.02) 0%, rgba(165, 195, 255, 0.36) 65%, rgba(244, 201, 122, 0.52) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    filter: blur(0.6px);
  }
  .sub-line {
    margin-top: 8px;
    font-size: ${is43 ? 34 : 38}px;
    font-weight: 600;
    letter-spacing: 6px;
    color: #eef4ff;
    text-shadow: 0 2px 18px rgba(0, 0, 0, 0.9), 0 0 24px rgba(180, 208, 255, 0.35);
    display: flex;
    align-items: center;
    gap: 18px;
  }
  .sub-dot {
    color: #f4c97a;
    font-size: 26px;
  }

  /* Collectible bottom-center vinyl album card featuring 《臆断》 + album_art.jpeg */
  .album-card {
    position: absolute;
    left: 50%;
    top: ${cardTop}px;
    transform: translateX(-50%);
    padding: 16px 34px 16px 18px;
    display: inline-flex;
    align-items: center;
    gap: 22px;
    border-radius: 16px;
    background: linear-gradient(135deg, rgba(10, 14, 34, 0.84) 0%, rgba(24, 10, 24, 0.8) 100%);
    border: 1.5px solid rgba(217, 95, 118, 0.52);
    box-shadow:
      0 16px 40px rgba(0, 0, 0, 0.68),
      0 0 32px rgba(217, 95, 118, 0.22),
      inset 0 1px 0 rgba(244, 201, 122, 0.22);
    backdrop-filter: blur(14px);
  }
  .album-sleeve {
    position: relative;
    width: 158px;
    height: 122px;
    flex-shrink: 0;
  }
  .vinyl-disc {
    position: absolute;
    top: 5px;
    right: 0;
    width: 112px;
    height: 112px;
    border-radius: 50%;
    background:
      radial-gradient(circle at center, #0c0a12 0 12%, #e6c170 12.5% 15.5%, #a11b2a 16% 30%, #14141d 30.5% 32%, #09090e 32.5% 100%);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.72), inset 0 0 0 1.5px rgba(244, 201, 122, 0.28);
  }
  .album-art-img {
    position: relative;
    z-index: 2;
    width: 122px;
    height: 122px;
    object-fit: cover;
    border-radius: 9px;
    border: 1.8px solid rgba(244, 201, 122, 0.72);
    box-shadow: 0 6px 22px rgba(0, 0, 0, 0.72);
    filter: contrast(1.06) saturate(1.08);
  }
  .album-meta {
    display: flex;
    flex-direction: column;
    gap: 5px;
    font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
  }
  .album-kicker {
    font-family: "Segoe UI", "Montserrat", sans-serif;
    font-size: 15px;
    font-weight: 800;
    letter-spacing: 3px;
    color: #f49da8;
  }
  .album-title {
    font-family: "Songti SC", "STSong", "Noto Serif SC", "PingFang SC", serif;
    font-size: 46px;
    font-weight: 700;
    letter-spacing: 4px;
    line-height: 1.06;
    background: linear-gradient(180deg, #fffef8 0%, #f4d9a3 64%, #e29ca8 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    margin-left: -12px;
  }
  .album-lyric {
    font-size: 19px;
    font-weight: 500;
    letter-spacing: 2px;
    color: rgba(230, 238, 255, 0.86);
    white-space: nowrap;
  }
</style>
</head>
<body>
  <div class="stage">
    <img class="bg" src="${bgUri}" alt="" />
    <div class="scrim"></div>
    <div class="frame"></div>
    <div class="spec-tl">OFFICIAL LYRIC MV // ${is43 ? '4:3 EDITION' : '1080P 60FPS'}</div>

    <div class="watermark">
      <span class="wm-brand">NEFINITY</span>
      <span class="wm-divider"></span>
      <div class="wm-avatar-wrap"><canvas id="avatar-canvas" width="128" height="128"></canvas></div>
      <span class="wm-name">闻星</span>
    </div>

    <div class="hero">
      <div class="kicker">${preset.kicker}</div>
      <div class="main-title">${preset.mainTitle}</div>
      <div class="mirror-line"></div>
      <div class="reflection-title">${preset.reflectionTitle}</div>
      <div class="sub-line">
        <span>${preset.subLeft}</span>
        <span class="sub-dot">✦</span>
        <span>${preset.subRight}</span>
      </div>
    </div>

    <div class="album-card">
      <div class="album-sleeve">
        <div class="vinyl-disc"></div>
        <img class="album-art-img" src="${albumArtUri}" alt="臆断" />
      </div>
      <div class="album-meta">
        <div class="album-kicker">FROM THE ALBUM // 专辑</div>
        <div class="album-title">《臆断》</div>
        <div class="album-lyric">${preset.lyricLine}</div>
      </div>
    </div>
  </div>

  <script>
    window.__AVATAR_READY__ = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.getElementById('avatar-canvas');
        const ctx = c.getContext('2d');
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        const crop = iw * 0.64;
        const sx = iw * 0.185;
        const sy = Math.min(ih - crop, ih * 0.05);
        ctx.drawImage(img, sx, sy, crop, crop, 0, 0, 128, 128);
        resolve(true);
      };
      img.onerror = () => resolve(false);
      img.src = ${JSON.stringify(avatarUri)};
    });
  </script>
</body>
</html>`;
}

function buildAnswerHtml({ width, height, variant, bgUri, avatarUri, albumArtUri, preset }) {
  const is43 = variant === '4x3';
  const padX = is43 ? 34 : 44;
  const padY = is43 ? 28 : 34;
  const heroTop = is43 ? 168 : 154;
  const titleSize = is43 ? 174 : 196;
  const cardTop = is43 ? 818 : 806;

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
    background: #0b3152;
    font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .stage {
    position: relative;
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
  }
  .bg {
    position: absolute;
    inset: 0;
    width: ${width}px;
    height: ${height}px;
    object-fit: cover;
    object-position: ${is43 ? '56% 56%' : '50% 54%'};
    filter: contrast(1.04) saturate(1.08);
  }
  /* Bright City-Pop readability scrim preserving cobalt vibrancy */
  .scrim {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(180deg, rgba(8, 38, 72, 0.36) 0%, rgba(8, 38, 72, 0.14) 36%, rgba(12, 42, 74, 0.04) 60%, rgba(8, 28, 52, 0.38) 100%);
  }
  .frame {
    position: absolute;
    inset: ${is43 ? 20 : 22}px;
    border: 1.5px solid rgba(255, 252, 244, 0.78);
    pointer-events: none;
  }
  .frame::before {
    content: "";
    position: absolute;
    inset: 6px;
    border: 1px solid rgba(255, 252, 244, 0.36);
  }
  .spec-tl {
    position: absolute;
    top: ${padY + 10}px;
    left: ${padX + 12}px;
    font-family: "Segoe UI", "Montserrat", sans-serif;
    font-size: ${is43 ? 14 : 16}px;
    font-weight: 800;
    letter-spacing: 0.22em;
    color: rgba(255, 253, 247, 0.92);
    text-shadow: 0 2px 10px rgba(8, 30, 56, 0.65);
  }
  .watermark {
    position: absolute;
    top: ${is43 ? 30 : 28}px;
    right: 34px;
    height: 52px;
    padding: 0 20px;
    border-radius: 999px;
    background: rgba(8, 12, 26, 0.58);
    border: 1.5px solid rgba(255, 255, 255, 0.28);
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.16);
    backdrop-filter: blur(12px);
    display: flex;
    align-items: center;
    gap: 14px;
    font-family: "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  }
  .wm-brand {
    font-size: 21px;
    font-weight: 800;
    letter-spacing: 2px;
    color: rgba(244, 248, 255, 0.96);
  }
  .wm-divider {
    width: 1.5px;
    height: 22px;
    background: rgba(255, 255, 255, 0.34);
  }
  .wm-avatar-wrap {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    overflow: hidden;
    border: 1.8px solid rgba(225, 245, 255, 0.88);
    flex-shrink: 0;
  }
  .wm-avatar-wrap canvas {
    display: block;
    width: 36px;
    height: 36px;
  }
  .wm-name {
    font-size: 23px;
    font-weight: 800;
    color: rgba(248, 250, 255, 0.98);
    letter-spacing: 0.8px;
  }

  .hero {
    position: absolute;
    top: ${heroTop}px;
    left: 0;
    right: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .kicker {
    display: inline-flex;
    align-items: center;
    padding: 8px 26px;
    margin-bottom: 18px;
    border-radius: 999px;
    background: rgba(255, 251, 242, 0.92);
    border: 2px solid #FF6B35;
    box-shadow: 0 6px 20px rgba(11, 49, 82, 0.3);
    font-family: "Segoe UI", "Montserrat", sans-serif;
    font-size: ${is43 ? 17 : 19}px;
    font-weight: 800;
    letter-spacing: 4px;
    color: #0B3152;
  }
  .title-wrap {
    position: relative;
    display: inline-block;
  }
  .main-title {
    font-family: "Songti SC", "STSong", "Noto Serif SC", "PingFang SC", serif;
    font-size: ${titleSize}px;
    font-weight: 900;
    letter-spacing: ${is43 ? 38 : 54}px;
    padding-left: ${is43 ? 38 : 54}px;
    line-height: 1.02;
    color: #FFFDF7;
    text-shadow:
      6px 8px 0 #0B3152,
      11px 14px 0 #FF6B35,
      0 18px 40px rgba(8, 30, 56, 0.45);
  }
  .ink-stamp {
    position: absolute;
    top: ${is43 ? 2 : 6}px;
    right: ${is43 ? -128 : -148}px;
    padding: 8px 18px;
    border-radius: 10px;
    background: #FF5A36;
    border: 3px solid #FFFDF5;
    box-shadow: 0 6px 18px rgba(11, 49, 82, 0.4);
    transform: rotate(-7deg);
    font-size: ${is43 ? 22 : 25}px;
    font-weight: 900;
    letter-spacing: 3px;
    color: #FFFDF5;
    white-space: nowrap;
  }
  .pen-rule {
    width: ${is43 ? 580 : 760}px;
    height: 4px;
    margin: 18px 0 16px;
    border-radius: 99px;
    background: linear-gradient(90deg, rgba(255,214,102,0) 0%, #FFD166 22%, #FFFDF5 50%, #FF6B35 78%, rgba(255,107,53,0) 100%);
    box-shadow: 0 2px 14px rgba(11, 49, 82, 0.4);
  }
  .sub-line {
    font-size: ${is43 ? 28 : 34}px;
    font-weight: 700;
    letter-spacing: 5px;
    color: #FFFDF7;
    text-shadow: 0 3px 16px rgba(8, 30, 56, 0.78);
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .sub-dot {
    color: #FFD166;
    font-size: 24px;
  }

  /* Tactile Cream-Cotton Collector's 45-RPM Vinyl Obi Card */
  .album-card {
    position: absolute;
    left: ${is43 ? 52 : 74}px;
    top: ${cardTop}px;
    padding: 16px ${is43 ? 28 : 38}px 16px 24px;
    display: inline-flex;
    align-items: center;
    gap: 24px;
    border-radius: 14px;
    background: rgba(255, 251, 242, 0.94);
    border: 1.5px solid rgba(11, 49, 82, 0.22);
    border-left: 12px solid #E11D48;
    box-shadow:
      0 18px 42px rgba(8, 28, 52, 0.46),
      0 2px 0 rgba(255, 255, 255, 0.8) inset;
    backdrop-filter: blur(10px);
  }
  .album-sleeve {
    position: relative;
    width: 158px;
    height: 118px;
    flex-shrink: 0;
  }
  .vinyl-disc {
    position: absolute;
    top: 4px;
    right: 0;
    width: 110px;
    height: 110px;
    border-radius: 50%;
    background:
      radial-gradient(circle at center, #FFFDF5 0 9%, #FF6B35 9.5% 27%, #14141d 27.5% 29.5%, #09090e 30% 100%);
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
  }
  .album-art-img {
    position: relative;
    z-index: 2;
    width: 118px;
    height: 118px;
    object-fit: cover;
    border-radius: 7px;
    border: 2px solid #0F172A;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
  }
  .album-meta {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .album-kicker {
    font-family: "Segoe UI", "Montserrat", sans-serif;
    font-size: ${is43 ? 13 : 14}px;
    font-weight: 800;
    letter-spacing: 3px;
    color: #D9483B;
  }
  .album-title {
    font-family: "Songti SC", "STSong", "Noto Serif SC", "PingFang SC", serif;
    font-size: ${is43 ? 42 : 46}px;
    font-weight: 900;
    letter-spacing: 4px;
    line-height: 1.06;
    color: #0F172A;
    margin-left: -12px;
  }
  .album-lyric {
    font-size: ${is43 ? 17 : 19}px;
    font-weight: 600;
    letter-spacing: 1.5px;
    color: #334155;
    white-space: nowrap;
  }
</style>
</head>
<body>
  <div class="stage">
    <img class="bg" src="${bgUri}" alt="" />
    <div class="scrim"></div>
    <div class="frame"></div>
    <div class="spec-tl">OFFICIAL LYRIC MV // ${is43 ? '4:3 EDITION' : '1080P 60FPS'}</div>

    <div class="watermark">
      <span class="wm-brand">NEFINITY</span>
      <span class="wm-divider"></span>
      <div class="wm-avatar-wrap"><canvas id="avatar-canvas" width="128" height="128"></canvas></div>
      <span class="wm-name">闻星</span>
    </div>

    <div class="hero">
      <div class="kicker">${preset.kicker}</div>
      <div class="title-wrap">
        <div class="main-title">${preset.mainTitle}</div>
        <div class="ink-stamp">${preset.stampText}</div>
      </div>
      <div class="pen-rule"></div>
      <div class="sub-line">
        <span>${preset.subLeft}</span>
        <span class="sub-dot">✦</span>
        <span>${preset.subRight}</span>
      </div>
    </div>

    <div class="album-card">
      <div class="album-sleeve">
        <div class="vinyl-disc"></div>
        <img class="album-art-img" src="${albumArtUri}" alt="臆断" />
      </div>
      <div class="album-meta">
        <div class="album-kicker">FROM THE CONCEPT ALBUM // 概念专辑</div>
        <div class="album-title">《臆断》</div>
        <div class="album-lyric">${preset.lyricLine}</div>
      </div>
    </div>
  </div>

  <script>
    window.__AVATAR_READY__ = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.getElementById('avatar-canvas');
        const ctx = c.getContext('2d');
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        const crop = iw * 0.64;
        const sx = iw * 0.185;
        const sy = Math.min(ih - crop, ih * 0.05);
        ctx.drawImage(img, sx, sy, crop, crop, 0, 0, 128, 128);
        resolve(true);
      };
      img.onerror = () => resolve(false);
      img.src = ${JSON.stringify(avatarUri)};
    });
  </script>
</body>
</html>`;
}

function buildOldScarHtml({ width, height, variant, bgUri, avatarUri, albumArtUri, preset }) {
  const is43 = variant === '4x3';
  const padX = is43 ? 34 : 44;
  const padY = is43 ? 28 : 34;
  const heroTop = is43 ? 174 : 162;
  const titleSize = is43 ? 176 : 202;
  const cardTop = is43 ? 814 : 804;

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
    background: #070508;
    font-family: "Songti SC", "STSong", "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif;
    -webkit-font-smoothing: antialiased;
  }
  .stage { position: relative; width: ${width}px; height: ${height}px; overflow: hidden; }
  .bg {
    position: absolute;
    inset: 0;
    width: ${width}px;
    height: ${height}px;
    object-fit: cover;
    object-position: ${is43 ? '50% 50%' : '50% 48%'};
    filter: contrast(1.08) saturate(1.08) brightness(0.9);
  }
  .scrim {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(ellipse ${is43 ? '780px 520px' : '980px 540px'} at 50% 40%, rgba(8, 5, 8, 0.56) 0%, rgba(8, 5, 8, 0.22) 56%, rgba(6, 4, 6, 0.08) 100%),
      linear-gradient(180deg, rgba(6, 4, 7, 0.52) 0%, rgba(6, 4, 7, 0.08) 38%, rgba(6, 4, 7, 0.14) 68%, rgba(5, 4, 6, 0.62) 100%);
  }
  .frame {
    position: absolute;
    inset: ${is43 ? 20 : 22}px;
    border: 1px solid rgba(251, 191, 36, 0.42);
    pointer-events: none;
  }
  .frame::before {
    content: "";
    position: absolute;
    inset: 6px;
    border: 1px solid rgba(220, 38, 38, 0.28);
  }
  .spec-tl {
    position: absolute;
    top: ${padY + 10}px;
    left: ${padX + 12}px;
    font-family: "Segoe UI", "Montserrat", sans-serif;
    font-size: ${is43 ? 14 : 16}px;
    font-weight: 700;
    letter-spacing: 0.24em;
    color: rgba(254, 243, 199, 0.78);
    text-shadow: 0 2px 12px rgba(0, 0, 0, 0.85);
  }
  .watermark {
    position: absolute;
    top: ${is43 ? 30 : 28}px;
    right: 34px;
    height: 52px;
    padding: 0 20px;
    border-radius: 999px;
    background: rgba(8, 12, 26, 0.58);
    border: 1.5px solid rgba(255, 255, 255, 0.26);
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(12px);
    display: flex;
    align-items: center;
    gap: 14px;
    font-family: "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  }
  .wm-brand { font-size: 21px; font-weight: 800; letter-spacing: 2px; color: rgba(244, 248, 255, 0.96); }
  .wm-divider { width: 1.5px; height: 22px; background: rgba(255, 255, 255, 0.34); }
  .wm-avatar-wrap {
    width: 36px; height: 36px; border-radius: 50%; overflow: hidden;
    border: 1.8px solid rgba(225, 245, 255, 0.88); flex-shrink: 0;
  }
  .wm-avatar-wrap canvas { display: block; width: 36px; height: 36px; }
  .wm-name { font-size: 23px; font-weight: 800; color: rgba(248, 250, 255, 0.98); letter-spacing: 0.8px; }

  .hero {
    position: absolute;
    top: ${heroTop}px;
    left: 0;
    right: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .kicker {
    display: inline-flex;
    align-items: center;
    padding: 8px 26px;
    margin-bottom: 18px;
    border-radius: 999px;
    background: rgba(12, 8, 12, 0.72);
    border: 1.5px solid rgba(251, 191, 36, 0.72);
    box-shadow: 0 0 24px rgba(220, 38, 38, 0.25);
    font-family: "Segoe UI", "Montserrat", sans-serif;
    font-size: ${is43 ? 16 : 18}px;
    font-weight: 700;
    letter-spacing: 4px;
    color: #FDE68A;
  }
  .title-wrap { position: relative; display: inline-block; }
  .main-title {
    font-size: ${titleSize}px;
    font-weight: 900;
    letter-spacing: ${is43 ? 40 : 56}px;
    padding-left: ${is43 ? 40 : 56}px;
    line-height: 1.02;
    background: linear-gradient(180deg, #FFFDF7 0%, #FDE68A 58%, #D97706 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 6px 0 #090609) drop-shadow(0 0 38px rgba(220, 38, 38, 0.55));
  }
  .seal-stamp {
    position: absolute;
    top: ${is43 ? 8 : 14}px;
    right: ${is43 ? -128 : -148}px;
    padding: 8px 18px;
    border-radius: 6px;
    background: rgba(153, 27, 27, 0.92);
    border: 2px solid #FBBF24;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.65);
    transform: rotate(-6deg);
    font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
    font-size: ${is43 ? 21 : 24}px;
    font-weight: 800;
    letter-spacing: 3px;
    color: #FEF3C7;
    white-space: nowrap;
  }
  .gold-rule {
    width: ${is43 ? 580 : 760}px;
    height: 2.5px;
    margin: 18px 0 16px;
    background: linear-gradient(90deg, rgba(251,191,36,0) 0%, #DC2626 24%, #FFFBEB 50%, #FBBF24 76%, rgba(251,191,36,0) 100%);
    box-shadow: 0 0 18px rgba(251, 191, 36, 0.5);
  }
  .sub-line {
    font-size: ${is43 ? 28 : 34}px;
    font-weight: 600;
    letter-spacing: 6px;
    color: #FEF3C7;
    text-shadow: 0 3px 18px rgba(0, 0, 0, 0.92), 0 0 24px rgba(220, 38, 38, 0.35);
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .sub-dot { color: #EF4444; font-size: 24px; }

  .album-card {
    position: absolute;
    ${is43 ? 'left: 50%; transform: translateX(-50%);' : 'left: 74px;'}
    top: ${cardTop}px;
    padding: 16px ${is43 ? 32 : 40}px 16px 24px;
    display: inline-flex;
    align-items: center;
    gap: 24px;
    border-radius: 12px;
    background: rgba(10, 8, 12, 0.88);
    border: 1.5px solid rgba(251, 191, 36, 0.55);
    border-left: 10px solid #DC2626;
    box-shadow:
      0 18px 46px rgba(0, 0, 0, 0.78),
      0 0 28px rgba(220, 38, 38, 0.2);
    backdrop-filter: blur(12px);
  }
  .album-sleeve { position: relative; width: 158px; height: 120px; flex-shrink: 0; }
  .vinyl-disc {
    position: absolute;
    top: 5px;
    right: 0;
    width: 110px;
    height: 110px;
    border-radius: 50%;
    background:
      radial-gradient(circle at center, #0c0a0d 0 11%, #FBBF24 11.5% 15%, #991B1B 15.5% 28%, #151015 28.5% 32%, #080608 32.5% 100%);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.75);
  }
  .album-art-img {
    position: relative;
    z-index: 2;
    width: 120px;
    height: 120px;
    object-fit: cover;
    border-radius: 7px;
    border: 1.8px solid rgba(251, 191, 36, 0.75);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.75);
  }
  .album-meta { display: flex; flex-direction: column; gap: 5px; }
  .album-kicker {
    font-family: "Segoe UI", "Montserrat", sans-serif;
    font-size: ${is43 ? 13 : 14}px;
    font-weight: 800;
    letter-spacing: 3px;
    color: #F87171;
  }
  .album-title {
    font-size: ${is43 ? 42 : 46}px;
    font-weight: 900;
    letter-spacing: 4px;
    line-height: 1.06;
    background: linear-gradient(180deg, #FFFDF7 0%, #FDE68A 68%, #D97706 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    margin-left: -12px;
  }
  .album-lyric {
    font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
    font-size: ${is43 ? 17 : 19}px;
    font-weight: 500;
    letter-spacing: 1.5px;
    color: rgba(241, 245, 249, 0.86);
    white-space: nowrap;
  }
</style>
</head>
<body>
  <div class="stage">
    <img class="bg" src="${bgUri}" alt="" />
    <div class="scrim"></div>
    <div class="frame"></div>
    <div class="spec-tl">OFFICIAL LYRIC MV // ${is43 ? '4:3 EDITION' : '1080P 60FPS'}</div>

    <div class="watermark">
      <span class="wm-brand">NEFINITY</span>
      <span class="wm-divider"></span>
      <div class="wm-avatar-wrap"><canvas id="avatar-canvas" width="128" height="128"></canvas></div>
      <span class="wm-name">闻星</span>
    </div>

    <div class="hero">
      <div class="kicker">${preset.kicker}</div>
      <div class="title-wrap">
        <div class="main-title">${preset.mainTitle}</div>
        <div class="seal-stamp">${preset.stampText}</div>
      </div>
      <div class="gold-rule"></div>
      <div class="sub-line">
        <span>${preset.subLeft}</span>
        <span class="sub-dot">✦</span>
        <span>${preset.subRight}</span>
      </div>
    </div>

    <div class="album-card">
      <div class="album-sleeve">
        <div class="vinyl-disc"></div>
        <img class="album-art-img" src="${albumArtUri}" alt="臆断" />
      </div>
      <div class="album-meta">
        <div class="album-kicker">FROM THE CONCEPT ALBUM // 概念专辑</div>
        <div class="album-title">《臆断》</div>
        <div class="album-lyric">${preset.lyricLine}</div>
      </div>
    </div>
  </div>

  <script>
    window.__AVATAR_READY__ = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.getElementById('avatar-canvas');
        const ctx = c.getContext('2d');
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        const crop = iw * 0.64;
        const sx = iw * 0.185;
        const sy = Math.min(ih - crop, ih * 0.05);
        ctx.drawImage(img, sx, sy, crop, crop, 0, 0, 128, 128);
        resolve(true);
      };
      img.onerror = () => resolve(false);
      img.src = ${JSON.stringify(avatarUri)};
    });
  </script>
</body>
</html>`;
}

async function renderVariant(browser, preset, cfg, uris) {
  const outPng = path.join(preset.outDir, `${preset.filePrefix}-${cfg.variant}.png`);
  const outJpg = path.join(preset.outDir, `${preset.filePrefix}-${cfg.variant}.jpg`);
  const page = await browser.newPage({
    viewport: { width: cfg.width, height: cfg.height },
    deviceScaleFactor: 1,
  });
  try {
    const html = preset.mode === 'answer'
      ? buildAnswerHtml({ ...cfg, ...uris, preset })
      : preset.mode === 'old-scar'
        ? buildOldScarHtml({ ...cfg, ...uris, preset })
        : buildErisedHtml({ ...cfg, ...uris, preset });
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(async () => {
      await window.__AVATAR_READY__;
      await document.fonts.ready;
    });
    await page.waitForTimeout(200);
    await page.screenshot({ path: outPng, type: 'png' });
    await page.screenshot({ path: outJpg, type: 'jpeg', quality: 94 });
  } finally {
    await page.close();
  }
  const pngMb = (fs.statSync(outPng).size / 1024 / 1024).toFixed(2);
  const jpgMb = (fs.statSync(outJpg).size / 1024 / 1024).toFixed(2);
  console.log(`[${cfg.variant}] ${cfg.width}x${cfg.height} PNG: ${outPng} (${pngMb} MB)`);
  console.log(`[${cfg.variant}] ${cfg.width}x${cfg.height} JPG: ${outJpg} (${jpgMb} MB)`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const preset = COVER_PRESETS[args.track];
  if (!preset) {
    throw new Error(`Unknown track preset "${args.track}".`);
  }
  if (!fs.existsSync(preset.bgPath)) {
    throw new Error(`Cover background image missing: ${preset.bgPath}`);
  }
  fs.mkdirSync(preset.outDir, { recursive: true });
  const uris = {
    bgUri: toDataUri(preset.bgPath, 'image/jpeg'),
    avatarUri: toDataUri(AVATAR_PATH, 'image/webp'),
    albumArtUri: toDataUri(ALBUM_ART_PATH, 'image/jpeg'),
  };

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  try {
    await renderVariant(browser, preset, { width: 1920, height: 1080, variant: '16x9' }, uris);
    await renderVariant(browser, preset, { width: 1440, height: 1080, variant: '4x3' }, uris);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
