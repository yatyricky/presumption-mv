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
  '07-erised': {
    bgPath: path.join(APP_ROOT, 'public', 'tracks', '07-erised', 'slides', 'slide_05_mirror_dream.jpg'),
    outDir: path.join(WORKSPACE_ROOT, '07.ERISED'),
    filePrefix: 'ERISED-封面',
    kicker: 'TRACK 07 // DREAM POP',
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
  '05-overfitting': {
    bgPath: path.join(APP_ROOT, 'public', 'tracks', '05-overfitting', 'cover_bg.jpg'),
    outDir: path.join(WORKSPACE_ROOT, '05.过拟合'),
    filePrefix: '过拟合-封面',
    kicker: 'TRACK 05 // PSYCHEDELIC ELECTRONICA · 118 BPM',
    mainTitle: '过拟合',
    stampText: 'LOSS → 0',
    subLeft: 'OVERFITTING',
    subRight: '越迭代 · 越像你',
    lyricLine: '你是我的不动点 · 迭代一千次 还是你',
    mode: 'overfitting',
  },
  'album': {
    bgPath: path.join(APP_ROOT, 'public', 'shared', 'album_cover_bg_16x9.jpg'),
    outDir: WORKSPACE_ROOT,
    filePrefix: '臆断-专辑封面',
    variants: ['16x9'],
    mode: 'album',
  },
  '06-busuanzi': {
    bgPath: path.join(APP_ROOT, 'public', 'tracks', '06-busuanzi', 'cover_bg.jpg'),
    outDir: path.join(WORKSPACE_ROOT, '06.卜算子·无端'),
    filePrefix: '卜算子·无端-封面',
    kicker: 'TRACK 06 // NEO-CHINESE BALLAD · 68 BPM',
    mainTitle: '卜算子·无端',
    stampText: '无端',
    subLeft: '留得三分未满月',
    subRight: '照影两清绝',
    lyricLine: '且作人间过路客 · 莫教惊鸿瞥',
    mode: 'busuanzi',
  },
  '01-heretic': {
    bgPath: path.join(APP_ROOT, 'public', 'tracks', '01-heretic', 'cover_bg.jpg'),
    outDir: path.join(WORKSPACE_ROOT, '01.异端'),
    filePrefix: '异端-封面',
    kicker: 'TRACK 01 // DARK GOTHIC WALTZ · 3/4',
    mainTitle: '异端',
    subEn: 'HERETIC',
    quote: '跳到太阳都下坠 · 烧到天堂化成灰',
    mode: 'heretic',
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

function buildOverfittingHtml({ width, height, variant, bgUri, avatarUri, albumArtUri, preset }) {
  const is43 = variant === '4x3';

  if (!is43) {
    // 16:9 Widescreen — Asymmetric Editorial Sci-Fi Poster over GPU Gargantua Black Hole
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
    background: #03040A;
    font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .stage { position: relative; width: ${width}px; height: ${height}px; overflow: hidden; background: #03040A; }
  .bg-glow {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(ellipse 900px 680px at 14% 38%, rgba(14, 116, 144, 0.16) 0%, rgba(3, 4, 10, 0) 70%),
      radial-gradient(ellipse 760px 560px at 88% 80%, rgba(255, 46, 147, 0.14) 0%, rgba(3, 4, 10, 0) 72%);
  }
  .bg-dots {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(103, 232, 249, 0.18) 1px, transparent 1px);
    background-size: 32px 32px;
    -webkit-mask-image: linear-gradient(90deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.28) 38%, transparent 62%);
    pointer-events: none;
  }
  .bg {
    position: absolute;
    top: -12px;
    left: 265px;
    width: 1920px;
    height: 1080px;
    object-fit: cover;
    object-position: 50% 50%;
    transform: scale(1.16);
    transform-origin: 50% 50%;
    filter: contrast(1.06) saturate(1.10) brightness(1.02);
    -webkit-mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.16) 9%, rgba(0,0,0,0.82) 24%, #000 36%, #000 100%);
  }
  .scrim {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, rgba(3, 4, 10, 0.90) 0%, rgba(3, 4, 10, 0.72) 28%, rgba(3, 4, 10, 0.24) 48%, rgba(3, 4, 10, 0.04) 68%, rgba(3, 4, 10, 0.28) 100%),
      linear-gradient(180deg, rgba(3, 4, 10, 0.44) 0%, rgba(3, 4, 10, 0.0) 18%, rgba(3, 4, 10, 0.0) 78%, rgba(3, 4, 10, 0.56) 100%);
    pointer-events: none;
  }
  .scanlines {
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(180deg, rgba(34, 211, 238, 0.022) 0px, rgba(34, 211, 238, 0.022) 1px, transparent 1px, transparent 4px);
    pointer-events: none;
  }
  .frame {
    position: absolute;
    inset: 22px;
    border: 1px solid rgba(34, 211, 238, 0.34);
    pointer-events: none;
  }
  .frame::before {
    content: "";
    position: absolute;
    inset: 6px;
    border: 1px solid rgba(255, 46, 147, 0.20);
  }
  .reticle { position: absolute; width: 26px; height: 26px; pointer-events: none; }
  .reticle.tl { top: 18px; left: 18px; border-top: 2.5px solid #22D3EE; border-left: 2.5px solid #22D3EE; }
  .reticle.tr { top: 18px; right: 18px; border-top: 2.5px solid #FF2E93; border-right: 2.5px solid #FF2E93; }
  .reticle.bl { bottom: 18px; left: 18px; border-bottom: 2.5px solid #FF2E93; border-left: 2.5px solid #FF2E93; }
  .reticle.br { bottom: 18px; right: 18px; border-bottom: 2.5px solid #22D3EE; border-right: 2.5px solid #22D3EE; }

  .spec-tl {
    position: absolute;
    top: 40px;
    left: 52px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-family: "Consolas", "Segoe UI", monospace;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.18em;
    color: rgba(103, 232, 249, 0.90);
    text-shadow: 0 2px 12px rgba(0, 0, 0, 0.9);
  }
  .spec-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #22D3EE;
    box-shadow: 0 0 12px #22D3EE;
  }

  .watermark {
    position: absolute;
    top: 26px;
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
  }
  .wm-brand { font-size: 21px; font-weight: 800; letter-spacing: 2px; color: rgba(244, 248, 255, 0.96); }
  .wm-divider { width: 1.5px; height: 22px; background: rgba(255, 255, 255, 0.34); }
  .wm-avatar-wrap {
    width: 36px; height: 36px; border-radius: 50%; overflow: hidden;
    border: 1.8px solid rgba(225, 245, 255, 0.88); flex-shrink: 0;
  }
  .wm-avatar-wrap canvas { display: block; width: 36px; height: 36px; }
  .wm-name { font-size: 23px; font-weight: 800; color: rgba(248, 250, 255, 0.98); letter-spacing: 0.8px; }

  /* Left editorial hero stack */
  .hero {
    position: absolute;
    left: 78px;
    top: 210px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
  .kicker {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 8px 20px;
    margin-bottom: 22px;
    border-radius: 6px;
    background: rgba(6, 12, 26, 0.82);
    border: 1.5px solid rgba(34, 211, 238, 0.72);
    box-shadow: 0 0 24px rgba(34, 211, 238, 0.22);
    font-family: "Consolas", "Segoe UI", monospace;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 3px;
    color: #67E8F9;
  }
  .title-row {
    position: relative;
    display: flex;
    align-items: center;
    gap: 20px;
  }
  .root-sigil {
    font-family: "Consolas", "Cascadia Mono", monospace;
    font-size: 158px;
    font-weight: 900;
    line-height: 0.95;
    color: #FF2E93;
    text-shadow:
      0 0 28px rgba(255, 46, 147, 0.72),
      -3px 0 0 rgba(34, 211, 238, 0.6),
      0 10px 30px rgba(0, 0, 0, 0.88);
    transform: translateY(-4px);
  }
  .main-title {
    font-size: 186px;
    font-weight: 900;
    letter-spacing: 14px;
    line-height: 1.0;
    color: #F8FAFC;
    text-shadow:
      -5px 0 0 rgba(34, 211, 238, 0.76),
      5px 0 0 rgba(255, 46, 147, 0.76),
      0 14px 44px rgba(0, 0, 0, 0.90),
      0 0 42px rgba(255, 46, 147, 0.28);
  }
  .loss-badge {
    position: absolute;
    top: -12px;
    right: -138px;
    padding: 7px 16px;
    border-radius: 6px;
    background: rgba(255, 46, 147, 0.22);
    border: 2px solid #FF2E93;
    box-shadow: 0 8px 26px rgba(255, 46, 147, 0.36);
    transform: rotate(-5deg);
    font-family: "Consolas", "Cascadia Mono", monospace;
    font-size: 20px;
    font-weight: 800;
    letter-spacing: 2px;
    color: #FFF1F2;
    white-space: nowrap;
  }
  .axis-rule {
    width: 680px;
    height: 3px;
    margin: 26px 0 20px;
    background: linear-gradient(90deg, #22D3EE 0%, #F8FAFC 42%, #FF2E93 80%, rgba(255, 46, 147, 0) 100%);
    box-shadow: 0 0 18px rgba(34, 211, 238, 0.42);
  }
  .sub-line {
    font-size: 32px;
    font-weight: 700;
    letter-spacing: 5px;
    color: #F1F5F9;
    text-shadow: 0 3px 18px rgba(0, 0, 0, 0.94), 0 0 20px rgba(34, 211, 238, 0.26);
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .sub-en {
    font-family: "Segoe UI", "Montserrat", sans-serif;
    letter-spacing: 6px;
    color: #E2E8F0;
  }
  .sub-dot { color: #FF2E93; font-size: 22px; }
  .eq-line {
    margin-top: 16px;
    font-family: "Consolas", "Cascadia Mono", monospace;
    font-size: 18px;
    font-weight: 600;
    letter-spacing: 1.5px;
    color: rgba(103, 232, 249, 0.78);
    text-shadow: 0 2px 12px rgba(0, 0, 0, 0.9);
  }

  /* Bottom-left collectible vinyl album card */
  .album-card {
    position: absolute;
    left: 78px;
    bottom: 72px;
    padding: 16px 38px 16px 22px;
    display: inline-flex;
    align-items: center;
    gap: 24px;
    border-radius: 10px;
    background: rgba(6, 10, 22, 0.86);
    border: 1.5px solid rgba(34, 211, 238, 0.52);
    border-left: 7px solid #FF2E93;
    box-shadow:
      0 18px 46px rgba(0, 0, 0, 0.84),
      0 0 28px rgba(34, 211, 238, 0.14);
    backdrop-filter: blur(14px);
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
      radial-gradient(circle at center, #05070e 0 12%, #22D3EE 12.5% 16%, #FF2E93 16.5% 26%, #0c1322 26.5% 31%, #05070e 31.5% 100%);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.78);
  }
  .album-art-img {
    position: relative;
    z-index: 2;
    width: 120px;
    height: 120px;
    object-fit: cover;
    border-radius: 7px;
    border: 1.8px solid rgba(34, 211, 238, 0.78);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.75);
  }
  .album-meta { display: flex; flex-direction: column; gap: 5px; }
  .album-kicker {
    font-family: "Consolas", "Segoe UI", monospace;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 2.5px;
    color: #22D3EE;
  }
  .album-title {
    font-size: 46px;
    font-weight: 900;
    letter-spacing: 4px;
    line-height: 1.06;
    color: #F8FAFC;
    text-shadow: -2px 0 0 rgba(34, 211, 238, 0.65), 2px 0 0 rgba(255, 46, 147, 0.65);
    margin-left: -12px;
  }
  .album-lyric {
    font-size: 18px;
    font-weight: 500;
    letter-spacing: 1.5px;
    color: rgba(226, 232, 240, 0.88);
    white-space: nowrap;
  }

  /* Bottom-right compact code telemetry card */
  .code-card {
    position: absolute;
    right: 54px;
    bottom: 56px;
    width: 392px;
    border-radius: 10px;
    overflow: hidden;
    background: rgba(5, 10, 22, 0.78);
    border: 1.4px solid rgba(34, 211, 238, 0.48);
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.78), 0 0 24px rgba(255, 46, 147, 0.14);
    backdrop-filter: blur(12px);
    font-family: "Consolas", "Cascadia Mono", monospace;
  }
  .code-head {
    height: 36px;
    padding: 0 14px;
    background: rgba(34, 211, 238, 0.12);
    border-bottom: 1px solid rgba(34, 211, 238, 0.28);
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 13px;
    font-weight: 700;
    color: #67E8F9;
  }
  .cd { width: 8px; height: 8px; border-radius: 50%; }
  .cd.r { background: #FF2E93; }
  .cd.c { background: #22D3EE; }
  .cd.v { background: #E879F9; }
  .code-title { margin-left: 6px; letter-spacing: 0.5px; }
  .code-body { padding: 12px 16px 14px; display: flex; flex-direction: column; gap: 7px; font-size: 14px; line-height: 1.3; }
  .cl { display: flex; align-items: center; gap: 12px; color: #E2E8F0; }
  .cl.active {
    background: rgba(255, 46, 147, 0.16);
    margin: 0 -16px;
    padding: 4px 16px;
    border-left: 3px solid #FF2E93;
  }
  .ln { color: #475569; font-size: 12px; width: 18px; }
  .kw { color: #22D3EE; }
  .pk { color: #FF2E93; font-weight: 700; }
</style>
</head>
<body>
  <div class="stage">
    <div class="bg-glow"></div>
    <img class="bg" src="${bgUri}" alt="" />
    <div class="bg-dots"></div>
    <div class="scrim"></div>
    <div class="scanlines"></div>
    <div class="frame"></div>
    <div class="reticle tl"></div>
    <div class="reticle tr"></div>
    <div class="reticle bl"></div>
    <div class="reticle br"></div>

    <div class="spec-tl">
      <span class="spec-dot"></span>
      <span>$ OVERFITTING // TRACK 05 · 118 BPM · ACID 303</span>
    </div>

    <div class="watermark">
      <span class="wm-brand">NEFINITY</span>
      <span class="wm-divider"></span>
      <div class="wm-avatar-wrap"><canvas id="avatar-canvas" width="128" height="128"></canvas></div>
      <span class="wm-name">闻星</span>
    </div>

    <div class="hero">
      <div class="kicker">PSYCHEDELIC ELECTRONICA · 118 BPM</div>
      <div class="title-row">
        <span class="root-sigil">#</span>
        <span class="main-title">${preset.mainTitle}</span>
        <span class="loss-badge">${preset.stampText}</span>
      </div>
      <div class="axis-rule"></div>
      <div class="sub-line">
        <span class="sub-en">${preset.subLeft}</span>
        <span class="sub-dot">◆</span>
        <span>${preset.subRight}</span>
      </div>
      <div class="eq-line">lim(t → ∞) WILL(U) == YOU   //   f¹⁰⁰⁰(x₀) = x*</div>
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

    <div class="code-card">
      <div class="code-head">
        <span class="cd r"></span><span class="cd c"></span><span class="cd v"></span>
        <span class="code-title">$ singularity.py</span>
      </div>
      <div class="code-body">
        <div class="cl"><span class="ln">01</span><span><span class="kw">r_s</span> = 2 * G * M / c²</span></div>
        <div class="cl"><span class="ln">02</span><span>curvature *= <span class="kw">exp</span>(gen)</span></div>
        <div class="cl active"><span class="ln">03</span><span>light.geodesic → <span class="pk">YOU</span></span></div>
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

  // 4:3 Independent Edition — Centered Cosmic Singularity Poster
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
    background: #03040A;
    font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .stage { position: relative; width: ${width}px; height: ${height}px; overflow: hidden; }
  .bg {
    position: absolute;
    inset: 0;
    width: ${width}px;
    height: ${height}px;
    object-fit: cover;
    object-position: 50% 47%;
    transform: scale(1.06);
    filter: contrast(1.08) saturate(1.12) brightness(1.02);
  }
  .scrim {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(ellipse 680px 440px at 50% 44%, rgba(3, 4, 10, 0.34) 0%, rgba(3, 4, 10, 0.08) 62%, rgba(3, 4, 10, 0.42) 100%),
      linear-gradient(180deg, rgba(3, 4, 10, 0.48) 0%, rgba(3, 4, 10, 0.06) 24%, rgba(3, 4, 10, 0.06) 66%, rgba(3, 4, 10, 0.72) 100%);
  }
  .scanlines {
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(180deg, rgba(34, 211, 238, 0.025) 0px, rgba(34, 211, 238, 0.025) 1px, transparent 1px, transparent 4px);
    pointer-events: none;
  }
  .frame {
    position: absolute;
    inset: 20px;
    border: 1px solid rgba(34, 211, 238, 0.38);
    pointer-events: none;
  }
  .frame::before {
    content: "";
    position: absolute;
    inset: 6px;
    border: 1px solid rgba(255, 46, 147, 0.24);
  }
  .reticle { position: absolute; width: 24px; height: 24px; pointer-events: none; }
  .reticle.tl { top: 16px; left: 16px; border-top: 2.5px solid #22D3EE; border-left: 2.5px solid #22D3EE; }
  .reticle.tr { top: 16px; right: 16px; border-top: 2.5px solid #FF2E93; border-right: 2.5px solid #FF2E93; }
  .reticle.bl { bottom: 16px; left: 16px; border-bottom: 2.5px solid #FF2E93; border-left: 2.5px solid #FF2E93; }
  .reticle.br { bottom: 16px; right: 16px; border-bottom: 2.5px solid #22D3EE; border-right: 2.5px solid #22D3EE; }

  .spec-tl {
    position: absolute;
    top: 38px;
    left: 46px;
    font-family: "Consolas", "Segoe UI", monospace;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 0.2em;
    color: rgba(103, 232, 249, 0.90);
    text-shadow: 0 2px 12px rgba(0, 0, 0, 0.9);
  }
  .watermark {
    position: absolute;
    top: 26px;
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
    top: 228px;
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
    padding: 8px 24px;
    margin-bottom: 18px;
    border-radius: 6px;
    background: rgba(5, 10, 22, 0.80);
    border: 1.5px solid rgba(34, 211, 238, 0.72);
    box-shadow: 0 0 24px rgba(34, 211, 238, 0.22);
    backdrop-filter: blur(8px);
    font-family: "Consolas", "Segoe UI", monospace;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 3px;
    color: #67E8F9;
  }
  .title-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 18px;
  }
  .root-sigil {
    font-family: "Consolas", "Cascadia Mono", monospace;
    font-size: 142px;
    font-weight: 900;
    line-height: 0.95;
    color: #FF2E93;
    text-shadow:
      0 0 28px rgba(255, 46, 147, 0.78),
      -3px 0 0 rgba(34, 211, 238, 0.55),
      0 10px 30px rgba(0, 0, 0, 0.9);
    transform: translateY(-3px);
  }
  .main-title {
    font-size: 168px;
    font-weight: 900;
    letter-spacing: 20px;
    padding-left: 4px;
    line-height: 1.04;
    color: #F8FAFC;
    text-shadow:
      -5px 0 0 rgba(34, 211, 238, 0.78),
      5px 0 0 rgba(255, 46, 147, 0.78),
      0 12px 42px rgba(0, 0, 0, 0.92),
      0 0 42px rgba(255, 46, 147, 0.36);
  }
  .loss-badge {
    position: absolute;
    top: -12px;
    right: -126px;
    padding: 7px 15px;
    border-radius: 6px;
    background: rgba(255, 46, 147, 0.24);
    border: 2px solid #FF2E93;
    box-shadow: 0 8px 24px rgba(255, 46, 147, 0.38);
    transform: rotate(-4deg);
    font-family: "Consolas", "Cascadia Mono", monospace;
    font-size: 19px;
    font-weight: 800;
    letter-spacing: 2px;
    color: #FFF1F2;
    white-space: nowrap;
  }
  .axis-rule {
    width: 660px;
    height: 3px;
    margin: 20px 0 18px;
    background: linear-gradient(90deg, rgba(34,211,238,0) 0%, #22D3EE 24%, #F8FAFC 50%, #FF2E93 76%, rgba(255,46,147,0) 100%);
    box-shadow: 0 0 18px rgba(34, 211, 238, 0.45);
  }
  .sub-pill {
    display: inline-flex;
    align-items: center;
    gap: 16px;
    padding: 9px 28px;
    border-radius: 999px;
    background: rgba(4, 7, 16, 0.72);
    border: 1px solid rgba(255, 255, 255, 0.16);
    backdrop-filter: blur(8px);
    box-shadow: 0 8px 26px rgba(0, 0, 0, 0.68);
    font-size: 28px;
    font-weight: 700;
    letter-spacing: 5px;
    color: #F1F5F9;
  }
  .sub-dot { color: #FF2E93; font-size: 20px; }

  .album-card {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    bottom: 68px;
    padding: 16px 34px 16px 24px;
    display: inline-flex;
    align-items: center;
    gap: 24px;
    border-radius: 10px;
    background: rgba(6, 10, 22, 0.86);
    border: 1.5px solid rgba(34, 211, 238, 0.55);
    border-left: 7px solid #FF2E93;
    box-shadow:
      0 18px 46px rgba(0, 0, 0, 0.84),
      0 0 28px rgba(34, 211, 238, 0.16);
    backdrop-filter: blur(14px);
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
      radial-gradient(circle at center, #05070e 0 12%, #22D3EE 12.5% 16%, #FF2E93 16.5% 26%, #0c1322 26.5% 31%, #05070e 31.5% 100%);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.78);
  }
  .album-art-img {
    position: relative;
    z-index: 2;
    width: 120px;
    height: 120px;
    object-fit: cover;
    border-radius: 7px;
    border: 1.8px solid rgba(34, 211, 238, 0.78);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.75);
  }
  .album-meta { display: flex; flex-direction: column; gap: 5px; }
  .album-kicker {
    font-family: "Consolas", "Segoe UI", monospace;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 2.5px;
    color: #22D3EE;
  }
  .album-title {
    font-size: 42px;
    font-weight: 900;
    letter-spacing: 4px;
    line-height: 1.06;
    color: #F8FAFC;
    text-shadow: -2px 0 0 rgba(34, 211, 238, 0.65), 2px 0 0 rgba(255, 46, 147, 0.65);
    margin-left: -12px;
  }
  .album-lyric {
    font-size: 17px;
    font-weight: 500;
    letter-spacing: 1.5px;
    color: rgba(226, 232, 240, 0.88);
    white-space: nowrap;
  }
</style>
</head>
<body>
  <div class="stage">
    <img class="bg" src="${bgUri}" alt="" />
    <div class="scrim"></div>
    <div class="scanlines"></div>
    <div class="frame"></div>
    <div class="reticle tl"></div>
    <div class="reticle tr"></div>
    <div class="reticle bl"></div>
    <div class="reticle br"></div>
    <div class="spec-tl">OFFICIAL LYRIC MV // 4:3 EDITION</div>

    <div class="watermark">
      <span class="wm-brand">NEFINITY</span>
      <span class="wm-divider"></span>
      <div class="wm-avatar-wrap"><canvas id="avatar-canvas" width="128" height="128"></canvas></div>
      <span class="wm-name">闻星</span>
    </div>

    <div class="hero">
      <div class="kicker">${preset.kicker}</div>
      <div class="title-wrap">
        <span class="root-sigil">#</span>
        <span class="main-title">${preset.mainTitle}</span>
        <span class="loss-badge">${preset.stampText}</span>
      </div>
      <div class="axis-rule"></div>
      <div class="sub-pill">
        <span>${preset.subLeft}</span>
        <span class="sub-dot">◆</span>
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

function buildBusuanziHtml({ width, height, variant, bgUri, avatarUri, albumArtUri, preset, brushFontUri, kaiFontUri }) {
  const is43 = variant === '4x3';
  const padX = is43 ? 34 : 44;
  const padY = is43 ? 28 : 34;

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: "CoverBrush";
    src: url("${brushFontUri}") format("truetype");
    font-weight: 400;
    font-display: block;
  }
  @font-face {
    font-family: "CoverKai";
    src: url("${kaiFontUri}") format("truetype");
    font-weight: 400;
    font-display: block;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${width}px; height: ${height}px; overflow: hidden;
    background: #E4E6DE;
    font-family: "CoverKai", "Songti SC", "STSong", serif;
    -webkit-font-smoothing: antialiased;
  }
  .stage { position: relative; width: ${width}px; height: ${height}px; overflow: hidden; }
  .bg {
    position: absolute; inset: 0; width: ${width}px; height: ${height}px;
    object-fit: cover; object-position: ${is43 ? '42% 50%' : '50% 50%'};
    filter: contrast(1.03) saturate(1.02);
  }
  /* Gentle antique scroll border wash (keeps pale Xuan paper luminous & legible) */
  .scrim {
    position: absolute; inset: 0;
    background:
      ${is43
        ? 'radial-gradient(ellipse 680px 460px at 50% 34%, rgba(235, 237, 230, 0.34) 0%, rgba(235, 237, 230, 0.0) 70%), linear-gradient(180deg, rgba(226, 230, 222, 0.16) 0%, rgba(226, 230, 222, 0.0) 45%, rgba(212, 218, 210, 0.32) 100%)'
        : 'radial-gradient(ellipse 760px 520px at 72% 36%, rgba(235, 237, 230, 0.42) 0%, rgba(235, 237, 230, 0.0) 72%), linear-gradient(180deg, rgba(226, 230, 222, 0.12) 0%, rgba(226, 230, 222, 0.0) 58%, rgba(208, 214, 206, 0.32) 100%)'};
  }
  .frame {
    position: absolute; inset: ${is43 ? 20 : 22}px;
    border: 1.5px solid rgba(54, 68, 72, 0.28);
    pointer-events: none;
  }
  .frame::before {
    content: ""; position: absolute; inset: 6px;
    border: 1px solid rgba(166, 38, 57, 0.28);
  }
  .spec-tl {
    position: absolute; top: ${padY + 12}px; left: ${padX + 68}px;
    font-family: "Consolas", "Segoe UI", monospace;
    font-size: ${is43 ? 13 : 15}px; font-weight: 700; letter-spacing: 0.18em;
    color: rgba(34, 45, 50, 0.72);
  }
  .watermark {
    position: absolute; top: 26px; right: 34px; height: 52px; padding: 0 20px;
    border-radius: 999px; background: rgba(8, 12, 26, 0.58);
    border: 1.5px solid rgba(255, 255, 255, 0.26);
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(12px);
    display: flex; align-items: center; gap: 14px;
    font-family: "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  }
  .wm-brand { font-size: 21px; font-weight: 800; letter-spacing: 2px; color: rgba(244, 248, 255, 0.96); }
  .wm-divider { width: 1.5px; height: 22px; background: rgba(255, 255, 255, 0.34); }
  .wm-avatar-wrap { width: 36px; height: 36px; border-radius: 50%; overflow: hidden; border: 1.8px solid rgba(225, 245, 255, 0.88); flex-shrink: 0; }
  .wm-avatar-wrap canvas { display: block; width: 36px; height: 36px; }
  .wm-name { font-size: 23px; font-weight: 800; color: rgba(248, 250, 255, 0.98); letter-spacing: 0.8px; }

  /* Right-aligned calligraphy hero for 16:9 / Centered for 4:3 (kept clear of moon & peaks) */
  .hero {
    position: absolute;
    ${is43
      ? 'top: 118px; left: 0; right: 0; display: flex; flex-direction: column; align-items: center; text-align: center;'
      : 'top: 120px; right: 118px; display: flex; flex-direction: column; align-items: flex-end; text-align: right;'}
  }
  .kicker {
    display: inline-flex; align-items: center; padding: 6px 20px; margin-bottom: ${is43 ? 12 : 14}px;
    border-radius: 3px; background: rgba(235, 237, 230, 0.78);
    border: 1px solid rgba(54, 68, 72, 0.35);
    border-left: 4px solid #A62639;
    font-family: "Consolas", "Segoe UI", sans-serif;
    font-size: ${is43 ? 13 : 14}px; font-weight: 700; letter-spacing: 2.5px; color: #222D32;
  }
  .title-wrap { position: relative; display: inline-flex; align-items: center; gap: 16px; }
  .main-title {
    font-family: "CoverBrush", "STXingkai", serif;
    font-size: ${is43 ? 148 : 162}px; font-weight: 400;
    letter-spacing: ${is43 ? 10 : 12}px;
    line-height: 1.04; color: #141B1E;
    text-shadow: 0 0 24px rgba(234, 236, 228, 0.94), 0 4px 12px rgba(20, 27, 30, 0.14);
  }
  .seal {
    width: ${is43 ? 52 : 56}px; padding: 7px 4px;
    border-radius: 4px; background: #A62639;
    border: 1.8px solid rgba(248, 240, 232, 0.78);
    box-shadow: 0 4px 14px rgba(166, 38, 57, 0.32);
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    color: #FAF3EC; font-family: "CoverKai", serif;
    font-size: ${is43 ? 22 : 24}px; line-height: 1.08;
    flex-shrink: 0;
  }
  .ink-rule {
    width: ${is43 ? 540 : 600}px; height: 2px; margin: 12px 0 12px;
    background: linear-gradient(${is43 ? '90deg' : '270deg'}, rgba(34,45,50,0) 0%, #A62639 28%, #222D32 58%, rgba(34,45,50,0) 100%);
  }
  .sub-line {
    font-family: "CoverKai", serif;
    font-size: ${is43 ? 32 : 36}px; font-weight: 400; letter-spacing: 5px; color: #1C262B;
    background: rgba(235, 237, 230, 0.62);
    padding: 4px 18px;
    border-radius: 999px;
    text-shadow: 0 0 14px rgba(234, 236, 228, 0.96);
    display: inline-flex; align-items: center; gap: 14px;
  }
  .sub-dot { width: 8px; height: 8px; border-radius: 50%; background: #A62639; display: inline-block; }

  /* Pale Xuan-paper & dark ink collector's album card featuring 《臆断》 + album_art.jpeg */
  .album-card {
    position: absolute;
    ${is43 ? 'left: 50%; transform: translateX(-50%); bottom: 62px;' : 'left: 72px; bottom: 66px;'}
    padding: 15px ${is43 ? 30 : 36}px 15px 20px;
    display: inline-flex; align-items: center; gap: 22px;
    border-radius: 8px; background: rgba(242, 243, 237, 0.88);
    border: 1.4px solid rgba(54, 68, 72, 0.36);
    border-left: 7px solid #A62639;
    box-shadow: 0 14px 36px rgba(24, 34, 38, 0.22);
    backdrop-filter: blur(10px);
  }
  .album-sleeve { position: relative; width: 154px; height: 118px; flex-shrink: 0; }
  .vinyl-disc {
    position: absolute; top: 5px; right: 0; width: 108px; height: 108px; border-radius: 50%;
    background: radial-gradient(circle at center, #081018 0 12%, #E6E7DF 12.5% 15.5%, #A62639 16% 24%, #1A2326 24.5% 30%, #0D1214 30.5% 100%);
    box-shadow: 0 4px 14px rgba(20, 27, 30, 0.36);
  }
  .album-art-img {
    position: relative; z-index: 2; width: 118px; height: 118px; object-fit: cover;
    border-radius: 5px; border: 1.6px solid rgba(34, 45, 50, 0.55);
    box-shadow: 0 6px 18px rgba(20, 27, 30, 0.28);
  }
  .album-meta { display: flex; flex-direction: column; gap: 4px; }
  .album-kicker {
    font-family: "Consolas", "Segoe UI", monospace;
    font-size: ${is43 ? 12 : 13}px; font-weight: 700; letter-spacing: 2.2px; color: #A62639;
  }
  .album-title {
    font-family: "CoverKai", serif;
    font-size: ${is43 ? 44 : 48}px; font-weight: 400; letter-spacing: 4px;
    line-height: 1.06; color: #141B1E; margin-left: -12px;
  }
  .album-lyric {
    font-family: "CoverKai", serif;
    font-size: ${is43 ? 21 : 23}px; font-weight: 400; letter-spacing: 2.5px;
    color: #3B4B50; white-space: nowrap;
  }
</style>
</head>
<body>
  <div class="stage">
    <img class="bg" src="${bgUri}" alt="" />
    <div class="scrim"></div>
    <div class="frame"></div>
    <div class="spec-tl">TRACK 06 // ${is43 ? '4:3 EDITION' : '1080P 60FPS · SHAN-SHUI SCROLL'}</div>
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
        <div class="seal"><span>${preset.stampText[0]}</span><span>${preset.stampText[1]}</span></div>
      </div>
      <div class="ink-rule"></div>
      <div class="sub-line">
        <span>${preset.subLeft}</span>
        <span class="sub-dot"></span>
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
        const iw = img.naturalWidth, ih = img.naturalHeight;
        const crop = iw * 0.64, sx = iw * 0.185, sy = Math.min(ih - crop, ih * 0.05);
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

function buildAlbumHtml({ width, height, bgUri, avatarUri, albumArtUri }) {
  const tracks = [
    ['01', '异端'], ['02', '旧伤'], ['03', '硬通货'],
    ['04', '屏幕那边'], ['05', '过拟合'], ['06', '卜算子·无端'],
    ['07', 'ERISED'], ['08', '答案'], ['09', '绯红礼拜'],
  ];
  const trackItems = tracks
    .map(([num, name]) => `<div class="track-item"><span class="track-num">${num}</span><span class="track-name">${name}</span></div>`)
    .join('');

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
    background: #060609;
    font-family: "Songti SC", "STSong", "Noto Serif SC", "Source Han Serif SC", "PingFang SC", serif;
    -webkit-font-smoothing: antialiased;
  }
  .stage { position: relative; width: ${width}px; height: ${height}px; overflow: hidden; background: #060609; }
  .bg {
    position: absolute;
    inset: 0;
    width: ${width}px;
    height: ${height}px;
    object-fit: cover;
    object-position: 50% 50%;
    filter: contrast(1.06) saturate(1.08) brightness(0.92);
  }
  .scrim {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, rgba(6, 6, 10, 0.86) 0%, rgba(6, 6, 10, 0.72) 38%, rgba(6, 6, 10, 0.28) 58%, rgba(6, 6, 10, 0.16) 80%, rgba(6, 6, 10, 0.42) 100%),
      linear-gradient(180deg, rgba(6, 6, 10, 0.48) 0%, rgba(6, 6, 10, 0.04) 24%, rgba(6, 6, 10, 0.08) 76%, rgba(6, 6, 10, 0.68) 100%);
  }
  .frame {
    position: absolute;
    inset: 24px;
    border: 1px solid rgba(250, 246, 240, 0.26);
    pointer-events: none;
  }
  .frame::before {
    content: "";
    position: absolute;
    inset: 7px;
    border: 1px solid rgba(220, 38, 38, 0.34);
  }
  .tick { position: absolute; width: 22px; height: 22px; pointer-events: none; }
  .tick.tl { top: 20px; left: 20px; border-top: 2.5px solid #DC2626; border-left: 2.5px solid #DC2626; }
  .tick.tr { top: 20px; right: 20px; border-top: 2.5px solid #FAF6F0; border-right: 2.5px solid #FAF6F0; }
  .tick.bl { bottom: 20px; left: 20px; border-bottom: 2.5px solid #FAF6F0; border-left: 2.5px solid #FAF6F0; }
  .tick.br { bottom: 20px; right: 20px; border-bottom: 2.5px solid #DC2626; border-right: 2.5px solid #DC2626; }

  .spec-tl {
    position: absolute;
    top: 42px;
    left: 52px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-family: "Consolas", "Segoe UI", "Montserrat", sans-serif;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: 0.22em;
    color: rgba(250, 246, 240, 0.80);
    text-shadow: 0 2px 12px rgba(0, 0, 0, 0.92);
  }
  .spec-bar { width: 24px; height: 2px; background: #DC2626; box-shadow: 0 0 10px rgba(220, 38, 38, 0.7); }

  /* Fixed top-right creator watermark per GEMINI.md §3-4 */
  .watermark {
    position: absolute;
    top: 26px;
    right: 34px;
    height: 52px;
    padding: 0 20px;
    border-radius: 999px;
    background: rgba(8, 12, 26, 0.58);
    border: 1.5px solid rgba(255, 255, 255, 0.26);
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.16);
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

  /* Left editorial hero stack */
  .left-col {
    position: absolute;
    left: 88px;
    top: 206px;
    width: 920px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
  .kicker {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    padding: 8px 20px 8px 14px;
    margin-bottom: 24px;
    border-radius: 4px;
    background: rgba(10, 8, 12, 0.82);
    border: 1px solid rgba(250, 246, 240, 0.24);
    border-left: 4px solid #DC2626;
    font-family: "Segoe UI", "Montserrat", "PingFang SC", sans-serif;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 3.5px;
    color: #F5E6DC;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.65);
  }
  .title-row {
    display: flex;
    align-items: center;
    flex-wrap: nowrap;
    white-space: nowrap;
    margin-left: -24px;
  }
  .guillemet {
    flex-shrink: 0;
    font-size: 138px;
    font-weight: 300;
    line-height: 1;
    color: rgba(220, 38, 38, 0.94);
    text-shadow: 0 0 28px rgba(220, 38, 38, 0.48), 0 10px 28px rgba(0, 0, 0, 0.85);
    transform: translateY(-6px);
  }
  .main-title {
    flex-shrink: 0;
    white-space: nowrap;
    font-size: 196px;
    font-weight: 900;
    letter-spacing: 20px;
    padding-left: 16px;
    margin-right: -6px;
    line-height: 1.04;
    background: linear-gradient(180deg, #FFFFFF 0%, #FAF6F0 58%, #E5C7B8 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 8px 0 rgba(153, 27, 27, 0.55)) drop-shadow(0 18px 42px rgba(0, 0, 0, 0.92));
  }
  .seal-stamp {
    flex-shrink: 0;
    margin-left: 6px;
    width: 48px;
    padding: 10px 6px;
    border-radius: 4px;
    background: linear-gradient(180deg, #DC2626 0%, #991B1B 100%);
    border: 1.5px solid rgba(254, 226, 226, 0.68);
    box-shadow: 0 8px 26px rgba(220, 38, 38, 0.42), 0 10px 24px rgba(0, 0, 0, 0.72);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    color: #FAF6F0;
    font-size: 20px;
    font-weight: 700;
    line-height: 1.12;
  }
  .en-title {
    margin-top: 16px;
    font-family: "Segoe UI", "Montserrat", sans-serif;
    font-size: 32px;
    font-weight: 700;
    letter-spacing: 16px;
    color: rgba(250, 246, 240, 0.90);
    text-shadow: 0 3px 16px rgba(0, 0, 0, 0.92);
  }
  .slash-rule {
    width: 760px;
    height: 2.5px;
    margin: 26px 0 22px;
    background: linear-gradient(90deg, #DC2626 0%, #EF4444 30%, #FAF6F0 58%, rgba(250, 246, 240, 0) 100%);
    box-shadow: 0 0 16px rgba(220, 38, 38, 0.45);
  }
  .logline {
    font-family: "PingFang SC", "Microsoft YaHei", "Songti SC", sans-serif;
    font-size: 24px;
    font-weight: 500;
    letter-spacing: 2px;
    color: rgba(244, 238, 232, 0.92);
    text-shadow: 0 3px 16px rgba(0, 0, 0, 0.95);
    line-height: 1.5;
  }

  /* Complete 3x3 9-Track Index Panel */
  .tracklist-card {
    margin-top: 44px;
    width: 820px;
    padding: 22px 30px 24px;
    border-radius: 8px;
    background: rgba(10, 8, 12, 0.80);
    border: 1px solid rgba(250, 246, 240, 0.20);
    border-left: 5px solid #DC2626;
    box-shadow: 0 18px 46px rgba(0, 0, 0, 0.80), 0 0 26px rgba(220, 38, 38, 0.12);
    backdrop-filter: blur(12px);
  }
  .tl-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 12px;
    margin-bottom: 14px;
    border-bottom: 1px solid rgba(250, 246, 240, 0.14);
    font-family: "Consolas", "Segoe UI", monospace;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 2.5px;
    color: #F87171;
  }
  .tl-header-sub { color: rgba(250, 246, 240, 0.56); letter-spacing: 2px; }
  .tl-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px 20px;
  }
  .track-item {
    display: flex;
    align-items: baseline;
    gap: 10px;
    white-space: nowrap;
  }
  .track-num {
    font-family: "Consolas", "Cascadia Mono", monospace;
    font-size: 15px;
    font-weight: 800;
    color: #EF4444;
    letter-spacing: 1px;
  }
  .track-name {
    font-family: "PingFang SC", "Microsoft YaHei", "Songti SC", sans-serif;
    font-size: 21px;
    font-weight: 600;
    letter-spacing: 1.5px;
    color: #FAF6F0;
    text-shadow: 0 2px 10px rgba(0, 0, 0, 0.85);
  }

  .credit-bl {
    position: absolute;
    left: 88px;
    bottom: 52px;
    font-family: "Consolas", "PingFang SC", "Microsoft YaHei", sans-serif;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 2px;
    color: rgba(250, 246, 240, 0.72);
    text-shadow: 0 2px 12px rgba(0, 0, 0, 0.92);
  }
  .credit-accent { color: #EF4444; margin: 0 8px; }

  /* Right side deluxe collector's vinyl showcase */
  .vinyl-stage {
    position: absolute;
    right: 112px;
    top: 320px;
    width: 615px;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .vinyl-halo {
    position: absolute;
    top: 50%;
    left: 48%;
    width: 580px;
    height: 580px;
    transform: translate(-50%, -54%);
    background: radial-gradient(circle, rgba(220, 38, 38, 0.36) 0%, rgba(153, 27, 27, 0.14) 45%, rgba(6, 6, 10, 0) 72%);
    pointer-events: none;
  }
  .sleeve-assembly {
    position: relative;
    width: 615px;
    height: 430px;
  }
  .lp-disc {
    position: absolute;
    top: 13px;
    right: 0;
    width: 404px;
    height: 404px;
    border-radius: 50%;
    background:
      radial-gradient(circle at center,
        #070709 0 5%,
        #FAF6F0 5.4% 6.4%,
        #DC2626 6.8% 28%,
        #7F1D1D 28.4% 30%,
        #23232C 30.4% 31.4%,
        #0F0F15 31.8% 44%,
        #262632 44.5% 45.2%,
        #0D0D12 45.6% 60%,
        #242430 60.5% 61.2%,
        #0C0C10 61.6% 78%,
        #2A2A36 78.5% 79.4%,
        #09090D 80% 97.5%,
        #444452 98.8% 100%);
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.92), inset 0 0 0 1.5px rgba(255, 255, 255, 0.22);
    overflow: hidden;
  }
  .lp-sheen {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: conic-gradient(from -35deg,
      rgba(255,255,255,0) 0deg,
      rgba(255,255,255,0.24) 26deg,
      rgba(255,255,255,0) 56deg,
      rgba(255,255,255,0) 180deg,
      rgba(255,255,255,0.18) 206deg,
      rgba(255,255,255,0) 238deg);
    pointer-events: none;
  }
  .lp-label-text {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    padding: 132px 0;
    font-family: "Consolas", "Segoe UI", monospace;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 2px;
    color: rgba(250, 246, 240, 0.85);
    pointer-events: none;
  }
  .jacket {
    position: relative;
    z-index: 2;
    width: 430px;
    height: 430px;
    border-radius: 6px;
    padding: 6px;
    background: linear-gradient(135deg, rgba(250, 246, 240, 0.82) 0%, rgba(160, 148, 140, 0.45) 45%, rgba(220, 38, 38, 0.85) 100%);
    box-shadow:
      16px 26px 56px rgba(0, 0, 0, 0.92),
      0 0 38px rgba(220, 38, 38, 0.24);
  }
  .jacket-img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 3px;
    filter: contrast(1.04) saturate(1.06);
  }
  .sleeve-caption {
    position: relative;
    z-index: 3;
    margin-top: 22px;
    padding: 6px 18px;
    border-radius: 999px;
    background: rgba(8, 6, 10, 0.72);
    border: 1px solid rgba(250, 246, 240, 0.16);
    font-family: "Consolas", "Segoe UI", "PingFang SC", sans-serif;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 3px;
    color: rgba(250, 246, 240, 0.86);
    text-shadow: 0 2px 12px rgba(0, 0, 0, 0.95);
    white-space: nowrap;
  }
</style>
</head>
<body>
  <div class="stage">
    <img class="bg" src="${bgUri}" alt="" />
    <div class="scrim"></div>
    <div class="frame"></div>
    <div class="tick tl"></div>
    <div class="tick tr"></div>
    <div class="tick bl"></div>
    <div class="tick br"></div>

    <div class="spec-tl">
      <span class="spec-bar"></span>
      <span>CONCEPT ALBUM // 概念专辑 · 9 TRACKS</span>
    </div>

    <div class="watermark">
      <span class="wm-brand">NEFINITY</span>
      <span class="wm-divider"></span>
      <div class="wm-avatar-wrap"><canvas id="avatar-canvas" width="128" height="128"></canvas></div>
      <span class="wm-name">闻星</span>
    </div>

    <div class="left-col">
      <div class="kicker">闻星 · CONCEPT ALBUM · 2026</div>
      <div class="title-row">
        <span class="guillemet">《</span>
        <span class="main-title">臆断</span>
        <span class="guillemet">》</span>
        <div class="seal-stamp">
          <span>九</span><span>面</span><span>之</span><span>镜</span>
        </div>
      </div>
      <div class="en-title">PRESUMPTION</div>
      <div class="slash-rule"></div>
      <div class="logline">九面切角不同的镜子 · 照见亲密关系里的执念、防备、游离与清醒</div>

      <div class="tracklist-card">
        <div class="tl-header">
          <span>TRACKLIST // 完整收录曲目</span>
          <span class="tl-header-sub">ACT I · II · III</span>
        </div>
        <div class="tl-grid">${trackItems}</div>
      </div>
    </div>

    <div class="vinyl-stage">
      <div class="vinyl-halo"></div>
      <div class="sleeve-assembly">
        <div class="lp-disc">
          <div class="lp-sheen"></div>
        </div>
        <div class="jacket">
          <img class="jacket-img" src="${albumArtUri}" alt="臆断" />
        </div>
      </div>
      <div class="sleeve-caption">DUAL-PERSPECTIVE CONCEPT ALBUM · PRODUCED BY 闻星</div>
    </div>

    <div class="credit-bl">
      PRODUCED BY 闻星<span class="credit-accent">//</span>QQ音乐 · 酷狗 · 酷我 全平台已上线
    </div>
  </div>

  <script>
    window.__AVATAR_READY__ = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.getElementById('avatar-canvas');
        const ctx = c.getContext('2d');
        const iw = img.naturalWidth, ih = img.naturalHeight;
        const crop = iw * 0.64, sx = iw * 0.185, sy = Math.min(ih - crop, ih * 0.05);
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

function buildHereticHtml({ width, height, variant, bgUri, avatarUri, albumArtUri, preset }) {
  const is43 = variant === '4x3';
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${width}px; height: ${height}px; overflow: hidden;
    background: #070709;
    font-family: "STZhongsong", "Noto Serif SC", "Songti SC", "Microsoft YaHei", serif;
    -webkit-font-smoothing: antialiased;
  }
  .stage { position: relative; width: ${width}px; height: ${height}px; overflow: hidden; }
  .bg {
    position: absolute; inset: 0; width: ${width}px; height: ${height}px;
    object-fit: cover; object-position: 50% 48%;
    filter: contrast(1.08) saturate(1.08);
  }
  .scrim {
    position: absolute; inset: 0;
    background:
      linear-gradient(90deg, rgba(7,7,9,0.78) 0%, rgba(7,7,9,0.22) 48%, rgba(7,7,9,0.12) 100%),
      linear-gradient(180deg, rgba(7,7,9,0.34) 0%, rgba(7,7,9,0.06) 45%, rgba(7,7,9,0.72) 100%);
  }
  .frame {
    position: absolute; inset: ${is43 ? 20 : 22}px;
    border: 2px solid rgba(246, 243, 238, 0.34);
    pointer-events: none;
  }
  .frame::before {
    content: ""; position: absolute; inset: 6px;
    border: 1px solid rgba(220, 28, 30, 0.55);
  }
  .watermark {
    position: absolute; top: 26px; right: 34px; height: 52px; padding: 0 20px;
    border-radius: 999px; background: rgba(8, 12, 26, 0.62);
    border: 1.5px solid rgba(255, 255, 255, 0.24);
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.5);
    display: flex; align-items: center; gap: 14px; color: #f2f6ff; z-index: 20;
  }
  .wm-brand { font-family: "Segoe UI", system-ui, sans-serif; font-weight: 700; font-size: 21px; letter-spacing: 2px; }
  .wm-div { width: 1.5px; height: 22px; background: rgba(255,255,255,0.34); }
  .wm-avatar-box { width: 36px; height: 36px; border-radius: 50%; border: 1.8px solid rgba(225,245,255,0.85); overflow: hidden; flex-shrink: 0; }
  .wm-name { font-family: "Microsoft YaHei", sans-serif; font-weight: 700; font-size: 23px; }
  .hero {
    position: absolute;
    left: ${is43 ? 58 : 78}px;
    top: ${is43 ? 112 : 168}px;
    z-index: 10;
  }
  .kicker {
    display: inline-block;
    padding: 7px 16px;
    background: #DC1C1E;
    color: #F6F3EE;
    font-family: "Segoe UI", sans-serif;
    font-weight: 800;
    font-size: ${is43 ? 15 : 17}px;
    letter-spacing: 3px;
    border: 2px solid #070709;
    box-shadow: 4px 4px 0 #070709;
    transform: skewX(-8deg);
  }
  .title {
    margin-top: 20px;
    font-weight: 900;
    font-size: ${is43 ? 168 : 210}px;
    line-height: 0.96;
    letter-spacing: 14px;
    color: #F6F3EE;
    text-shadow: 8px 8px 0 #070709, 13px 13px 0 #DC1C1E;
  }
  .sub-en {
    margin-top: 14px;
    font-family: "Georgia", "Times New Roman", serif;
    font-weight: 700;
    font-size: ${is43 ? 38 : 46}px;
    letter-spacing: 14px;
    color: #FF2A24;
    text-shadow: 3px 3px 0 #070709;
  }
  .quote {
    margin-top: 22px;
    display: inline-block;
    padding: 10px 22px;
    background: rgba(7, 7, 9, 0.86);
    border-left: 6px solid #DC1C1E;
    border-top: 1.5px solid rgba(246,243,238,0.4);
    border-right: 1.5px solid rgba(246,243,238,0.4);
    border-bottom: 1.5px solid rgba(246,243,238,0.4);
    color: #F6F3EE;
    font-size: ${is43 ? 25 : 29}px;
    letter-spacing: 4px;
  }
  .album-card {
    position: absolute;
    left: ${is43 ? 58 : 78}px;
    bottom: ${is43 ? 58 : 66}px;
    display: flex; align-items: center; gap: 22px;
    padding: 16px 26px 16px 18px;
    background: rgba(7, 7, 9, 0.88);
    border: 2px solid #F6F3EE;
    border-left: 8px solid #DC1C1E;
    box-shadow: 7px 7px 0 rgba(220,28,30,0.68);
    z-index: 12;
  }
  .art-wrap { position: relative; width: 108px; height: 108px; flex-shrink: 0; }
  .vinyl {
    position: absolute; right: -24px; top: 6px; width: 96px; height: 96px; border-radius: 50%;
    background: radial-gradient(circle, #DC1C1E 0 18%, #0c0c10 19% 100%);
    border: 2px solid #F6F3EE;
  }
  .art-img {
    position: relative; width: 108px; height: 108px; object-fit: cover;
    border: 2px solid #F6F3EE; z-index: 2;
  }
  .alb-meta { color: #F6F3EE; }
  .alb-k { font-family: "Segoe UI", sans-serif; font-size: 13px; letter-spacing: 2.5px; color: #FF2A24; font-weight: 700; }
  .alb-name { font-size: 42px; font-weight: 900; letter-spacing: 4px; margin-top: 2px; }
  .alb-sub { font-size: 18px; color: rgba(246,243,238,0.78); letter-spacing: 2px; margin-top: 2px; }
</style>
</head>
<body>
  <div class="stage">
    <img class="bg" src="${bgUri}" />
    <div class="scrim"></div>
    <div class="frame"></div>
    <div class="watermark">
      <span class="wm-brand">NEFINITY</span>
      <span class="wm-div"></span>
      <div class="wm-avatar-box"><canvas id="av" width="72" height="72" style="width:36px;height:36px;display:block;"></canvas></div>
      <span class="wm-name">闻星</span>
    </div>
    <div class="hero">
      <div class="kicker">${preset.kicker}</div>
      <div class="title">${preset.mainTitle}</div>
      <div class="sub-en">${preset.subEn}</div>
      <div class="quote">${preset.quote}</div>
    </div>
    <div class="album-card">
      <div class="art-wrap">
        <div class="vinyl"></div>
        <img class="art-img" src="${albumArtUri}" />
      </div>
      <div class="alb-meta">
        <div class="alb-k">CONCEPT ALBUM // 概念专辑</div>
        <div class="alb-name">《臆断》</div>
        <div class="alb-sub">我们都输给了各自的伤口</div>
      </div>
    </div>
  </div>
  <script>
    window.__AVATAR_READY__ = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.getElementById('av');
        const ctx = c.getContext('2d');
        const iw = img.naturalWidth, ih = img.naturalHeight;
        const size = iw * 0.64;
        ctx.drawImage(img, iw * 0.185, ih * 0.05, size, size, 0, 0, 72, 72);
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
        : preset.mode === 'overfitting'
          ? buildOverfittingHtml({ ...cfg, ...uris, preset })
          : preset.mode === 'busuanzi'
            ? buildBusuanziHtml({ ...cfg, ...uris, preset })
            : preset.mode === 'album'
              ? buildAlbumHtml({ ...cfg, ...uris, preset })
              : preset.mode === 'heretic'
                ? buildHereticHtml({ ...cfg, ...uris, preset })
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
  const bgExt = path.extname(preset.bgPath).toLowerCase();
  const bgMime = bgExt === '.png' ? 'image/png' : bgExt === '.webp' ? 'image/webp' : 'image/jpeg';
  const uris = {
    bgUri: toDataUri(preset.bgPath, bgMime),
    avatarUri: toDataUri(AVATAR_PATH, 'image/webp'),
    albumArtUri: toDataUri(ALBUM_ART_PATH, 'image/jpeg'),
  };
  if (preset.mode === 'busuanzi') {
    const brushPath = path.join(APP_ROOT, 'public', 'fonts', 'ZhiMangXing-Regular.ttf');
    const kaiPath = path.join(APP_ROOT, 'public', 'fonts', 'MaShanZheng-Regular.ttf');
    if (fs.existsSync(brushPath)) uris.brushFontUri = toDataUri(brushPath, 'font/ttf');
    if (fs.existsSync(kaiPath)) uris.kaiFontUri = toDataUri(kaiPath, 'font/ttf');
  }

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  try {
    const variants = preset.variants || ['16x9', '4x3'];
    for (const v of variants) {
      const cfg = v === '4x3'
        ? { width: 1440, height: 1080, variant: '4x3' }
        : { width: 1920, height: 1080, variant: '16x9' };
      await renderVariant(browser, preset, cfg, uris);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
