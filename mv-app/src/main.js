import './style.css';
import { AudioEngine } from './audioEngine.js';
import { parseLrc, getActiveLyric } from './lrcParser.js';
import { TRACKS, getActiveTrack } from './tracks/index.js';
import { SlideMVApp } from './engine/SlideMVApp.js';
import { LyricsOverlay } from './ui/LyricsOverlay.js';
import { MVExporter } from './exporter.js';

async function bootstrap() {
  const track = getActiveTrack();
  document.title = track.pageTitle || `${track.title} — WebGPU MV`;

  const container = document.getElementById('canvas-container');
  const hudRoot = document.getElementById('hud-root');

  const audio = new AudioEngine(track.audioUrl, {
    bpm: track.bpm,
    durationFallback: track.durationFallback,
    noDrums: Boolean(track.noDrums),
  });
  const mvApp = new SlideMVApp(container, track);

  let lyricLines = [];
  try {
    const res = await fetch(track.lrcUrl);
    if (res.ok) {
      const lrcText = await res.text();
      lyricLines = parseLrc(lrcText);
    }
  } catch (err) {
    console.warn('Failed to load lyrics:', track.lrcUrl, err);
  }

  let exporter = null;
  const slides = track.slides;
  let lastState = { time: 0, trackId: track.id, section: slides[0].id, slideIndex: 0 };
  let seekOverrideTime = null;
  let offlineMode = false;

  function seekKeepPlaying(t) {
    const wasPlaying = !audio.audio.paused;
    audio.seek(t);
    seekOverrideTime = wasPlaying ? null : t;
    renderAt(t);
    if (wasPlaying) audio.play();
  }

  const overlay = new LyricsOverlay(hudRoot, {
    track,
    tracks: TRACKS,
    onStart: () => {
      seekOverrideTime = null;
      audio.play();
    },
    onTogglePlay: () => {
      seekOverrideTime = null;
      audio.toggle();
    },
    onToggleMute: () => {
      audio.toggleMute();
    },
    onSeek: (t) => seekKeepPlaying(t),
    onVolume: (v) => audio.setVolume(v),
    onExport: () => exporter?.toggle(),
  });

  audio.loadWaveform().then((peaks) => {
    if (peaks) overlay.setWaveform(peaks);
  });

  const backendName = await mvApp.init();
  overlay.setBackend(backendName);

  // Eagerly load local OFL Chinese brush calligraphy fonts for `06.卜算子·无端`
  if (track.features?.proceduralStageType === 'busuanzi-ink' && typeof FontFace === 'function') {
    await Promise.allSettled([
      new FontFace('BusuanziBrush', "url('./fonts/ZhiMangXing-Regular.ttf')", { display: 'block' })
        .load()
        .then((f) => document.fonts.add(f)),
      new FontFace('BusuanziKai', "url('./fonts/MaShanZheng-Regular.ttf')", { display: 'block' })
        .load()
        .then((f) => document.fonts.add(f)),
      document.fonts.ready,
    ]);
  }

  exporter = new MVExporter(mvApp.renderer.domElement, audio, (isRec) => {
    overlay.setRecording(isRec);
  });

  audio.audio.addEventListener('loadedmetadata', () => {
    overlay.setDuration(audio.getDuration());
  });

  function renderAt(t) {
    const sb = track.evaluateStoryboard(t);
    const audioFrame = audio.update(t, sb.intensity);
    const lyric = getActiveLyric(lyricLines, t, track.lyricOptions);
    lyric.allLines = lyricLines;
    mvApp.renderAt(t, sb, lyric, audioFrame);

    if (!offlineMode) {
      overlay.update({
        time: t,
        duration: audio.getDuration(),
        isPlaying: audio.isPlaying || !audio.audio.paused,
        isMuted: audio.isMuted(),
        sb,
        lyric,
      });
    }

    lastState = {
      time: Number(t.toFixed(3)),
      trackId: track.id,
      section: sb.slide.id,
      act: sb.slide.act,
      slideIndex: sb.index,
      slideTitle: sb.slide.title,
      lyricMode: sb.lyricMode,
      lyric: lyric.current?.text || '',
      backend: backendName,
      isPlaying: audio.isPlaying,
      audio: audio.getTrackStatus(),
    };
    return lastState;
  }

  let idleClock = 0;
  function animate(now) {
    if (offlineMode) return;
    requestAnimationFrame(animate);
    const isPlaying = !audio.audio.paused;
    let t = audio.getTime();

    if (isPlaying) {
      seekOverrideTime = null;
    } else if (seekOverrideTime !== null) {
      t = seekOverrideTime;
    } else if (overlay.isSplashVisible) {
      const showcase = track.idleShowcase || { start: 68.5, span: 14, speed: 0.65 };
      idleClock = (now * 0.001) % showcase.span;
      t = showcase.start + idleClock * showcase.speed;
    }

    renderAt(t);
  }

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (e.code === 'Space') {
      e.preventDefault();
      overlay.hideSplash();
      seekOverrideTime = null;
      audio.toggle();
    } else if (e.key.toLowerCase() === 'm') {
      audio.toggleMute();
    } else if (e.code === 'ArrowLeft') {
      seekKeepPlaying(Math.max(0, audio.getTime() - 5));
    } else if (e.code === 'ArrowRight') {
      seekKeepPlaying(Math.min(audio.getDuration(), audio.getTime() + 5));
    } else if (e.key === '[') {
      const prevIdx = Math.max(0, lastState.slideIndex - 1);
      overlay.hideSplash();
      seekKeepPlaying(slides[prevIdx].start + 0.6);
    } else if (e.key === ']') {
      const nextIdx = Math.min(slides.length - 1, lastState.slideIndex + 1);
      overlay.hideSplash();
      seekKeepPlaying(slides[nextIdx].start + 0.6);
    } else if (e.key.toLowerCase() === 'h') {
      document.body.classList.toggle('hud-hidden');
    } else if (e.key.toLowerCase() === 'f') {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    } else if (e.key >= '1' && e.key <= '9') {
      const idx = Number.parseInt(e.key, 10) - 1;
      if (slides[idx]) {
        overlay.hideSplash();
        seekKeepPlaying(slides[idx].start + 0.6);
      }
    }
  });

  window.__MV__ = {
    seek: (t) => {
      audio.pause();
      audio.seek(t);
      seekOverrideTime = t;
      return renderAt(t);
    },
    seekKeepPlaying: (t) => {
      overlay.hideSplash();
      seekKeepPlaying(t);
      return lastState;
    },
    play: () => {
      overlay.hideSplash();
      seekOverrideTime = null;
      return audio.play();
    },
    pause: () => audio.pause(),
    hideSplash: () => overlay.hideSplash(),
    enableOfflineMode: (w = 1920, h = 1080) => {
      offlineMode = true;
      audio.pause();
      overlay.hideSplash();
      document.body.classList.add('hud-hidden', 'offline-render');
      mvApp.setOfflineResolution(w, h);
      return { width: w, height: h, duration: audio.getDuration(), backend: backendName, trackId: track.id };
    },
    renderFrame: (t) => {
      renderAt(t);
      return lastState;
    },
    setLayerVisibility: ({ stage, lyric, particles, watermark } = {}) => {
      if (typeof stage === 'boolean' && mvApp.stageMesh) mvApp.stageMesh.visible = stage;
      if (typeof lyric === 'boolean' && mvApp.lyricMesh) {
        mvApp.lyricMesh.visible = lyric;
        if (mvApp.codeStage && 'showLyrics' in mvApp.codeStage) {
          mvApp.codeStage.showLyrics = lyric;
        }
      }
      if (typeof particles === 'boolean' && mvApp.particles?.group) mvApp.particles.group.visible = particles;
      if (typeof watermark === 'boolean' && mvApp.watermarkMesh) mvApp.watermarkMesh.visible = watermark;
    },
    getDuration: () => audio.getDuration(),
    getState: () => lastState,
  };

  requestAnimationFrame(animate);
}

bootstrap().catch((err) => {
  console.error('MV bootstrap failed:', err);
});
