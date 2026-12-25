import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(APP_ROOT, '..');
const DIST_DIR = path.join(APP_ROOT, 'dist');

const TRACK_DEFAULTS = {
  '03-hard-currency': {
    audio: path.join(APP_ROOT, 'public', 'tracks', '03-hard-currency', 'track.mp3'),
    out: path.join(WORKSPACE_ROOT, '03.硬通货', '硬通货-MV-1080p60.mp4'),
  },
  '06-erised': {
    audio: path.join(APP_ROOT, 'public', 'tracks', '06-erised', 'track.mp3'),
    out: path.join(WORKSPACE_ROOT, '06.ERISED', 'ERISED-MV-1080p60.mp4'),
  },
  '08-answer': {
    audio: path.join(APP_ROOT, 'public', 'tracks', '08-answer', 'track.mp3'),
    out: path.join(WORKSPACE_ROOT, '08.答案', '答案-MV-1080p60.mp4'),
  },
  '02-old-scar': {
    audio: path.join(APP_ROOT, 'public', 'tracks', '02-old-scar', 'track.mp3'),
    out: path.join(WORKSPACE_ROOT, '02.旧伤', '旧伤-MV-1080p60.mp4'),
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
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  console.log(`[render:mp4] Track  : ${args.track}`);
  console.log(`[render:mp4] Browser: ${executablePath}`);
  console.log(`[render:mp4] FFmpeg : ${ffmpegBin}`);
  console.log(`[render:mp4] Audio  : ${trackAudio}`);
  console.log(`[render:mp4] Output : ${outPath}`);

  const { server, url } = await startStaticServer(DIST_DIR);
  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: [
      '--headless=new',
      '--enable-unsafe-webgpu',
      '--use-angle=d3d11',
      '--ignore-gpu-blocklist',
      '--disable-gpu-sandbox',
      '--no-sandbox',
      '--disable-dev-shm-usage',
    ],
  });

  try {
    const page = await browser.newPage({
      viewport: { width: args.width, height: args.height },
      deviceScaleFactor: 1,
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') console.error('[page error]', msg.text());
    });
    await page.goto(`${url}?track=${encodeURIComponent(args.track)}`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => Boolean(window.__MV__), { timeout: 20000 });
    await page.waitForTimeout(800);

    const info = await page.evaluate(
      ({ w, h }) => window.__MV__.enableOfflineMode(w, h),
      { w: args.width, h: args.height }
    );
    const totalDuration = args.duration ?? Math.max(1, info.duration - args.start);
    const totalFrames = Math.ceil(totalDuration * args.fps);
    console.log(
      `[render:mp4] Backend=${info.backend} | ${args.width}x${args.height} @ ${args.fps}fps | start=${args.start}s dur=${totalDuration.toFixed(2)}s (${totalFrames} frames)`
    );

    const ffArgs = [
      '-y',
      '-f', 'image2pipe',
      '-vcodec', 'mjpeg',
      '-r', String(args.fps),
      '-i', 'pipe:0',
      '-ss', String(args.start),
      '-i', trackAudio,
      '-t', String(totalDuration),
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '15',
      '-pix_fmt', 'yuv420p',
      '-c:a', 'aac',
      '-b:a', '320k',
      '-ar', '48000',
      '-shortest',
      '-movflags', '+faststart',
      outPath,
    ];
    const ff = spawn(ffmpegBin, ffArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
    let ffErr = '';
    ff.stderr.on('data', (chunk) => {
      ffErr += chunk.toString();
    });

    const t0 = Date.now();
    for (let f = 0; f < totalFrames; f++) {
      const t = args.start + f / args.fps;
      await page.evaluate((ts) => window.__MV__.renderFrame(ts), t);
      const buf = await page.screenshot({ type: 'jpeg', quality: 96 });
      const ok = ff.stdin.write(buf);
      if (!ok) {
        await new Promise((res) => ff.stdin.once('drain', res));
      }
      if (f === 0 || (f + 1) % 30 === 0 || f === totalFrames - 1) {
        const pct = (((f + 1) / totalFrames) * 100).toFixed(1);
        const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
        console.log(`[render:mp4] Frame ${f + 1}/${totalFrames} (${pct}%) t=${t.toFixed(2)}s elapsed=${elapsed}s`);
      }
    }

    ff.stdin.end();
    const exitCode = await new Promise((resolve) => ff.on('close', resolve));
    if (exitCode !== 0) {
      throw new Error(`ffmpeg exited with code ${exitCode}\n${ffErr.slice(-1200)}`);
    }
    const sizeMb = (fs.statSync(outPath).size / 1024 / 1024).toFixed(2);
    console.log(`[render:mp4] DONE -> ${outPath} (${sizeMb} MB)`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error('[render:mp4] FAILED:', err);
  process.exit(1);
});
