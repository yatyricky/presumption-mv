import * as THREE from 'three/webgpu';
import { pass, vec2 } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { chromaticAberration } from 'three/addons/tsl/display/ChromaticAberrationNode.js';
import {
  createKineticLyricMaterial,
  createMvUniforms,
  createSlideStageMaterial,
  createWatermarkMaterial,
} from '../shaders/mvShaders.js';
import { createBlackHoleMaterial } from '../shaders/blackHoleShader.js';
import { KineticLyricsEngine } from './KineticLyricsEngine.js';
import { TextParticleBurst } from './TextParticleBurst.js';
import { Bone2DSkinningDeformer } from './Bone2DSkinningDeformer.js';
import { Rigged2DProps } from './Rigged2DProps.js';
import { OverfittingCodeStage } from './OverfittingCodeStage.js';
import { InkWashBusuanziStage } from './InkWashBusuanziStage.js';

/**
 * Unified 16:9 WebGPU Orthographic MV Renderer (multi-track):
 * Layer 0: 2.5D Anime Slide Stage (Ken Burns + 4 GPU Transitions + Grain + Vignette)
 * Layer 1: Ambient Sparks / Bokeh / Streaks
 * Layer 2: 1920x1080 GPU Kinetic Typography (track-specific archetypes)
 * Layer 3: Text-Pixel-to-Particle Bursts
 * Layer 4: Fixed top-right creator watermark ("NEFINITY | <avatar> 闻星")
 * Post:    WebGPU HDR Bloom + Dynamic Chromatic Aberration
 */
export class SlideMVApp {
  constructor(container, trackConfig) {
    this.container = container;
    this.trackConfig = trackConfig;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.pipeline = null;
    this.backendName = 'Initializing';
    this.uniforms = createMvUniforms();

    this.slideTextures = {};
    this.fallbackTex = null;
    this.stageMat = null;
    this.blackHoleMesh = null;
    this.lyricEngine = null;
    this.particles = null;
    this.isOffline = false;
  }

  async init() {
    const width = Math.max(1, this.container.clientWidth || 1280);
    const height = Math.max(1, this.container.clientHeight || 720);

    this.renderer = new THREE.WebGPURenderer({
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.container.appendChild(this.renderer.domElement);
    await this.renderer.init();

    const isWebGPU = Boolean(this.renderer.backend && this.renderer.backend.isWebGPUBackend);
    this.backendName = isWebGPU ? 'WebGPU' : 'WebGL2';

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-8, 8, 4.5, -4.5, -10, 10);
    this.camera.position.set(0, 0, 5);

    // 1x1 fallback dark texture while slides load
    const fCanvas = document.createElement('canvas');
    fCanvas.width = 4;
    fCanvas.height = 4;
    const fCtx = fCanvas.getContext('2d');
    fCtx.fillStyle = '#07081a';
    fCtx.fillRect(0, 0, 4, 4);
    this.fallbackTex = new THREE.CanvasTexture(fCanvas);

    // Preload all unique slide images in parallel (skipped for pure procedural code stages)
    const slides = this.trackConfig.slides;
    this.isProceduralCodeStage = Boolean(this.trackConfig?.features?.proceduralCodeStage);
    this.codeStage = null;
    if (this.isProceduralCodeStage) {
      this.codeStage = this.trackConfig?.features?.proceduralStageType === 'busuanzi-ink'
        ? new InkWashBusuanziStage()
        : new OverfittingCodeStage();
      this.stageMat = createSlideStageMaterial(
        this.uniforms,
        this.codeStage.texture,
        this.codeStage.texture,
        { supportOverlayAlpha: Boolean(this.trackConfig?.features?.overfitting) }
      );
      this._currentPairKey = '__PROCEDURAL_CODE_STAGE__';
    } else {
      const loader = new THREE.TextureLoader();
      const uniqueUrls = [...new Set(slides.map((s) => s.url).filter(Boolean))];
      await Promise.all(
        uniqueUrls.map(async (url) => {
          try {
            const tex = await loader.loadAsync(url);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = 8;
            tex.wrapS = THREE.ClampToEdgeWrapping;
            tex.wrapT = THREE.ClampToEdgeWrapping;
            this.slideTextures[url] = tex;
          } catch (err) {
            console.warn('Slide texture failed to load:', url, err);
            this.slideTextures[url] = this.fallbackTex;
          }
        })
      );
      const firstTex = this.slideTextures[slides[0].url] || this.fallbackTex;
      this.stageMat = createSlideStageMaterial(this.uniforms, firstTex, firstTex);
      this._currentPairKey = `${slides[0].url}|${slides[0].url}`;
    }

    // Layer 0: Subdivided 16:9 Slide Stage plane (supports 2D LBS bone skinning!)
    this._texNodeA = null;
    this._texNodeB = null;
    const stageGeo = new THREE.PlaneGeometry(16, 9, 96, 54);
    const planeGeo = new THREE.PlaneGeometry(16, 9);
    this.stageMesh = new THREE.Mesh(stageGeo, this.stageMat);
    this.stageMesh.position.z = -1;
    this.stageMesh.renderOrder = 0;
    this.scene.add(this.stageMesh);
    this.skinDeformer = new Bone2DSkinningDeformer(stageGeo);

    // Layer -1: Optional GPU Schwarzschild Ray-Marched Gargantua Black Hole (`05.过拟合` Acts 16-17)
    if (this.trackConfig?.features?.overfitting) {
      const bhMat = createBlackHoleMaterial(this.uniforms);
      this.blackHoleMesh = new THREE.Mesh(planeGeo, bhMat);
      this.blackHoleMesh.position.z = -1.3;
      this.blackHoleMesh.renderOrder = -2;
      this.blackHoleMesh.visible = false;
      this.scene.add(this.blackHoleMesh);
    }

    this._stageMatCache = new Map();
    this._stageMatCache.set(this._currentPairKey, this.stageMat);

    // Layer 1b: Articulated 2D Skeletal Foreground Props (`08.答案`)
    this.riggedProps = new Rigged2DProps(this.scene, this.trackConfig);

    // Layer 2: Kinetic Typography 1920x1080 plane
    this.lyricEngine = new KineticLyricsEngine(this.trackConfig);
    const lyricMat = createKineticLyricMaterial(this.uniforms, this.lyricEngine.texture);
    this.lyricMesh = new THREE.Mesh(planeGeo, lyricMat);
    this.lyricMesh.position.z = 0.4;
    this.lyricMesh.renderOrder = 25;
    this.scene.add(this.lyricMesh);

    // Layer 1 & 3: Ambient Particles / Bespoke Textured Mirror-Atmosphere Sprites
    this.particles = new TextParticleBurst(this.scene, this.lyricEngine, this.trackConfig);

    // Layer 4: Baked-in top-right creator watermark ("NEFINITY | <avatar> 闻星")
    const avatarImg = await this._loadImage('./shared/producer.webp');
    this.watermarkMesh = this._createWatermarkMesh(avatarImg);
    this.scene.add(this.watermarkMesh);

    this._setupPostProcessing();

    this._onResize = () => {
      if (!this.isOffline) this.resize();
    };
    window.addEventListener('resize', this._onResize);

    return this.backendName;
  }

  _loadImage(url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (err) => {
        console.warn('Watermark avatar failed to load:', url, err);
        resolve(null);
      };
      img.src = url;
    });
  }

  _createWatermarkMesh(avatarImg) {
    const logicalW = 480;
    const logicalH = 76;
    const dpr = 2;

    const canvas = document.createElement('canvas');
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, logicalW, logicalH);

    const drawRoundRect = (x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    const padX = 20;
    const gapDiv = 14;
    const divW = 1.5;
    const avatarSize = 36;
    const gapName = 10;
    const pillH = 52;
    const radius = 26;
    const cy = logicalH / 2;

    const brandText = 'NEFINITY';
    const nameText = '闻星';
    const brandFont = '700 21px "Segoe UI", "Montserrat", "Inter", system-ui, sans-serif';
    const nameFont = '700 23px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif';

    ctx.font = brandFont;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
    const brandW = ctx.measureText(brandText).width;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

    ctx.font = nameFont;
    const nameW = ctx.measureText(nameText).width;

    const pillW = padX + brandW + gapDiv + divW + gapDiv + avatarSize + gapName + nameW + padX;
    const pillX = logicalW - 10 - pillW;
    const pillY = cy - pillH / 2;

    // Frosted-glass capsule pill with subtle drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = 'rgba(8, 12, 26, 0.58)';
    drawRoundRect(pillX, pillY, pillW, pillH, radius);
    ctx.fill();
    ctx.restore();

    // Subtle top inner glass highlight
    ctx.save();
    drawRoundRect(pillX + 1, pillY + 1, pillW - 2, pillH - 2, radius - 1);
    ctx.clip();
    const gloss = ctx.createLinearGradient(0, pillY, 0, pillY + pillH * 0.55);
    gloss.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    gloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gloss;
    ctx.fillRect(pillX, pillY, pillW, pillH * 0.55);
    ctx.restore();

    // Crisp outer rim border
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1.5;
    drawRoundRect(pillX, pillY, pillW, pillH, radius);
    ctx.stroke();
    ctx.restore();

    let cursorX = pillX + padX;

    // 1) "NEFINITY"
    ctx.save();
    ctx.font = brandFont;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
    ctx.fillStyle = 'rgba(242, 246, 255, 0.94)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(brandText, cursorX, cy + 0.5);
    ctx.restore();
    cursorX += brandW + gapDiv;

    // 2) Hairline vertical divider "|"
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.fillRect(cursorX, cy - 11, divW, 22);
    ctx.restore();
    cursorX += divW + gapDiv;

    // 3) Smart-cropped circular avatar (excludes bottom-right "豆包 AI 生成" corner mark)
    const avatarCx = cursorX + avatarSize / 2;
    const avatarCy = cy;
    const avatarR = avatarSize / 2;
    if (avatarImg && avatarImg.naturalWidth > 0 && avatarImg.naturalHeight > 0) {
      const iw = avatarImg.naturalWidth;
      const ih = avatarImg.naturalHeight;
      const cropSize = iw * 0.64;
      const sx = iw * 0.185;
      const sy = Math.min(ih - cropSize, ih * 0.05);

      ctx.save();
      ctx.beginPath();
      ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(
        avatarImg,
        sx,
        sy,
        cropSize,
        cropSize,
        avatarCx - avatarR,
        avatarCy - avatarR,
        avatarSize,
        avatarSize
      );
      ctx.restore();
    } else {
      ctx.save();
      ctx.beginPath();
      ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 240, 255, 0.32)';
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(225, 245, 255, 0.85)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
    cursorX += avatarSize + gapName;

    // 4) "闻星"
    ctx.save();
    ctx.font = nameFont;
    ctx.fillStyle = 'rgba(242, 246, 255, 0.96)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(nameText, cursorX, cy + 0.5);
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;

    const geo = new THREE.PlaneGeometry(logicalW / 120, logicalH / 120);
    const mat = createWatermarkMaterial(tex);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(8 - (24 + logicalW / 2) / 120, 4.5 - (14 + logicalH / 2) / 120, 0.8);
    mesh.renderOrder = 40;
    return mesh;
  }

  _setupPostProcessing() {
    try {
      const Pipeline = THREE.RenderPipeline ?? THREE.PostProcessing;
      if (!Pipeline) return;

      this.pipeline = new Pipeline(this.renderer);
      const scenePass = pass(this.scene, this.camera);
      const scenePassColor = scenePass.getTextureNode('output');

      const bloomPass = bloom(scenePassColor, 0.34, 0.38, 0.78);
      if (bloomPass.strength && typeof bloomPass.strength === 'object' && 'value' in bloomPass.strength) {
        this._bloomStrengthNode = bloomPass.strength;
      }

      const combined = scenePassColor.add(bloomPass);
      // Explicit vec2(0.5, 0.5) avoids three@0.188.0 null-center crash
      this.pipeline.outputNode = chromaticAberration(
        combined,
        this.uniforms.uChromatic,
        vec2(0.5, 0.5),
        1.05
      );
    } catch (err) {
      console.warn('WebGPU post-processing unavailable, falling back to direct render:', err);
      this.pipeline = null;
    }
  }

  setOfflineResolution(w = 1920, h = 1080) {
    this.isOffline = true;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = `${w}px`;
    this.renderer.domElement.style.height = `${h}px`;
  }

  resize() {
    if (!this.renderer) return;
    const w = Math.max(1, this.container.clientWidth || 1280);
    const h = Math.max(1, this.container.clientHeight || 720);
    this.renderer.setSize(w, h);
  }

  _ensureStagePair(urlA, urlB) {
    if (this.isProceduralCodeStage) return;
    const key = `${urlA}|${urlB}`;
    if (key === this._currentPairKey) return;
    let mat = this._stageMatCache.get(key);
    if (!mat) {
      const texA = this.slideTextures[urlA] || this.fallbackTex;
      const texB = this.slideTextures[urlB] || this.fallbackTex;
      mat = createSlideStageMaterial(this.uniforms, texA, texB);
      this._stageMatCache.set(key, mat);
    }
    this.stageMesh.material = mat;
    this.stageMat = mat;
    this._currentPairKey = key;
  }

  renderAt(t, sb, lyric, audio) {
    const u = this.uniforms;
    u.uTime.value = t;
    const isSunnyFunk = Boolean(this.trackConfig?.features?.sunnyFunk);
    const isOldScar = Boolean(this.trackConfig?.features?.oldScar);
    const isOverfitting = Boolean(this.trackConfig?.features?.overfitting);
    const isBusuanzi = this.trackConfig?.features?.proceduralStageType === 'busuanzi-ink';
    const isGothic = Boolean(this.trackConfig?.features?.gothicComic);
    u.uKick.value = (isSunnyFunk || isOldScar || isBusuanzi)
      ? 0.0
      : isGothic
        ? audio.kickPulse * 0.28
        : isOverfitting
          ? audio.kickPulse * 0.42
          : audio.kickPulse;
    u.uBass.value = audio.bass;
    u.uEnergy.value = audio.energy;

    u.uScale.value = sb.scale;
    u.uPanX.value = sb.panX;
    u.uPanY.value = sb.panY;
    u.uRoll.value = sb.roll;
    u.uPrevScale.value = sb.prevSlide.toScale || 1.04;
    u.uPrevPanX.value = sb.prevSlide.toPan ? sb.prevSlide.toPan[0] : 0;
    u.uPrevPanY.value = sb.prevSlide.toPan ? sb.prevSlide.toPan[1] : 0;

    u.uMix.value = sb.mix;
    u.uTransType.value = sb.transitionType;
    u.uGlitch.value = sb.glitch;
    u.uBuildZoom.value = sb.buildZoom;
    u.uFlash.value = sb.flash;
    u.uInvert.value = sb.invert;
    u.uLightLeak.value = sb.lightLeak;
    u.uSpotlight.value = sb.spotlight;
    u.uScanlines.value = sb.scanlines;
    u.uLetterbox.value = sb.letterbox;
    // Carbon's 6 distinct 2D TSL modules (all 0.0 for `03.硬通货`)
    u.uWaterRipple.value = sb.waterRipple ?? 0.0;
    u.uWaterHorizon.value = sb.waterHorizon ?? 0.35;
    u.uWaterPierMask.value = sb.waterPierMask ?? 0.0;
    u.uDreamBlur.value = sb.dreamBlur ?? 0.0;
    u.uMultiEcho.value = sb.multiEcho ?? 0.0;
    u.uMirrorFold.value = sb.mirrorFold ?? 0.0;
    u.uGodRay.value = sb.godRay ?? 0.0;
    u.uLightCutoff.value = sb.lightCutoff ?? 0.0;
    u.uCutoffThresh.value = sb.cutoffThresh ?? 0.35;
    u.uRayOriginX.value = sb.rayOriginX ?? 0.5;
    u.uRayOriginY.value = sb.rayOriginY ?? 0.8;
    u.uRayDirX.value = sb.rayDirX ?? 0.0;
    u.uRayDirY.value = sb.rayDirY ?? -1.0;
    u.uRayCone.value = sb.rayCone ?? 0.6;
    u.uRaySpread.value = sb.raySpread ?? 1.15;
    u.uNocturneMood.value = sb.nocturneMood ?? 0.0;
    u.uPrismHaze.value = 0.0;
    u.uEtherFade.value = sb.etherFade ?? 0.0;
    // FX 7-11 & 14: Sunny Funk / 35mm Analog Summer + Warm-Ring Beat Modulation
    const ringPulseAmt = sb.ringPulseAmt ?? 0.0;
    const ringBeat = ringPulseAmt * (audio.bassPulse ?? 0.0);
    const ringGlow = (sb.ringGlow ?? 1.0) + ringBeat;
    u.uRingGlow.value = ringGlow;
    if (ringPulseAmt > 0) {
      u.uLightCutoff.value = (sb.lightCutoff ?? 0.0) + ringBeat * 0.65;
    }
    u.uFilmHalation.value = (sb.filmHalation ?? 0.0) + (ringPulseAmt > 0 ? ringBeat * 0.32 : 0.0);
    u.uSunBleach.value = sb.sunBleach ?? 0.0;
    u.uRisoGrain.value = sb.risoGrain ?? 0.0;
    u.uSummerShimmer.value = sb.summerShimmer ?? 0.0;
    u.uShimmerBandY.value = sb.shimmerBandY ?? 0.44;
    u.uApertureFrame.value = sb.apertureFrame ?? 0.0;
    u.uLocalFxType.value = sb.localFxType ?? 0.0;
    u.uLocalFxAmt.value = sb.localFxAmt ?? 0.0;
    u.uFreezeTime.value = sb.freezeAt ?? 9999.0;
    u.uFilmGrain.value = (isSunnyFunk || isOldScar || isOverfitting || isBusuanzi || isGothic) ? 0.0 : 1.0;
    u.uSeaRippleAmt.value = sb.seaRippleAmt ?? 0.0;
    u.uSeaRippleMode.value = sb.seaRippleMode ?? 0.0;
    u.uParallelRay.value = sb.parallelRay ?? 0.0;
    u.uXuanPaperAmt.value = isBusuanzi ? 1.0 : 0.0;
    u.uGothicComicAmt.value = isGothic ? 1.0 : 0.0;
    u.uGothicHalftone.value = isGothic ? (sb.gothicHalftone ?? 0.0) : 0.0;
    u.uCrimsonPulse.value = isGothic ? (sb.crimsonPulse ?? 0.0) : 0.0;
    u.uComicImpact.value = isGothic ? (sb.comicImpact ?? 0.0) : 0.0;
    u.uBlackHoleAmt.value = sb.blackHoleAmt ?? 0.0;
    if (this.blackHoleMesh) {
      const showBh = u.uBlackHoleAmt.value > 0.001;
      this.blackHoleMesh.visible = showBh;
      if (showBh) {
        u.uBhCamDist.value = sb.bhCamDist ?? 13.5;
        u.uBhPitch.value = sb.bhPitch ?? 0.16;
        u.uBhYaw.value = sb.bhYaw ?? 0.0;
        u.uBhRoll.value = sb.bhRoll ?? -0.12;
        u.uBhCooling.value = sb.bhCooling ?? 0.0;
        u.uBhSpin.value = sb.bhSpin ?? 1.0;
        u.uBhFade.value = sb.bhFade ?? 1.0;
        u.uBhCenterY.value = sb.bhCenterY ?? 0.0;
      }
    }
    if (isOldScar) {
      u.uEtherTint.value.setRGB(0.014, 0.011, 0.015);
    } else if (isOverfitting) {
      u.uEtherTint.value.setRGB(0.012, 0.024, 0.048);
    } else if (isBusuanzi) {
      u.uEtherTint.value.setRGB(0.885, 0.895, 0.862);
    } else if (isGothic) {
      u.uEtherTint.value.setRGB(0.027, 0.027, 0.035);
    } else {
      u.uEtherTint.value.setRGB(0.022, 0.04, 0.095);
    }
    u.uPrimary.value.set(sb.palette.primary);
    u.uSecondary.value.set(sb.palette.secondary);
    u.uAccent.value.set(sb.palette.accent);

    // Strictly 808/glitch-cue-only tearing; kill gelatin lyric wiggle on crisp cinema serif acts!
    u.uLyricGlitch.value = sb.glitch;
    const waveMap = {
      'whisper-lullaby': 0.35,
      'mirror-attic': 0.0,
      'frozen-clock': 0.0,
      'mirror-chorus': 0.0,
      'puzzle-bridge': 0.0,
      'evaporate-outro': 0.16,
      'wet-ink-script': 0.0,
      'editorial-notebook': 0.0,
      'funk-call-stack': 0.0,
      'sunbleached-margin': 0.0,
      'polaroid-stack-bridge': 0.0,
      'corridor-slit-serif': 0.0,
      'tremor-pulse-line': 0.0,
      'kintsugi-fracture-gold': 0.0,
      'clinical-moss-serif': 0.0,
      'cosmic-ash-whisper': 0.0,
      'overfit-integrated': 0.0,
      'overfit-terminal': 0.0,
      'overfit-branch': 0.0,
      'overfit-lock': 0.0,
      'overfit-singularity': 0.0,
      'overfit-halting': 0.0,
      'overfit-bias': 0.0,
      'overfit-fixedpoint': 0.0,
      'busuanzi-ink-verse': 0.0,
      'busuanzi-ink-chorus': 0.0,
      'busuanzi-ink-outro': 0.0,
    };
    u.uLyricWave.value = waveMap[sb.lyricMode] ?? 0.0;
    u.uEmissiveBoost.value = (isBusuanzi || isGothic)
      ? 1.0
      : this.trackConfig?.noDrums
        ? 1.04
        : isSunnyFunk
          ? 1.05
          : isOldScar
            ? 1.06
            : isOverfitting
              ? (sb.intensity > 0.8 ? 1.12 : 1.06)
              : (sb.intensity > 0.8 ? 1.18 : 1.08);

    // Post-processing dynamic punch (zero RGB smear / zero pump on `noDrums`, `sunnyFunk`, `oldScar`!)
    if (this._bloomStrengthNode) {
      this._bloomStrengthNode.value = isBusuanzi
        ? sb.bloom * 0.14
        : isGothic
          ? sb.bloom * 0.24
          : this.trackConfig?.noDrums
          ? sb.bloom * 0.56
          : (isSunnyFunk || isOldScar)
            ? sb.bloom * 0.54
            : isOverfitting
              ? sb.bloom * (0.56 + audio.kickPulse * 0.14)
              : sb.bloom * (0.58 + audio.kickPulse * 0.22);
    }
    u.uChromatic.value = isBusuanzi
      ? 0.001
      : isGothic
        ? 0.0012 + (sb.comicImpact ?? 0.0) * 0.016
        : this.trackConfig?.noDrums
        ? 0.005 + (sb.multiEcho ?? 0.0) * 0.012
        : (isSunnyFunk || isOldScar)
          ? 0.004
          : isOverfitting
            ? 0.007 + (sb.intensity > 0.8 ? audio.kickPulse * 0.014 : 0) + sb.glitch * 0.34 + sb.flash * 0.14
            : 0.015 + sb.glitch * 0.42 + sb.flash * 0.2;

    this._ensureStagePair(sb.prevSlide.url, sb.slide.url);

    if (this.codeStage) {
      this.codeStage.render(t, sb, lyric, audio);
    }

    // Draw high-res 1920x1080 kinetic typography canvas
    this.lyricEngine.render(t, sb, lyric, audio);

    // Update 2D LBS bone skinning & articulated 2D foreground props
    this.skinDeformer.update(t, sb);
    this.riggedProps.update(t, sb, audio);

    // Update WebGPU firework text-pixel bursts & ambient particles
    this.particles.update(t, sb, audio);

    if (this.pipeline) {
      this.pipeline.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
    if (this.renderer) this.renderer.dispose();
  }
}
