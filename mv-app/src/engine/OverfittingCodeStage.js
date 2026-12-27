import * as THREE from 'three/webgpu';
import { W, H, compositeTransition } from './overfit/motionKit.js';
import { renderScenePart1 } from './overfit/scenesPart1.js';
import { renderScenePart2 } from './overfit/scenesPart2.js';
import { renderScenePart3 } from './overfit/scenesPart3.js';

/**
 * Director orchestrator for `05.过拟合` (OVERFITTING) — 22-Act Kinetic WebGPU Stage.
 * Renders pure deterministic Canvas2D frames into offscreen buffers and blends
 * act cuts with 7 bespoke kinetic transitions (`whip-left`, `whip-up`, `zoom-through`,
 * `shutter-glitch`, `flash-invert`, `roll-flip`, `paper-tear`, `dissolve`).
 */
export class OverfittingCodeStage {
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

    this._curCanvas = document.createElement('canvas');
    this._curCanvas.width = W;
    this._curCanvas.height = H;
    this._curCtx = this._curCanvas.getContext('2d');
  }

  _dispatch(ctx, id, t, sb, lyric, audio) {
    if (renderScenePart1(ctx, id, t, sb, lyric, audio)) return;
    if (renderScenePart2(ctx, id, t, sb, lyric, audio)) return;
    if (renderScenePart3(ctx, id, t, sb, lyric, audio)) return;
  }

  render(t, sb, lyric, audio) {
    const curId = sb.slide.id;
    const prevId = sb.prevSlide?.id || curId;
    const mix = sb.mix ?? 1.0;

    if (mix < 0.996 && prevId !== curId) {
      this._dispatch(this._prevCtx, prevId, t, { ...sb, slide: sb.prevSlide }, lyric, audio);
      this._dispatch(this._curCtx, curId, t, sb, lyric, audio);
      compositeTransition(this.ctx, this._prevCanvas, this._curCanvas, mix, sb.transStyle || 'whip-left', t, {
        transparent: (sb.blackHoleAmt ?? 0) > 0.01,
      });
    } else {
      this._dispatch(this.ctx, curId, t, sb, lyric, audio);
    }

    this.texture.needsUpdate = true;
  }
}
