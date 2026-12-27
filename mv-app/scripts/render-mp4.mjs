import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(APP_ROOT, '..');
const DIST_DIR = path.join(APP_ROOT, 'dist');

const TRACK_DEFAULTS = {
  '01-heretic': {
    audio: path.join(APP_ROOT, 'public', 'tracks', '01-heretic', 'track.mp3'),
    out: path.join(WORKSPACE_ROOT, '01.异端', '异端-MV-1080p60.mp4'),
  },
  '03-hard-currency': {
    audio: path.join(APP_ROOT, 'public', 'tracks', '03-hard-currency', 'track.mp3'),
    out: path.join(WORKSPACE_ROOT, '03.硬通货', '硬通货-MV-1080p60.mp4'),
  },
  '07-erised': {
    audio: path.join(APP_ROOT, 'public', 'tracks', '07-erised', 'track.mp3'),
    out: path.join(WORKSPACE_ROOT, '07.ERISED', 'ERISED-MV-1080p60.mp4'),
  },
  '08-answer': {
    audio: path.join(APP_ROOT, 'public', 'tracks', '08-answer', 'track.mp3'),
    out: path.join(WORKSPACE_ROOT, '08.答案', '答案-MV-1080p60.mp4'),
  },
  '02-old-scar': {
    audio: path.join(APP_ROOT, 'public', 'tracks', '02-old-scar', 'track.mp3'),
    out: path.join(WORKSPACE_ROOT, '02.旧伤', '旧伤-MV-1080p60.mp4'),
  },
  '05-overfitting': {
    audio: path.join(APP_ROOT, 'public', 'tracks', '05-overfitting', 'track.mp3'),
    out: path.join(WORKSPACE_ROOT, '05.过拟合', '过拟合-MV-1080p60.mp4'),
  },
  '06-busuanzi': {
    audio: path.join(APP_ROOT, 'public', 'tracks', '06-busuanzi', 'track.mp3'),
    out: path.join(WORKSPACE_ROOT, '06.卜算子·无端', '卜算子·无端-MV-1080p60.mp4'),
  },
};

function parseArgs(argv) {
  const args = {
    track: '02-old-scar',
    fps: 60,
    width: 1920,
    height: 1080,
    start: 0,
    duration: null,
    out: null,
    workers: 6,
    encoder: 'auto', // auto | nvenc | x264
  };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--track' && v) { args.track = v; i++; }
    else if (k === '--fps' && v) { args.fps = Number(v); i++; }
    else if (k === '--width' && v) { args.width = Number(v); i++; }
    else if (k === '--height' && v) { args.height = Number(v); i++; }
    else if (k === '--start' && v) { args.start = Number(v); i++; }
    else if (k === '--duration' && v) { args.duration = Number(v); i++; }
    else if (k === '--out' && v) { args.out = path.resolve(process.cwd(), v); i++; }
    else if (k === '--workers' && v) { args.workers = Math.max(1, Math.floor(Number(v))); i++; }
    else if (k === '--encoder' && v) { args.encoder = v.toLowerCase(); i++; }
  }
  return args;
}

function findBrowser() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  return candidates.find((p) => fs.existsSync(p));
}

function findFfmpeg() {
  const known = 'C:\\Users\\yatyr\\Apps\\ffmpeg-7.0-full_build-shared\\bin\\ffmpeg.exe';
  if (fs.existsSync(known)) return known;
  return 'ffmpeg';
}

function detectEncoder(ffmpegBin, requested) {
  if (requested === 'x264' || requested === 'libx264') return 'libx264';
  if (requested !== 'nvenc' && requested !== 'h264_nvenc' && requested !== 'auto') {
    throw new Error(`Invalid --encoder "${requested}". Use auto, nvenc, or x264.`);
  }
  const probe = spawnSync(
    ffmpegBin,
    [
      '-hide_banner',
      '-loglevel', 'error',
      '-f', 'lavfi',
      '-i', 'color=c=black:s=256x256:r=60:d=0.05',
      '-c:v', 'h264_nvenc',
      '-f', 'null', '-',
    ],
    { encoding: 'utf8' }
  );
  if (probe.status === 0) return 'h264_nvenc';
  if (requested === 'auto') {
    console.warn('[render:mp4] h264_nvenc probe failed, falling back to libx264.');
    return 'libx264';
  }
  throw new Error(`h264_nvenc is unavailable:\n${probe.stderr || probe.stdout}`);
}

function buildVideoEncoderArgs(encoder, fps) {
  const gop = String(Math.round(fps * 2));
  if (encoder === 'h264_nvenc') {
    return [
      '-c:v', 'h264_nvenc',
      '-profile:v', 'high',
      '-preset', 'p5',
      '-tune', 'hq',
      '-rc', 'vbr',
      '-b:v', '9500k',
      '-maxrate', '16000k',
      '-bufsize', '16000k',
      '-qmax', '18',
      '-g', gop,
      '-pix_fmt', 'yuv420p',
      '-video_track_timescale', '60000',
    ];
  }
  return [
    '-c:v', 'libx264',
    '-profile:v', 'high',
    '-preset', 'medium',
    '-b:v', '9000k',
    '-maxrate', '16000k',
    '-bufsize', '16000k',
    '-g', gop,
    '-pix_fmt', 'yuv420p',
    '-video_track_timescale', '60000',
  ];
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.lrc': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
      let filePath = path.join(rootDir, safePath === '/' ? 'index.html' : safePath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(rootDir, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      const stat = fs.statSync(filePath);
      const mime = MIME[ext] || 'application/octet-stream';

      const range = req.headers.range;
      if (range) {
        const m = range.match(/bytes=(\d+)-(\d*)/);
        const start = m ? Number(m[1]) : 0;
        const end = m && m[2] ? Number(m[2]) : stat.size - 1;
        res.writeHead(206, {
          'Content-Type': mime,
          'Content-Length': end - start + 1,
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes',
        });
        fs.createReadStream(filePath, { start, end }).pipe(res);
      } else {
        res.writeHead(200, {
          'Content-Type': mime,
          'Content-Length': stat.size,
        });
        fs.createReadStream(filePath).pipe(res);
      }
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, url: `http://127.0.0.1:${port}/` });
    });
  });
}

const BROWSER_ARGS = [
  '--headless=new',
  '--enable-unsafe-webgpu',
  '--use-angle=d3d11',
  '--ignore-gpu-blocklist',
  '--disable-gpu-sandbox',
  '--no-sandbox',
  '--disable-dev-shm-usage',
];

async function openReadyPage(executablePath, url, track, width, height) {
  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: BROWSER_ARGS,
  });
  try {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1,
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') console.error('[page error]', msg.text());
    });
    await page.goto(`${url}?track=${encodeURIComponent(track)}`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => Boolean(window.__MV__), { timeout: 20000 });
    await page.waitForFunction(() => window.__MV__.getState()?.audio?.hasWaveform === true, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(700);
    const info = await page.evaluate(
      ({ w, h }) => window.__MV__.enableOfflineMode(w, h),
      { w: width, h: height }
    );
    return { browser, page, info };
  } catch (err) {
    await browser.close().catch(() => {});
    throw err;
  }
}

function runFfmpeg(ffmpegBin, ffArgs) {
  return new Promise((resolve, reject) => {
    const ff = spawn(ffmpegBin, ffArgs, { stdio: ['ignore', 'ignore', 'pipe'] });
    let ffErr = '';
    ff.stderr.on('data', (chunk) => {
      ffErr += chunk.toString();
    });
    ff.on('error', reject);
    ff.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}\n${ffErr.slice(-1500)}`));
    });
  });
}

async function renderFramesToFfmpeg({ page, fStart, fEnd, args, ffArgs, ffmpegBin, warmup, onFrame }) {
  if (warmup && fStart > 0) {
    const warmStart = Math.max(0, fStart - 30);
    for (let f = warmStart; f < fStart; f++) {
      await page.evaluate((ts) => window.__MV__.renderFrame(ts), args.start + f / args.fps);
    }
  }

  const ff = spawn(ffmpegBin, ffArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
  let ffErr = '';
  ff.stderr.on('data', (chunk) => {
    ffErr += chunk.toString();
  });

  const ffClosed = new Promise((resolve) => ff.on('close', resolve));

  for (let f = fStart; f < fEnd; f++) {
    const t = args.start + f / args.fps;
    await page.evaluate((ts) => window.__MV__.renderFrame(ts), t);
    const buf = await page.screenshot({ type: 'jpeg', quality: 96 });
    const ok = ff.stdin.write(buf);
    if (!ok) {
      await new Promise((res) => ff.stdin.once('drain', res));
    }
    onFrame(t, f - fStart + 1, fEnd - fStart);
  }

  ff.stdin.end();
  const exitCode = await ffClosed;
  if (exitCode !== 0) {
    throw new Error(`ffmpeg exited with code ${exitCode}\n${ffErr.slice(-1500)}`);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const trackMeta = TRACK_DEFAULTS[args.track];
  if (!trackMeta) {
    throw new Error(`Unknown track "${args.track}". Available: ${Object.keys(TRACK_DEFAULTS).join(', ')}`);
  }
  const outPath = args.out || trackMeta.out;
  const trackAudio = trackMeta.audio;

  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('dist/ not found. Run `npm run build` first.');
  }
  const executablePath = findBrowser();
  if (!executablePath) {
    throw new Error('No Chrome/Edge executable found.');
  }
  const ffmpegBin = findFfmpeg();
  const encoder = detectEncoder(ffmpegBin, args.encoder);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  console.log(`[render:mp4] Track   : ${args.track}`);
  console.log(`[render:mp4] Browser : ${executablePath}`);
  console.log(`[render:mp4] FFmpeg  : ${ffmpegBin}`);
  console.log(`[render:mp4] Encoder : ${encoder}`);
  console.log(`[render:mp4] Audio   : ${trackAudio}`);
  console.log(`[render:mp4] Output  : ${outPath}`);

  const { server, url } = await startStaticServer(DIST_DIR);
  const videoEncArgs = buildVideoEncoderArgs(encoder, args.fps);
  const activeBrowsers = [];
  let tempDir = null;

  try {
    // Launch worker 0 first to inspect duration & backend
    const worker0 = await openReadyPage(executablePath, url, args.track, args.width, args.height);
    activeBrowsers.push(worker0.browser);

    const totalDuration = args.duration ?? Math.max(1, worker0.info.duration - args.start);
    const totalFrames = Math.ceil(totalDuration * args.fps);
    const workerCount = totalFrames < 180 ? 1 : Math.min(args.workers, totalFrames);

    console.log(
      `[render:mp4] Backend=${worker0.info.backend} | ${args.width}x${args.height} @ ${args.fps}fps | ` +
      `start=${args.start}s dur=${totalDuration.toFixed(2)}s (${totalFrames} frames) | workers=${workerCount}`
    );

    const t0 = Date.now();
    let completedFrames = 0;
    const logProgress = (t, force = false) => {
      if (force || completedFrames === 1 || completedFrames % 60 === 0 || completedFrames === totalFrames) {
        const elapsedSec = Math.max(0.001, (Date.now() - t0) / 1000);
        const pct = ((completedFrames / totalFrames) * 100).toFixed(1);
        const fpsAgg = (completedFrames / elapsedSec).toFixed(1);
        console.log(
          `[render:mp4] Frame ${completedFrames}/${totalFrames} (${pct}%) t=${t.toFixed(2)}s | ` +
          `${fpsAgg} fps | elapsed=${elapsedSec.toFixed(1)}s`
        );
      }
    };

    if (workerCount === 1) {
      const ffArgs = [
        '-y',
        '-f', 'image2pipe',
        '-vcodec', 'mjpeg',
        '-r', String(args.fps),
        '-i', 'pipe:0',
        '-ss', String(args.start),
        '-i', trackAudio,
        '-t', String(totalDuration),
        ...videoEncArgs,
        '-c:a', 'aac',
        '-b:a', '320k',
        '-ar', '48000',
        '-shortest',
        '-movflags', '+faststart',
        outPath,
      ];
      await renderFramesToFfmpeg({
        page: worker0.page,
        fStart: 0,
        fEnd: totalFrames,
        args,
        ffArgs,
        ffmpegBin,
        warmup: false,
        onFrame: (t) => {
          completedFrames++;
          logProgress(t);
        },
      });
    } else {
      tempDir = fs.mkdtempSync(path.join(os.tmpdir(), `mv-render-${process.pid}-`));
      // Launch remaining independent Chromium instances in parallel to eliminate compositor lock contention
      const extraWorkers = await Promise.all(
        Array.from({ length: workerCount - 1 }, () =>
          openReadyPage(executablePath, url, args.track, args.width, args.height)
        )
      );
      for (const w of extraWorkers) activeBrowsers.push(w.browser);
      const workers = [worker0, ...extraWorkers];

      const base = Math.floor(totalFrames / workerCount);
      const rem = totalFrames % workerCount;
      const shards = [];
      let cursor = 0;
      for (let i = 0; i < workerCount; i++) {
        const count = base + (i < rem ? 1 : 0);
        const fStart = cursor;
        const fEnd = cursor + count;
        cursor = fEnd;
        const shardPath = path.join(tempDir, `shard_${i}.mp4`);
        shards.push({ idx: i, fStart, fEnd, shardPath, worker: workers[i] });
      }

      const renderStart = Date.now();
      await Promise.all(
        shards.map((s) => {
          const ffArgs = [
            '-y',
            '-f', 'image2pipe',
            '-vcodec', 'mjpeg',
            '-r', String(args.fps),
            '-i', 'pipe:0',
            ...videoEncArgs,
            '-an',
            s.shardPath,
          ];
          return renderFramesToFfmpeg({
            page: s.worker.page,
            fStart: s.fStart,
            fEnd: s.fEnd,
            args,
            ffArgs,
            ffmpegBin,
            warmup: true,
            onFrame: (t) => {
              completedFrames++;
              logProgress(t);
            },
          });
        })
      );

      const renderElapsed = (Date.now() - renderStart) / 1000;
      console.log(
        `[render:mp4] Shards finished in ${renderElapsed.toFixed(1)}s ` +
        `(${(totalFrames / Math.max(0.001, renderElapsed)).toFixed(1)} render fps). Concatenating + muxing audio...`
      );

      const concatListPath = path.join(tempDir, 'concat.txt');
      const concatContent = shards
        .map((s) => `file '${s.shardPath.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`)
        .join('\n');
      fs.writeFileSync(concatListPath, concatContent, 'utf8');

      await runFfmpeg(ffmpegBin, [
        '-y',
        '-f', 'concat',
        '-safe', '0',
        '-i', concatListPath,
        '-ss', String(args.start),
        '-i', trackAudio,
        '-t', String(totalDuration),
        '-map', '0:v:0',
        '-map', '1:a:0',
        '-c:v', 'copy',
        '-c:a', 'aac',
        '-b:a', '320k',
        '-ar', '48000',
        '-shortest',
        '-movflags', '+faststart',
        outPath,
      ]);
    }

    const totalElapsed = ((Date.now() - t0) / 1000).toFixed(1);
    const sizeMb = (fs.statSync(outPath).size / 1024 / 1024).toFixed(2);
    console.log(`[render:mp4] DONE -> ${outPath} (${sizeMb} MB, total ${totalElapsed}s)`);
  } finally {
    await Promise.all(activeBrowsers.map((b) => b.close().catch(() => {})));
    server.close();
    if (tempDir && fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  }
}

main().catch((err) => {
  console.error('[render:mp4] FAILED:', err);
  process.exit(1);
});
