export class LyricsOverlay {
  constructor(root, { track, tracks = [], ...callbacks } = {}) {
    this.root = root;
    this.track = track;
    this.tracks = tracks;
    this.cb = callbacks;
    this.totalDuration = track?.durationFallback || 237;
    this.isSplashVisible = true;
    this.waveformPeaks = null;
    this.lastProgressRatio = 0;
    this._render();

    this._onResize = () => this._drawWaveform(this.lastProgressRatio);
    window.addEventListener('resize', this._onResize);
  }

  _formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  _render() {
    const slides = this.track?.slides || [];
    const segmentsHtml = slides.map((s) => {
      const widthPct = ((s.end - s.start) / this.totalDuration) * 100;
      return `<div class="timeline-seg" style="width:${widthPct.toFixed(3)}%;background:${s.swatch}" title="ACT ${s.act} · ${s.label}"></div>`;
    }).join('');

    const switcherHtml = this.tracks.length > 1
      ? `<div class="track-switcher" title="切换曲目">${this.tracks.map((tr) =>
          `<a class="track-switch-btn${tr.id === this.track.id ? ' active' : ''}" href="?track=${encodeURIComponent(tr.id)}">${tr.shortLabel}</a>`
        ).join('')}</div>`
      : '';

    const firstSlide = slides[0] || { act: '01', label: 'INTRO', title: '' };
    const trackTitle = this.track?.title || '硬通货';
    const trackBpm = this.track?.bpm || 122;

    this.root.innerHTML = `
      <div class="top-bar">
        <div class="act-pill">
          <span class="act-dot"></span>
          <span class="act-code" id="act-code">ACT ${firstSlide.act} // ${firstSlide.label}</span>
          <span class="act-title" id="act-title">SLIDE 01/${slides.length} · ${firstSlide.title}</span>
        </div>
        <div class="badges">
          ${switcherHtml}
          <span class="badge badge-rec" id="badge-rec">● REC</span>
          <span class="badge">${this.track?.bpmLabel || `${trackBpm} BPM`}</span>
          <span class="badge badge-backend" id="badge-backend">WebGPU</span>
        </div>
      </div>

      <div class="splash-overlay" id="splash-overlay">
        <div class="splash-kicker">${this.track?.splashKicker || 'WEBGPU KINETIC MV · 1080P 60FPS READY'}</div>
        <div class="splash-title">${trackTitle}</div>
        <div class="splash-sub">${this.track?.splashSub || `${trackBpm} BPM · 点击任意处播放音乐与 MV`}</div>
        <button class="play-cta" id="splash-play-btn">▶ 播放 MV</button>
      </div>

      <div class="control-bar" id="control-bar">
        <div class="timeline-wrap" id="timeline-wrap">
          <div class="timeline-track">${segmentsHtml}</div>
          <canvas class="waveform-canvas" id="waveform-canvas"></canvas>
          <div class="timeline-fill" id="timeline-fill"></div>
          <div class="timeline-thumb" id="timeline-thumb"></div>
          <div class="timeline-tooltip" id="timeline-tooltip">00:00</div>
        </div>
        <div class="controls-row">
          <div class="controls-left">
            <button class="ctrl-btn primary" id="btn-play">▶ 播放</button>
            <div class="track-pill" id="track-pill" title="当前音轨：${trackTitle}">
              <span class="eq-bars"><i></i><i></i><i></i></span>
              <span class="track-name">♪ ${trackTitle}</span>
            </div>
            <span class="time-readout" id="time-readout">00:00 / ${this._formatTime(this.totalDuration)}</span>
            <button class="ctrl-btn icon-btn" id="btn-mute" title="静音/取消静音 (M)">🔊</button>
            <input class="vol-slider" id="vol-slider" type="range" min="0" max="1" step="0.01" value="0.85" title="音量" />
          </div>
          <div class="controls-right">
            <span class="hints">Space 播放 · M 静音 · ←/→ ±5s · [ / ] 切幕 · H 隐藏界面 · F 全屏</span>
            <button class="ctrl-btn" id="btn-cinema" title="电影黑边">黑边</button>
            <button class="ctrl-btn" id="btn-export" title="浏览器录制导出 WebM">导出 WebM</button>
          </div>
        </div>
      </div>
    `;

    this.el = {
      actCode: this.root.querySelector('#act-code'),
      actTitle: this.root.querySelector('#act-title'),
      backend: this.root.querySelector('#badge-backend'),
      splash: this.root.querySelector('#splash-overlay'),
      splashPlay: this.root.querySelector('#splash-play-btn'),
      timelineWrap: this.root.querySelector('#timeline-wrap'),
      waveform: this.root.querySelector('#waveform-canvas'),
      timelineFill: this.root.querySelector('#timeline-fill'),
      timelineThumb: this.root.querySelector('#timeline-thumb'),
      timelineTip: this.root.querySelector('#timeline-tooltip'),
      btnPlay: this.root.querySelector('#btn-play'),
      trackPill: this.root.querySelector('#track-pill'),
      btnMute: this.root.querySelector('#btn-mute'),
      timeReadout: this.root.querySelector('#time-readout'),
      volSlider: this.root.querySelector('#vol-slider'),
      btnCinema: this.root.querySelector('#btn-cinema'),
      btnExport: this.root.querySelector('#btn-export'),
    };

    const startFromSplash = () => {
      this.hideSplash();
      this.cb.onStart?.();
    };
    this.el.splashPlay.addEventListener('click', (e) => {
      e.stopPropagation();
      startFromSplash();
    });
    this.el.splash.addEventListener('click', startFromSplash);

    this.el.btnPlay.addEventListener('click', () => {
      this.hideSplash();
      this.cb.onTogglePlay?.();
    });
    this.el.btnMute.addEventListener('click', () => this.cb.onToggleMute?.());
    this.el.volSlider.addEventListener('input', (e) => this.cb.onVolume?.(Number.parseFloat(e.target.value)));
    this.el.btnCinema.addEventListener('click', () => {
      const active = document.body.classList.toggle('cinema-bars');
      this.el.btnCinema.classList.toggle('active', active);
    });
    this.el.btnExport.addEventListener('click', () => {
      this.hideSplash();
      this.cb.onExport?.();
    });

    const getSeekFromEvent = (ev) => {
      const rect = this.el.timelineWrap.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
      return { ratio, time: ratio * this.totalDuration };
    };

    let dragging = false;
    this.el.timelineWrap.addEventListener('pointerdown', (ev) => {
      dragging = true;
      this.el.timelineWrap.setPointerCapture(ev.pointerId);
      const { time } = getSeekFromEvent(ev);
      this.cb.onSeek?.(time);
    });
    this.el.timelineWrap.addEventListener('pointermove', (ev) => {
      const { ratio, time } = getSeekFromEvent(ev);
      const sec = slides.find((s) => time >= s.start && time < s.end) || slides[slides.length - 1];
      this.el.timelineTip.style.left = `${ratio * 100}%`;
      this.el.timelineTip.textContent = `${this._formatTime(time)} · ${sec.label}`;
      if (dragging) this.cb.onSeek?.(time);
    });
    this.el.timelineWrap.addEventListener('pointerup', () => {
      dragging = false;
    });
  }

  setBackend(name) {
    if (this.el.backend) this.el.backend.textContent = name;
  }

  setDuration(dur) {
    if (Number.isFinite(dur) && dur > 0) this.totalDuration = dur;
  }

  setWaveform(peaks) {
    this.waveformPeaks = peaks;
    this._drawWaveform(this.lastProgressRatio);
  }

  _drawWaveform(progressRatio = 0) {
    const canvas = this.el.waveform;
    if (!canvas || !this.waveformPeaks || this.waveformPeaks.length === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(100, canvas.clientWidth || 600);
    const height = Math.max(20, canvas.clientHeight || 28);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const peaks = this.waveformPeaks;
    const count = peaks.length;
    const step = width / count;
    const barW = Math.max(1.5, step * 0.62);
    const midY = height / 2;

    const style = getComputedStyle(document.documentElement);
    const accent = style.getPropertyValue('--accent').trim() || '#00f0ff';
    const hot = style.getPropertyValue('--hot').trim() || '#ff2d95';
    const grad = ctx.createLinearGradient(0, 0, width, 0);
    grad.addColorStop(0, accent);
    grad.addColorStop(0.55, hot);
    grad.addColorStop(1, '#f4c97a');

    for (let i = 0; i < count; i++) {
      const x = i * step;
      const barH = Math.max(3, peaks[i] * (height - 4));
      const played = i / count <= progressRatio;
      ctx.fillStyle = played ? grad : 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(x, midY - barH / 2, barW, barH);
    }
  }

  setRecording(isRec) {
    document.body.classList.toggle('recording', isRec);
    this.el.btnExport.textContent = isRec ? '停止录制' : '导出 WebM';
    this.el.btnExport.classList.toggle('active', isRec);
  }

  hideSplash() {
    this.isSplashVisible = false;
    this.el.splash.classList.add('hidden');
  }

  update({ time, duration, isPlaying, isMuted, sb }) {
    if (duration > 0) this.totalDuration = duration;

    document.documentElement.style.setProperty('--accent', sb.palette.primary);
    document.documentElement.style.setProperty('--secondary', sb.palette.secondary);
    document.documentElement.style.setProperty('--hot', sb.palette.accent);

    const slideNum = String(sb.index + 1).padStart(2, '0');
    this.el.actCode.textContent = `ACT ${sb.slide.act} // ${sb.slide.label}`;
    this.el.actTitle.textContent = `SLIDE ${slideNum}/${sb.total} · ${sb.slide.title}`;

    this.el.btnPlay.textContent = isPlaying ? '❚❚ 暂停' : '▶ 播放';
    this.el.trackPill.classList.toggle('playing', isPlaying);
    this.el.btnMute.textContent = isMuted ? '🔇' : '🔊';
    this.el.timeReadout.textContent = `${this._formatTime(time)} / ${this._formatTime(this.totalDuration)}`;

    const ratio = Math.max(0, Math.min(1, time / Math.max(1, this.totalDuration)));
    this.el.timelineFill.style.width = `${ratio * 100}%`;
    this.el.timelineThumb.style.left = `${ratio * 100}%`;

    if (this.waveformPeaks && Math.abs(ratio - this.lastProgressRatio) > 0.0015) {
      this.lastProgressRatio = ratio;
      this._drawWaveform(ratio);
    }
  }
}
