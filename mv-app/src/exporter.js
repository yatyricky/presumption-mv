/**
 * One-click browser WebM exporter (60fps canvas + mixed Web Audio stream).
 */
export class MVExporter {
  constructor(canvas, audioEngine, onStateChange = () => {}) {
    this.canvas = canvas;
    this.audio = audioEngine;
    this.onStateChange = onStateChange;
    this.recorder = null;
    this.chunks = [];
    this.isRecording = false;
    this._stopTimer = null;
  }

  _pickMimeType() {
    const candidates = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ];
    for (const mime of candidates) {
      if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(mime)) {
        return mime;
      }
    }
    return '';
  }

  async toggle() {
    if (this.isRecording) {
      this.stop();
    } else {
      await this.start();
    }
  }

  async start() {
    if (this.isRecording) return;
    if (typeof MediaRecorder === 'undefined' || !this.canvas.captureStream) {
      alert('当前浏览器不支持 MediaRecorder 导出，请使用最新版 Chrome / Edge。');
      return;
    }

    const canvasStream = this.canvas.captureStream(60);
    const audioStream = this.audio.getAudioStream();
    const tracks = [...canvasStream.getVideoTracks()];
    if (audioStream) {
      tracks.push(...audioStream.getAudioTracks());
    }
    const combined = new MediaStream(tracks);

    const mimeType = this._pickMimeType();
    const options = {
      videoBitsPerSecond: 12_000_000,
      ...(mimeType ? { mimeType } : {}),
    };

    this.chunks = [];
    this.recorder = new MediaRecorder(combined, options);
    this.recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) this.chunks.push(ev.data);
    };
    this.recorder.onstop = () => {
      this._download();
      this.isRecording = false;
      this.onStateChange(false);
    };

    this.isRecording = true;
    this.onStateChange(true);

    this.audio.seek(0);
    await this.audio.play();
    this.recorder.start(250);

    const durMs = Math.max(5000, this.audio.getDuration() * 1000 + 400);
    clearTimeout(this._stopTimer);
    this._stopTimer = setTimeout(() => {
      if (this.isRecording) this.stop();
    }, durMs);
  }

  stop() {
    clearTimeout(this._stopTimer);
    if (!this.isRecording || !this.recorder) return;
    this.audio.pause();
    if (this.recorder.state !== 'inactive') {
      this.recorder.stop();
    }
  }

  _download() {
    if (this.chunks.length === 0) return;
    const blob = new Blob(this.chunks, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '硬通货-MV.webm';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      a.remove();
      URL.revokeObjectURL(url);
    }, 1000);
  }
}
