/**
 * Rock-solid direct-to-speaker audio playback engine for 《硬通货》 (122 BPM)
 * + Offline decodeAudioData waveform peaks & 30 Hz energy envelope analysis.
 *
 * Plays directly from a DOM-mounted <audio> element (no crossOrigin hijack,
 * no createMediaElementSource blocking playback in Chromium/WebView).
 */
export const TRACK_BPM = 122;
export const BEAT_DURATION = 60 / TRACK_BPM;
const BIN_COUNT = 32;
const WAVEFORM_BARS = 240;
const ENVELOPE_FPS = 30;

export class AudioEngine {
  constructor(src = './tracks/03-hard-currency/track.mp3', { bpm = 122, durationFallback = 237.0, noDrums = false } = {}) {
    this.src = src;
    this.bpm = bpm;
    this.beatDuration = 60 / Math.max(30, bpm);
    this.durationFallback = durationFallback;
    this.noDrums = Boolean(noDrums);

    // Mount hidden <audio> element directly in DOM without crossOrigin
    const existing = document.getElementById('mv-audio');
    if (existing) {
      this.audio = existing;
      if (this.audio.getAttribute('src') !== src) {
        this.audio.setAttribute('src', src);
      }
    } else {
      this.audio = document.createElement('audio');
      this.audio.id = 'mv-audio';
      this.audio.src = src;
      this.audio.preload = 'auto';
      this.audio.playsInline = true;
      this.audio.style.display = 'none';
      document.body.appendChild(this.audio);
    }

    this.bass = 0;
    this.mid = 0;
    this.high = 0;
    this.energy = 0;
    this.kickPulse = 0;
    this.beatPhase = 0;
    this.bins = new Float32Array(BIN_COUNT);

    this.waveformPeaks = null;
    this.energyEnvelope = null;
    this.bassEnvelope = null;
    this.bassPulse = 0;
    this.hasWaveform = false;
    this.lastError = null;

    this.isPlaying = false;
    this.virtualTime = 0;
    this.volume = 0.85;
    this.audio.volume = this.volume;

    // Lazy fallback only used if captureStream() is unavailable during WebM export
    this._exportCtx = null;
    this._exportDest = null;

    this._onPlay = () => {
      this.isPlaying = true;
      this.lastError = null;
    };
    this._onPause = () => {
      this.isPlaying = false;
    };
    this._onEnded = () => {
      this.isPlaying = false;
    };
    this._onError = () => {
      const code = this.audio.error ? this.audio.error.code : 'unknown';
      this.lastError = `Audio error (code ${code})`;
      console.warn(this.lastError, this.src);
    };

    this.audio.addEventListener('play', this._onPlay);
    this.audio.addEventListener('pause', this._onPause);
    this.audio.addEventListener('ended', this._onEnded);
    this.audio.addEventListener('error', this._onError);
  }

  /**
   * Call play() synchronously inside user gesture so WebView/Chromium never drops it.
   */
  play() {
    this.lastError = null;
    let p;
    try {
      p = this.audio.play();
    } catch (err) {
      this.lastError = err?.message || String(err);
      console.warn('Audio playback threw:', err);
      return Promise.resolve(false);
    }
    if (p && typeof p.then === 'function') {
      return p
        .then(() => {
          this.isPlaying = true;
          return true;
        })
        .catch((err) => {
          this.lastError = err?.message || String(err);
          console.warn('Audio playback prevented:', err);
          return false;
        });
    }
    this.isPlaying = !this.audio.paused;
    return Promise.resolve(this.isPlaying);
  }

  pause() {
    this.audio.pause();
    this.isPlaying = false;
  }

  toggle() {
    if (this.isPlaying || !this.audio.paused) {
      this.pause();
      return Promise.resolve(false);
    }
    return this.play();
  }

  seek(t) {
    const duration = this.getDuration();
    const clamped = Math.max(0, Math.min(duration || 240, t));
    this.virtualTime = clamped;
    try {
      if (this.audio.readyState >= 1) {
        this.audio.currentTime = clamped;
      } else {
        this.audio.addEventListener(
          'loadedmetadata',
          () => {
            try {
              this.audio.currentTime = clamped;
            } catch {
              // ignore
            }
          },
          { once: true }
        );
      }
    } catch {
      // Ignore seek errors before metadata is loaded
    }
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    this.audio.volume = this.volume;
    if (this.volume > 0 && this.audio.muted) {
      this.audio.muted = false;
    }
  }

  setMuted(muted) {
    this.audio.muted = Boolean(muted);
  }

  isMuted() {
    return this.audio.muted || this.volume <= 0.001;
  }

  toggleMute() {
    this.audio.muted = !this.audio.muted;
    return this.audio.muted;
  }

  getTime() {
    if (!this.audio.paused && Number.isFinite(this.audio.currentTime)) {
      this.virtualTime = this.audio.currentTime;
    }
    return this.virtualTime;
  }

  getDuration() {
    return Number.isFinite(this.audio.duration) && this.audio.duration > 0
      ? this.audio.duration
      : this.durationFallback;
  }

  getTrackStatus() {
    return {
      readyState: this.audio.readyState,
      duration: Number(this.getDuration().toFixed(2)),
      currentTime: Number(this.getTime().toFixed(2)),
      paused: this.audio.paused,
      muted: this.audio.muted,
      volume: Number(this.volume.toFixed(2)),
      hasWaveform: this.hasWaveform,
      error: this.lastError,
    };
  }

  /**
   * Used ONLY when exporting WebM video. Prefers native captureStream so normal
   * speaker playback is never hijacked during watching.
   */
  getAudioStream() {
    if (typeof this.audio.captureStream === 'function') {
      return this.audio.captureStream();
    }
    if (typeof this.audio.mozCaptureStream === 'function') {
      return this.audio.mozCaptureStream();
    }
    if (!this._exportCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this._exportCtx = new AudioCtx();
      const srcNode = this._exportCtx.createMediaElementSource(this.audio);
      this._exportDest = this._exportCtx.createMediaStreamDestination();
      srcNode.connect(this._exportCtx.destination);
      srcNode.connect(this._exportDest);
    }
    if (this._exportCtx.state === 'suspended') {
      this._exportCtx.resume().catch(() => {});
    }
    return this._exportDest ? this._exportDest.stream : null;
  }

  /**
   * Decodes ./media/track.mp3 offline to extract real waveform peaks (240 bars)
   * and a 30 Hz loudness envelope that drives visuals seamlessly during both
   * playback and timeline scrubbing.
   */
  async loadWaveform() {
    try {
      const res = await fetch(this.src);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const arrayBuf = await res.arrayBuffer();

      const AudioCtx = window.OfflineAudioContext || window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) throw new Error('AudioContext unavailable');

      let decoded;
      if (window.OfflineAudioContext) {
        const ctx = new window.OfflineAudioContext(1, 44100, 44100);
        decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
      } else {
        const ctx = new AudioCtx();
        decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
        ctx.close?.().catch(() => {});
      }

      const ch0 = decoded.getChannelData(0);
      const ch1 = decoded.numberOfChannels > 1 ? decoded.getChannelData(1) : null;
      const totalSamples = ch0.length;
      const sampleRate = decoded.sampleRate;

      // 1) Compute 240 visual waveform bars
      const peaks = new Float32Array(WAVEFORM_BARS);
      const samplesPerBar = Math.max(1, Math.floor(totalSamples / WAVEFORM_BARS));
      let maxPeak = 0.001;
      for (let i = 0; i < WAVEFORM_BARS; i++) {
        const start = i * samplesPerBar;
        const end = Math.min(totalSamples, start + samplesPerBar);
        const step = Math.max(1, Math.floor((end - start) / 180));
        let sumSq = 0;
        let count = 0;
        for (let s = start; s < end; s += step) {
          const sample = ch1 ? (ch0[s] + ch1[s]) * 0.5 : ch0[s];
          sumSq += sample * sample;
          count++;
        }
        const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
        peaks[i] = rms;
        if (rms > maxPeak) maxPeak = rms;
      }
      for (let i = 0; i < WAVEFORM_BARS; i++) {
        peaks[i] = Math.min(1, Math.pow(peaks[i] / maxPeak, 0.82));
      }
      this.waveformPeaks = peaks;

      // 2) Compute 30 Hz energy envelope for real track-driven reactivity
      const envLen = Math.max(1, Math.ceil((totalSamples / sampleRate) * ENVELOPE_FPS));
      const envelope = new Float32Array(envLen);
      const stepSamples = Math.max(1, Math.floor(sampleRate / ENVELOPE_FPS));
      let maxEnv = 0.001;
      for (let i = 0; i < envLen; i++) {
        const start = i * stepSamples;
        const end = Math.min(totalSamples, start + stepSamples);
        const stride = Math.max(1, Math.floor((end - start) / 64));
        let sumSq = 0;
        let cnt = 0;
        for (let s = start; s < end; s += stride) {
          const v = ch1 ? (ch0[s] + ch1[s]) * 0.5 : ch0[s];
          sumSq += v * v;
          cnt++;
        }
        const rms = cnt > 0 ? Math.sqrt(sumSq / cnt) : 0;
        envelope[i] = rms;
        if (rms > maxEnv) maxEnv = rms;
      }
      for (let i = 0; i < envLen; i++) {
        envelope[i] = Math.min(1, envelope[i] / maxEnv);
      }
      this.energyEnvelope = envelope;

      // 3) Compute deterministic 30 Hz low-pass (<150 Hz) bass/kick contrast pulse envelope
      const rc = 1 / (2 * Math.PI * 150);
      const dt = 1 / sampleRate;
      const lpAlpha = dt / (rc + dt);
      const rawBass = new Float32Array(envLen);
      let lp = 0;
      let maxBass = 0.001;
      for (let i = 0; i < envLen; i++) {
        const start = i * stepSamples;
        const end = Math.min(totalSamples, start + stepSamples);
        let sumSq = 0;
        let cnt = 0;
        for (let s = start; s < end; s++) {
          const v = ch1 ? (ch0[s] + ch1[s]) * 0.5 : ch0[s];
          lp += lpAlpha * (v - lp);
          sumSq += lp * lp;
          cnt++;
        }
        const rms = cnt > 0 ? Math.sqrt(sumSq / cnt) : 0;
        rawBass[i] = rms;
        if (rms > maxBass) maxBass = rms;
      }
      const bassContrast = new Float32Array(envLen);
      const winHalf = 45; // ±1.5s local baseline at 30 Hz
      for (let i = 0; i < envLen; i++) {
        const w0 = Math.max(0, i - winHalf);
        const w1 = Math.min(envLen - 1, i + winHalf);
        let sum = 0;
        for (let j = w0; j <= w1; j++) sum += rawBass[j];
        const localMean = sum / Math.max(1, w1 - w0 + 1);
        const v = (rawBass[i] - localMean * 0.72) / Math.max(0.06 * maxBass, maxBass * 0.42);
        bassContrast[i] = Math.max(0, Math.min(1, v));
      }
      this.bassEnvelope = bassContrast;
      this.hasWaveform = true;
      return peaks;
    } catch (err) {
      console.warn('Waveform decode failed, using procedural waveform fallback:', err);
      // Graceful procedural fallback waveform matching song energy arc
      const fallback = new Float32Array(WAVEFORM_BARS);
      for (let i = 0; i < WAVEFORM_BARS; i++) {
        const u = i / (WAVEFORM_BARS - 1);
        const arc =
          u < 0.07 ? 0.32 :
          u < 0.28 ? 0.65 :
          u < 0.42 ? 0.92 :
          u < 0.62 ? 0.85 :
          u < 0.71 ? 0.28 :
          u < 0.9 ? 0.98 : 0.35;
        fallback[i] = Math.max(0.12, Math.min(1, arc * (0.65 + 0.35 * Math.abs(Math.sin(i * 0.73)))));
      }
      this.waveformPeaks = fallback;
      this.hasWaveform = true;
      return fallback;
    }
  }

  /**
   * Computes smoothed bass, mid, high, energy, kickPulse, and 32 equalizer bins
   * from the decoded track loudness envelope + deterministic 122 BPM clock.
   */
  update(timeOverride = null, sectionIntensity = 0.7) {
    const t = timeOverride !== null ? timeOverride : this.getTime();
    const beatFloat = t / this.beatDuration;
    this.beatPhase = beatFloat - Math.floor(beatFloat);

    // Punchy four-on-the-floor kick envelope
    const synthKick = Math.pow(Math.max(0, 1 - this.beatPhase * 2.6), 2.4);
    const offbeat = Math.pow(Math.max(0, Math.sin((this.beatPhase + 0.5) * Math.PI * 2)), 2);

    // Sample real decoded track loudness envelope if available
    let envVal = sectionIntensity;
    let transient = 0;
    if (this.energyEnvelope && this.energyEnvelope.length > 1) {
      const idx = Math.max(0, Math.min(this.energyEnvelope.length - 1, Math.floor(t * ENVELOPE_FPS)));
      const prevIdx = Math.max(0, idx - 1);
      envVal = this.energyEnvelope[idx];
      transient = Math.max(0, envVal - this.energyEnvelope[prevIdx]) * 3.8;
    }

    // Deterministic bass/kick contrast pulse (safe for scrubbing & parallel MP4 sharding)
    let bassPulse = 0;
    if (this.bassEnvelope && this.bassEnvelope.length > 1) {
      const idx = Math.max(0, Math.min(this.bassEnvelope.length - 1, Math.floor(t * ENVELOPE_FPS)));
      let best = 0;
      for (let k = 0; k <= 8; k++) {
        const j = idx - k;
        if (j < 0) break;
        const val = this.bassEnvelope[j] * Math.exp(-k * 0.24);
        if (val > best) best = val;
      }
      bassPulse = Math.pow(Math.max(0, Math.min(1, best)), 1.15);
    }
    this.bassPulse = bassPulse;

    const energyBase = Math.max(0.16, Math.min(1, envVal * 0.72 + sectionIntensity * 0.35));
    const arp = 0.5 + 0.5 * Math.sin(t * (this.noDrums ? 1.05 : Math.PI * 4) + ((beatFloat % 4) / 4) * Math.PI * 2);

    if (this.noDrums) {
      // Pure acoustic dream-pop envelope: zero drum kicks, zero beat pumping
      const breathe = 0.5 + 0.5 * Math.sin(t * 0.62);
      const targetBass = Math.min(1, energyBase * (0.48 + breathe * 0.16));
      const targetMid = Math.min(1, energyBase * (0.44 + arp * 0.18));
      const targetHigh = Math.min(1, energyBase * (0.36 + (0.5 + 0.5 * Math.cos(t * 0.85)) * 0.18));
      const smooth = 0.14;
      this.bass += (targetBass - this.bass) * smooth;
      this.mid += (targetMid - this.mid) * smooth;
      this.high += (targetHigh - this.high) * smooth;
      this.energy = Math.min(1, (this.bass + this.mid + this.high) / 2.6);
      this.kickPulse = 0;

      for (let i = 0; i < BIN_COUNT; i++) {
        const u = i / (BIN_COUNT - 1);
        const wave = 0.5 + 0.5 * Math.sin(t * (0.9 + u * 1.4) + i * 0.45);
        const target = Math.min(1, energyBase * (0.28 + wave * 0.34));
        this.bins[i] += (target - this.bins[i]) * 0.16;
      }

      return {
        time: t,
        bass: this.bass,
        mid: this.mid,
        high: this.high,
        energy: this.energy,
        kickPulse: 0,
        bassPulse,
        beatPhase: this.beatPhase,
        bins: this.bins,
      };
    }

    const targetBass = Math.min(1, energyBase * (0.38 + synthKick * 0.52) + transient * 0.35);
    const targetMid = Math.min(1, energyBase * (0.34 + arp * 0.48));
    const targetHigh = Math.min(1, energyBase * (0.28 + offbeat * 0.52));

    const smooth = 0.32;
    this.bass += (targetBass - this.bass) * smooth;
    this.mid += (targetMid - this.mid) * smooth;
    this.high += (targetHigh - this.high) * smooth;
    this.energy = Math.min(1, (this.bass + this.mid + this.high) / 2.4);
    this.kickPulse = Math.min(1, Math.max(synthKick * energyBase, transient * 0.85));

    for (let i = 0; i < BIN_COUNT; i++) {
      const u = i / (BIN_COUNT - 1);
      const centerShape = 1.0 - Math.abs(u - 0.5) * 0.85;
      const wave =
        0.5 +
        0.5 * Math.sin(t * (3.8 + u * 5.2) + i * 0.65) * Math.cos(t * 2.1 - i * 0.28);
      const kickBoost = 1 - Math.abs(u - 0.5) * 1.4 > 0 ? this.kickPulse * 0.42 : 0;
      const target = Math.min(1, energyBase * (0.2 + centerShape * 0.35 + wave * 0.32) + kickBoost);
      this.bins[i] += (target - this.bins[i]) * 0.38;
    }

    return {
      time: t,
      bass: this.bass,
      mid: this.mid,
      high: this.high,
      energy: this.energy,
      kickPulse: this.kickPulse,
      bassPulse,
      beatPhase: this.beatPhase,
      bins: this.bins,
    };
  }
}
