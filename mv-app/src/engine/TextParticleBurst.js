import * as THREE from 'three/webgpu';
import { Fn, instanceColor, texture, uniform, uv } from 'three/tsl';

const BURST_PARTICLES = 1600;
const AMBIENT_PARTICLES = 220;

// Extreme art-house restraint pools for `07.ERISED` (0 to 11 visible at any instant!)
const DUST_COUNT = 12;
const SHARD_COUNT = 8;
const RIPPLE_COUNT = 6;
const MIST_COUNT = 4;

// Restrained summer funk pools for `08.答案` (0 to 14 visible at any instant!)
const POLLEN_COUNT = 10;
const FLECK_COUNT = 8;
const STAR_COUNT = 6;
const INK_COUNT = 4;

// Restrained chiaroscuro pools for `02.旧伤` (0 to 16 visible at any instant; A8 bridge uses 640 cosmic stardust!)
const SCAR_EMBER_COUNT = 8;
const BONE_DUST_COUNT = 8;
const GOLD_LEAF_COUNT = 6;
const STAR_SPARK_COUNT = 6;
const COSMIC_DUST_COUNT = 1100;

// Precision AI optics node pool for `05.过拟合` (1,200 pinpoint nodes)
const OVERFIT_NODE_COUNT = 1200;

// Exact ortho ellipse measured from `slide_03_blackwater_ember_ring.jpg` (1344x756 -> [-8,8]x[-4.5,4.5])
const SCAR_RING_CX = 0.0;
const SCAR_RING_CY = 0.0;
const SCAR_RING_RX = 3.33;
const SCAR_RING_RY = 0.83;

function hash(s) {
  return Math.abs(Math.sin(s) * 43758.5453) % 1;
}

function smoothstep(e0, e1, x) {
  const u = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return u * u * (3 - 2 * u);
}

function makeCanvasTex(size, drawFn, height = size) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = height;
  const ctx = c.getContext('2d');
  drawFn(ctx, size, height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Deterministic WebGPU Particle & Atmosphere Engine:
 * - For Pop-Art tracks (`03.硬通货`): text-pixel firework bursts + dynamic embers/streaks.
 * - For `07.ERISED` (Carbon's restraint blueprint): ZERO particle pollution — localized,
 *   act-selective micro-accents (0 to 11 total across the entire 1920x1080 canvas!).
 */
export class TextParticleBurst {
  constructor(scene, lyricEngine, trackConfig = {}) {
    this.scene = scene;
    this.lyricEngine = lyricEngine;
    this.burstCues = Array.isArray(trackConfig) ? trackConfig : (trackConfig.burstCues || []);
    this.mirrorAtmosphere = Boolean(!Array.isArray(trackConfig) && trackConfig.features?.mirrorAtmosphere);
    this.sunnyFunkAtmosphere = Boolean(!Array.isArray(trackConfig) && trackConfig.features?.sunnyFunkAtmosphere);
    this.oldScarAtmosphere = Boolean(!Array.isArray(trackConfig) && trackConfig.features?.oldScarAtmosphere);
    this.overfittingAtmosphere = Boolean(!Array.isArray(trackConfig) && trackConfig.features?.overfittingAtmosphere);
    this.proceduralNoParticles = Boolean(!Array.isArray(trackConfig) && trackConfig.features?.proceduralCodeStage);
    this._dummy = new THREE.Object3D();
    this._col = new THREE.Color();

    const sparkGeo = new THREE.OctahedronGeometry(0.085, 0);
    this.sparkMat = new THREE.MeshBasicNodeMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    });
    this.burstMesh = new THREE.InstancedMesh(sparkGeo, this.sparkMat, BURST_PARTICLES);
    this.burstMesh.frustumCulled = false;
    this.burstMesh.renderOrder = 30;
    this.burstMesh.visible = false;
    this.scene.add(this.burstMesh);

    this.burstSeeds = new Float32Array(BURST_PARTICLES * 4);
    for (let i = 0; i < BURST_PARTICLES; i++) {
      const s = i * 17.31;
      this.burstSeeds[i * 4 + 0] = hash(s);
      this.burstSeeds[i * 4 + 1] = hash(s * 1.4 + 2.3);
      this.burstSeeds[i * 4 + 2] = hash(s * 2.1 + 5.1);
      this.burstSeeds[i * 4 + 3] = hash(s * 0.8 + 8.9);
    }

    if (this.proceduralNoParticles) {
      // Pure procedural code stage uses zero ambient floating particles!
    } else if (this.mirrorAtmosphere) {
      this._initMirrorAtmosphere();
    } else if (this.sunnyFunkAtmosphere) {
      this._initSunnyFunkAtmosphere();
    } else if (this.oldScarAtmosphere) {
      this._initOldScarAtmosphere();
    } else if (this.overfittingAtmosphere) {
      this._initOverfittingAtmosphere();
    } else {
      this._initStandardAmbient();
    }
  }

  _initStandardAmbient() {
    const ambGeo = new THREE.PlaneGeometry(0.11, 0.11);
    const ambMat = new THREE.MeshBasicNodeMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    });
    this.ambientMesh = new THREE.InstancedMesh(ambGeo, ambMat, AMBIENT_PARTICLES);
    this.ambientMesh.frustumCulled = false;
    this.ambientMesh.renderOrder = 15;
    this.scene.add(this.ambientMesh);

    this.ambSeeds = new Float32Array(AMBIENT_PARTICLES * 4);
    for (let i = 0; i < AMBIENT_PARTICLES; i++) {
      const s = i * 23.7;
      this.ambSeeds[i * 4 + 0] = hash(s);
      this.ambSeeds[i * 4 + 1] = hash(s * 1.9 + 1.2);
      this.ambSeeds[i * 4 + 2] = hash(s * 2.8 + 4.4);
      this.ambSeeds[i * 4 + 3] = hash(s * 0.6 + 7.7);
    }
  }

  _initMirrorAtmosphere() {
    // 1) Pinpoint Tyndall dust motes / candle ash / puzzle-seam motes
    const dustTex = makeCanvasTex(64, (g, s) => {
      const c = s / 2;
      const grad = g.createRadialGradient(c, c, 0, c, c, c - 2);
      grad.addColorStop(0.0, 'rgba(255,255,255,0.95)');
      grad.addColorStop(0.35, 'rgba(235,244,255,0.45)');
      grad.addColorStop(1.0, 'rgba(235,244,255,0.0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, s, s);
    });
    this.dustMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.45, 0.45),
      new THREE.MeshBasicNodeMaterial({
        map: dustTex,
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
      DUST_COUNT
    );
    this.dustMesh.frustumCulled = false;
    this.dustMesh.renderOrder = 14;
    this.scene.add(this.dustMesh);

    // 2) Peripheral crystal shard glints (Chorus 1 & 2 only)
    const shardTex = makeCanvasTex(96, (g, s) => {
      const cx = s / 2;
      const cy = s / 2;
      g.beginPath();
      g.moveTo(cx, 8);
      g.lineTo(cx + 18, cy - 6);
      g.lineTo(cx + 8, s - 10);
      g.lineTo(cx - 16, cy + 8);
      g.closePath();
      const fill = g.createLinearGradient(cx - 16, 8, cx + 18, s - 10);
      fill.addColorStop(0.0, 'rgba(255,255,255,0.9)');
      fill.addColorStop(0.5, 'rgba(210,228,255,0.34)');
      fill.addColorStop(1.0, 'rgba(244,210,145,0.75)');
      g.fillStyle = fill;
      g.fill();
      g.strokeStyle = 'rgba(240,248,255,0.88)';
      g.lineWidth = 2;
      g.stroke();
    });
    this.shardMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.42, 0.52),
      new THREE.MeshBasicNodeMaterial({
        map: shardTex,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
      SHARD_COUNT
    );
    this.shardMesh.frustumCulled = false;
    this.shardMesh.renderOrder = 16;
    this.scene.add(this.shardMesh);

    // 3) Hairline elliptical water ripple rings (water scenes ONLY!)
    const rippleTex = makeCanvasTex(192, (g, w, h) => {
      const cx = w / 2;
      const cy = h / 2;
      g.strokeStyle = 'rgba(225,240,255,0.68)';
      g.lineWidth = 2.2;
      g.beginPath();
      g.ellipse(cx, cy, w * 0.44, h * 0.34, 0, 0, Math.PI * 2);
      g.stroke();
    }, 96);
    this.rippleMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1.7, 0.55),
      new THREE.MeshBasicNodeMaterial({
        map: rippleTex,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
      RIPPLE_COUNT
    );
    this.rippleMesh.frustumCulled = false;
    this.rippleMesh.renderOrder = 12;
    this.scene.add(this.rippleMesh);

    // 4) Low horizon gossamer mist wisps (Chorus & Outro only)
    const mistTex = makeCanvasTex(256, (g, w, h) => {
      const grad = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
      grad.addColorStop(0.0, 'rgba(218,232,255,0.26)');
      grad.addColorStop(0.5, 'rgba(182,202,245,0.1)');
      grad.addColorStop(1.0, 'rgba(160,180,220,0.0)');
      g.save();
      g.translate(w / 2, h / 2);
      g.scale(1.0, h / w);
      g.translate(-w / 2, -h / 2);
      g.fillStyle = grad;
      g.beginPath();
      g.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }, 96);
    this.mistMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(3.8, 1.1),
      new THREE.MeshBasicNodeMaterial({
        map: mistTex,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
      MIST_COUNT
    );
    this.mistMesh.frustumCulled = false;
    this.mistMesh.renderOrder = 13;
    this.scene.add(this.mistMesh);

    const makeSeeds = (count, offset) => {
      const arr = new Float32Array(count * 4);
      for (let i = 0; i < count; i++) {
        const s = (i + offset) * 19.73;
        arr[i * 4 + 0] = hash(s);
        arr[i * 4 + 1] = hash(s * 1.3 + 3.1);
        arr[i * 4 + 2] = hash(s * 2.1 + 7.4);
        arr[i * 4 + 3] = hash(s * 0.7 + 11.2);
      }
      return arr;
    };
    this.dustSeeds = makeSeeds(DUST_COUNT, 1);
    this.shardSeeds = makeSeeds(SHARD_COUNT, 120);
    this.rippleSeeds = makeSeeds(RIPPLE_COUNT, 240);
    this.mistSeeds = makeSeeds(MIST_COUNT, 360);
  }

  _hideSlot(mesh, i) {
    this._dummy.position.set(0, 0, -99);
    this._dummy.scale.set(0, 0, 0);
    this._dummy.updateMatrix();
    mesh.setMatrixAt(i, this._dummy.matrix);
  }

  update(t, sb, audio) {
    if (this.proceduralNoParticles) {
      this.burstMesh.visible = false;
      return;
    }
    this._updateBurst(t, audio);
    if (this.mirrorAtmosphere) {
      this._updateMirrorAtmosphere(t, sb);
    } else if (this.sunnyFunkAtmosphere) {
      this._updateSunnyFunkAtmosphere(t, sb, audio);
    } else if (this.oldScarAtmosphere) {
      this._updateOldScarAtmosphere(t, sb);
    } else if (this.overfittingAtmosphere) {
      this._updateOverfittingAtmosphere(t, sb, audio);
    } else {
      this._updateStandardAmbient(t, sb, audio);
    }
  }

  _updateBurst(t, audio) {
    let activeCue = null;
    let age = 999;
    for (const cue of this.burstCues) {
      const d = t - cue.t;
      if (d >= 0 && d < 1.9 && d < age) {
        activeCue = cue;
        age = d;
      }
    }
    if (!activeCue) {
      this.burstMesh.visible = false;
      return;
    }

    this.burstMesh.visible = true;
    const pixels = this.lyricEngine.sampleWordPixels(
      activeCue.text,
      activeCue.color,
      activeCue.accent,
      BURST_PARTICLES
    );
    const p = age / 1.9;
    const fade = Math.pow(1 - p, 1.65);
    const power = activeCue.power || 1.3;

    for (let i = 0; i < BURST_PARTICLES; i++) {
      const pt = pixels[i % pixels.length];
      const r1 = this.burstSeeds[i * 4 + 0];
      const r2 = this.burstSeeds[i * 4 + 1];
      const r3 = this.burstSeeds[i * 4 + 2];
      const r4 = this.burstSeeds[i * 4 + 3];

      const angle = Math.atan2(pt.y, pt.x) + (r1 - 0.5) * 1.4;
      const speed = (1.6 + r2 * 5.2) * power;
      const travel = Math.pow(age, 0.78) * speed;

      const x = pt.x + Math.cos(angle) * travel;
      const y = pt.y + Math.sin(angle) * travel + age * (0.8 + r3 * 1.5) - age * age * 1.25;
      const scale = Math.max(0.001, fade * (0.55 + r4 * 1.25) * (0.85 + audio.kickPulse * 0.45));

      this._dummy.position.set(x, y, 0.5);
      this._dummy.rotation.set(age * 4 * r2, age * 3 * r3, angle);
      this._dummy.scale.setScalar(scale);
      this._dummy.updateMatrix();
      this.burstMesh.setMatrixAt(i, this._dummy.matrix);

      this._col.setRGB(pt.r, pt.g, pt.b);
      if (p < 0.22) this._col.lerp(new THREE.Color('#ffffff'), 0.55);
      this.burstMesh.setColorAt(i, this._col);
    }
    this.burstMesh.instanceMatrix.needsUpdate = true;
    if (this.burstMesh.instanceColor) this.burstMesh.instanceColor.needsUpdate = true;
  }

  _updateStandardAmbient(t, sb, audio) {
    const mode = sb.ambient;
    const cA = new THREE.Color(sb.palette.primary);
    const cB = new THREE.Color(sb.palette.accent);
    const cC = new THREE.Color(sb.palette.secondary);

    for (let i = 0; i < AMBIENT_PARTICLES; i++) {
      const r1 = this.ambSeeds[i * 4 + 0];
      const r2 = this.ambSeeds[i * 4 + 1];
      const r3 = this.ambSeeds[i * 4 + 2];
      const r4 = this.ambSeeds[i * 4 + 3];

      let x = (r1 - 0.5) * 16.5;
      let y = (r2 - 0.5) * 9.5;
      let sx = 0.6 + r3 * 1.1;
      let sy = sx;
      let rot = 0;

      if (mode === 'streaks') {
        const travel = ((r2 * 12 + t * (7.5 + r4 * 5.0)) % 12) - 6;
        y = -travel;
        x = (r1 - 0.5) * 17 + Math.sin(t * 0.4 + r3 * 6) * 0.5;
        sx = 0.28;
        sy = 2.8 + audio.kickPulse * 2.2;
      } else if (mode === 'fireworks' || mode === 'embers' || mode === 'sparks') {
        const rise = ((r2 * 10 + t * (0.9 + r4 * 1.8)) % 10) - 5;
        y = rise;
        x = (r1 - 0.5) * 16.5 + Math.sin(t * 1.4 + r3 * 12) * 0.45;
        rot = t * 2.2 * r4;
        sx = (0.45 + r3 * 0.9) * (0.85 + audio.kickPulse * 0.4);
        sy = sx * (0.5 + r4 * 0.8);
      } else {
        y = (r2 - 0.5) * 9 + Math.sin(t * (0.5 + r4 * 0.6) + r1 * 12) * 0.45;
        x = (r1 - 0.5) * 16 + Math.cos(t * 0.35 + r3 * 10) * 0.35;
        sx = 0.45 + 0.4 * Math.sin(t * 1.5 + r4 * 18);
        sy = sx;
      }

      this._dummy.position.set(x, y, 0.2);
      this._dummy.rotation.set(0, 0, rot);
      this._dummy.scale.set(sx, sy, 1);
      this._dummy.updateMatrix();
      this.ambientMesh.setMatrixAt(i, this._dummy.matrix);

      this._col.copy(i % 3 === 0 ? cA : i % 3 === 1 ? cB : cC);
      this.ambientMesh.setColorAt(i, this._col);
    }
    this.ambientMesh.instanceMatrix.needsUpdate = true;
    if (this.ambientMesh.instanceColor) this.ambientMesh.instanceColor.needsUpdate = true;
  }

  _updateMirrorAtmosphere(t, sb) {
    const id = sb.slide.id;
    const cSilver = new THREE.Color('#dbe8ff');
    const cGold = new THREE.Color('#f4c97a');
    const cRose = new THREE.Color('#e08a9a');
    const cAmber = new THREE.Color('#ffbe6b');

    // Reset all pools by default
    for (let i = 0; i < DUST_COUNT; i++) this._hideSlot(this.dustMesh, i);
    for (let i = 0; i < SHARD_COUNT; i++) this._hideSlot(this.shardMesh, i);
    for (let i = 0; i < RIPPLE_COUNT; i++) this._hideSlot(this.rippleMesh, i);
    for (let i = 0; i < MIST_COUNT; i++) this._hideSlot(this.mistMesh, i);

    const drawDust = (i, x, y, sc, color, intensity) => {
      this._dummy.position.set(x, y, 0.14);
      this._dummy.rotation.set(0, 0, 0);
      this._dummy.scale.setScalar(sc);
      this._dummy.updateMatrix();
      this.dustMesh.setMatrixAt(i, this._dummy.matrix);
      this._col.copy(color).multiplyScalar(intensity);
      this.dustMesh.setColorAt(i, this._col);
    };
    const drawRipple = (i, x, y, sc, intensity, color = cSilver) => {
      this._dummy.position.set(x, y, 0.12);
      this._dummy.rotation.set(0, 0, 0);
      this._dummy.scale.set(sc, sc, 1);
      this._dummy.updateMatrix();
      this.rippleMesh.setMatrixAt(i, this._dummy.matrix);
      this._col.copy(color).multiplyScalar(intensity);
      this.rippleMesh.setColorAt(i, this._col);
    };
    const drawMist = (i, x, y, sc, intensity) => {
      this._dummy.position.set(x, y, 0.13);
      this._dummy.rotation.set(0, 0, 0);
      this._dummy.scale.set(sc, sc * 0.85, 1);
      this._dummy.updateMatrix();
      this.mistMesh.setMatrixAt(i, this._dummy.matrix);
      this._col.copy(cSilver).multiplyScalar(intensity);
      this.mistMesh.setColorAt(i, this._col);
    };

    if (id === 'erised_intro') {
      // 8 tiny dust motes strictly inside upper-right attic window beam
      for (let i = 0; i < 8; i++) {
        const r1 = this.dustSeeds[i * 4 + 0];
        const r2 = this.dustSeeds[i * 4 + 1];
        const r3 = this.dustSeeds[i * 4 + 2];
        const x = 0.5 + r1 * 6.3 + Math.sin(t * 0.28 + r2 * 6.28) * 0.35;
        const y = -0.8 + r2 * 3.9 + Math.cos(t * 0.22 + r1 * 6.28) * 0.25;
        const sc = 0.16 + r3 * 0.16;
        drawDust(i, x, y, sc, cSilver, 0.55 + 0.25 * Math.sin(t * 0.8 + r3 * 8));
      }
      // 3 faint water rings beneath the hanging watch
      for (let i = 0; i < 3; i++) {
        const r1 = this.rippleSeeds[i * 4 + 0];
        const r2 = this.rippleSeeds[i * 4 + 1];
        const phase = ((t + i * 1.9) % 5.4) / 5.4;
        drawRipple(i, -4.2 + r1 * 5.0, -3.8 + r2 * 1.4, 0.35 + phase * 1.15, Math.sin(phase * Math.PI) * 0.48);
      }
    } else if (id === 'erised_verse1a') {
      // 9 pinpoint dust motes solely in the skylight-to-mirror shaft
      for (let i = 0; i < 9; i++) {
        const r1 = this.dustSeeds[i * 4 + 0];
        const r2 = this.dustSeeds[i * 4 + 1];
        const r3 = this.dustSeeds[i * 4 + 2];
        const x = -0.8 + r1 * 5.2 + Math.sin(t * 0.24 + r2 * 6.28) * 0.28;
        const y = -1.4 + r2 * 4.8 + Math.cos(t * 0.2 + r3 * 6.28) * 0.24;
        const sc = 0.14 + r3 * 0.16;
        drawDust(i, x, y, sc, cSilver, 0.52 + 0.25 * Math.sin(t * 0.7 + r1 * 9));
      }
    } else if (id === 'erised_verse1b') {
      // 0 particles! Artwork already has exquisite painted bokeh & ember sparks
    } else if (id === 'erised_prechorus') {
      // 4 slow hairline water rings around lower-left & center lake
      for (let i = 0; i < 4; i++) {
        const r1 = this.rippleSeeds[i * 4 + 0];
        const r2 = this.rippleSeeds[i * 4 + 1];
        const phase = ((t + i * 1.6) % 6.2) / 6.2;
        drawRipple(i, -6.5 + r1 * 8.5, -3.9 + r2 * 1.8, 0.38 + phase * 1.35, Math.sin(phase * Math.PI) * 0.5);
      }
    } else if (id === 'erised_chorus1' || id === 'erised_chorus2') {
      // 6 peripheral crystal shard glints (|x| > 3.6) complementing painted shards
      for (let i = 0; i < 6; i++) {
        const r1 = this.shardSeeds[i * 4 + 0];
        const r2 = this.shardSeeds[i * 4 + 1];
        const r3 = this.shardSeeds[i * 4 + 2];
        const r4 = this.shardSeeds[i * 4 + 3];
        const side = i % 2 === 0 ? -1 : 1;
        const x = side * (3.7 + r1 * 3.4) + Math.sin(t * 0.2 + r4 * 6.28) * 0.28;
        const y = -1.4 + r2 * 2.9 + Math.cos(t * 0.18 + r1 * 6.28) * 0.22;
        const sc = 0.2 + r3 * 0.18;
        this._dummy.position.set(x, y, 0.2);
        this._dummy.rotation.set(0, 0, r4 * 6.28 + Math.sin(t * 0.28 + r2 * 6) * 0.3);
        this._dummy.scale.set(sc * (0.55 + 0.45 * Math.abs(Math.cos(t * 0.35 + r1 * 6))), sc, 1);
        this._dummy.updateMatrix();
        this.shardMesh.setMatrixAt(i, this._dummy.matrix);
        this._col.copy(i % 2 === 0 ? cSilver : cGold).multiplyScalar(0.55 + 0.25 * Math.sin(t * 0.8 + r3 * 8));
        this.shardMesh.setColorAt(i, this._col);
      }
      // 2 low horizon mist wisps
      for (let i = 0; i < 2; i++) {
        const travel = ((i * 11 + t * 0.28) % 22) - 11;
        drawMist(i, i === 0 ? travel : -travel, -3.3 + i * 0.7, 1.15, 0.28);
      }
    } else if (id === 'erised_interlude') {
      // 5 slow flanking lake rings keeping center stone pier + violin 100% pure!
      for (let i = 0; i < 5; i++) {
        const r1 = this.rippleSeeds[i * 4 + 0];
        const r2 = this.rippleSeeds[i * 4 + 1];
        const side = i % 2 === 0 ? -1 : 1;
        const x = side * (2.8 + r1 * 4.2);
        const y = -4.0 + r2 * 2.6;
        const phase = ((t + i * 1.35) % 6.0) / 6.0;
        drawRipple(i, x, y, 0.36 + phase * 1.35, Math.sin(phase * Math.PI) * 0.56);
      }
    } else if (id === 'erised_verse2') {
      // 4 ultra-subtle warm amber candle-ash micro-specks ONLY above the right candle
      for (let i = 0; i < 4; i++) {
        const r1 = this.dustSeeds[i * 4 + 0];
        const r2 = this.dustSeeds[i * 4 + 1];
        const phase = ((t * 0.24 + r2) % 1);
        const x = 5.4 + r1 * 1.2 + Math.sin(t * 0.7 + i * 2.1) * 0.14;
        const y = -2.6 + phase * 1.9;
        drawDust(i, x, y, 0.14 + (1 - phase) * 0.1, cAmber, Math.sin(phase * Math.PI) * 0.72);
      }
    } else if (id === 'erised_bridge') {
      // 6 rose-gold seam motes fading smoothly to 0 at 188.2s for crystal-pure lucidity!
      const lucidFade = 1.0 - smoothstep(186.5, 188.2, t);
      if (lucidFade > 0.01) {
        for (let i = 0; i < 6; i++) {
          const r1 = this.dustSeeds[i * 4 + 0];
          const r2 = this.dustSeeds[i * 4 + 1];
          const phase = ((t * 0.22 + r2) % 1);
          const x = (r1 - 0.5) * 4.8 + Math.sin(t * 0.5 + i * 1.8) * 0.2;
          const y = -2.5 + phase * 2.6;
          drawDust(i, x, y, 0.18 + (1 - phase) * 0.12, i % 2 === 0 ? cGold : cRose, Math.sin(phase * Math.PI) * 0.65 * lucidFade);
        }
      }
    } else if (id === 'erised_outro') {
      // 4 gossamer low-horizon mist wisps dissolving to 0 by 260s
      const outroFade = 1.0 - smoothstep(246.0, 260.0, t);
      if (outroFade > 0.01) {
        for (let i = 0; i < 4; i++) {
          const r2 = this.mistSeeds[i * 4 + 1];
          const travel = ((i * 5.8 + t * 0.22) % 22) - 11;
          drawMist(i, i % 2 === 0 ? travel : -travel, -3.3 + r2 * 1.4, 1.05 + r2 * 0.4, 0.24 * outroFade);
        }
      }
    }

    this.dustMesh.instanceMatrix.needsUpdate = true;
    if (this.dustMesh.instanceColor) this.dustMesh.instanceColor.needsUpdate = true;
    this.shardMesh.instanceMatrix.needsUpdate = true;
    if (this.shardMesh.instanceColor) this.shardMesh.instanceColor.needsUpdate = true;
    this.rippleMesh.instanceMatrix.needsUpdate = true;
    if (this.rippleMesh.instanceColor) this.rippleMesh.instanceColor.needsUpdate = true;
    this.mistMesh.instanceMatrix.needsUpdate = true;
    if (this.mistMesh.instanceColor) this.mistMesh.instanceColor.needsUpdate = true;
  }

  _initSunnyFunkAtmosphere() {
    // 1) Golden summer pollen / sun-mote (warm ivory core + honey-amber halo)
    const pollenTex = makeCanvasTex(64, (g, s) => {
      const c = s / 2;
      const grad = g.createRadialGradient(c, c, 0, c, c, c - 2);
      grad.addColorStop(0.0, 'rgba(255,250,224,0.92)');
      grad.addColorStop(0.38, 'rgba(255,214,122,0.52)');
      grad.addColorStop(0.7, 'rgba(255,196,92,0.22)');
      grad.addColorStop(1.0, 'rgba(255,196,92,0.0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, s, s);
    });
    this.pollenMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.36, 0.36),
      new THREE.MeshBasicNodeMaterial({
        map: pollenTex,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
      POLLEN_COUNT
    );
    this.pollenMesh.frustumCulled = false;
    this.pollenMesh.renderOrder = 14;
    this.scene.add(this.pollenMesh);

    // 2) Breezy cream paper / postcard corner fleck (warm gradient + coral-gold hairline rim)
    const fleckTex = makeCanvasTex(80, (g, s) => {
      g.beginPath();
      g.moveTo(22, 18);
      g.lineTo(66, 26);
      g.lineTo(58, 62);
      g.lineTo(14, 54);
      g.closePath();
      const grad = g.createLinearGradient(14, 18, 66, 62);
      grad.addColorStop(0.0, '#FFFDF5');
      grad.addColorStop(1.0, '#FDE68A');
      g.fillStyle = grad;
      g.fill();
      g.strokeStyle = 'rgba(249, 115, 22, 0.65)';
      g.lineWidth = 2;
      g.stroke();
    });
    this.fleckMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.38, 0.3),
      new THREE.MeshBasicNodeMaterial({
        map: fleckTex,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        depthTest: false,
      }),
      FLECK_COUNT
    );
    this.fleckMesh.frustumCulled = false;
    this.fleckMesh.renderOrder = 15;
    this.scene.add(this.fleckMesh);

    // 3) Eizin-Suzuki crisp concave 4-point specular sun-star (beat-synced, never drifts!)
    const starTex = makeCanvasTex(96, (g, s) => {
      const c = s / 2;
      const rOuter = 40;
      const rInner = 8;
      g.beginPath();
      g.moveTo(c, c - rOuter);
      g.quadraticCurveTo(c + rInner, c - rInner, c + rOuter, c);
      g.quadraticCurveTo(c + rInner, c + rInner, c, c + rOuter);
      g.quadraticCurveTo(c - rInner, c + rInner, c - rOuter, c);
      g.quadraticCurveTo(c - rInner, c - rInner, c, c - rOuter);
      g.closePath();
      const grad = g.createRadialGradient(c, c, 0, c, c, rOuter);
      grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
      grad.addColorStop(0.35, 'rgba(255,209,102,0.88)');
      grad.addColorStop(1.0, 'rgba(255,107,53,0.0)');
      g.fillStyle = grad;
      g.fill();
    });
    this.starMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.56, 0.56),
      new THREE.MeshBasicNodeMaterial({
        map: starTex,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
      STAR_COUNT
    );
    this.starMesh.frustumCulled = false;
    this.starMesh.renderOrder = 16;
    this.scene.add(this.starMesh);

    // 4) Wet-ink sapphire-gold micro-sheen bead
    const inkTex = makeCanvasTex(64, (g, s) => {
      const c = s / 2;
      const grad = g.createRadialGradient(c - 4, c - 4, 2, c, c, 24);
      grad.addColorStop(0.0, 'rgba(255,246,204,0.96)');
      grad.addColorStop(0.32, 'rgba(56,189,248,0.65)');
      grad.addColorStop(0.68, 'rgba(29,78,216,0.45)');
      grad.addColorStop(1.0, 'rgba(29,78,216,0.0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, s, s);
    });
    this.inkBeadMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.34, 0.24),
      new THREE.MeshBasicNodeMaterial({
        map: inkTex,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
      INK_COUNT
    );
    this.inkBeadMesh.frustumCulled = false;
    this.inkBeadMesh.renderOrder = 16;
    this.scene.add(this.inkBeadMesh);

    const makeSeeds = (count, offset) => {
      const arr = new Float32Array(count * 4);
      for (let i = 0; i < count; i++) {
        const s = (i + offset) * 21.37;
        arr[i * 4 + 0] = hash(s);
        arr[i * 4 + 1] = hash(s * 1.3 + 2.7);
        arr[i * 4 + 2] = hash(s * 2.1 + 6.1);
        arr[i * 4 + 3] = hash(s * 0.7 + 9.8);
      }
      return arr;
    };
    this.pollenSeeds = makeSeeds(POLLEN_COUNT, 7);
    this.fleckSeeds = makeSeeds(FLECK_COUNT, 71);
    this.starSeeds = makeSeeds(STAR_COUNT, 137);
    this.inkSeeds = makeSeeds(INK_COUNT, 193);
  }

  _updateSunnyFunkAtmosphere(t, sb) {
    const id = sb.slide.id;
    const tEff = id === 'answer_outro' ? Math.min(t, 214.7) : t;
    const cIvory = new THREE.Color('#fff9db');
    const cAmber = new THREE.Color('#ffb703');
    const cCoral = new THREE.Color('#fb7185');
    const cGold = new THREE.Color('#ffd166');
    const cSapphire = new THREE.Color('#93c5fd');

    for (let i = 0; i < POLLEN_COUNT; i++) this._hideSlot(this.pollenMesh, i);
    for (let i = 0; i < FLECK_COUNT; i++) this._hideSlot(this.fleckMesh, i);
    for (let i = 0; i < STAR_COUNT; i++) this._hideSlot(this.starMesh, i);
    for (let i = 0; i < INK_COUNT; i++) this._hideSlot(this.inkBeadMesh, i);

    const setPollen = (i, x, y, sc, color, intensity) => {
      this._dummy.position.set(x, y, 0.14);
      this._dummy.rotation.set(0, 0, 0);
      this._dummy.scale.setScalar(sc);
      this._dummy.updateMatrix();
      this.pollenMesh.setMatrixAt(i, this._dummy.matrix);
      this._col.copy(color).multiplyScalar(intensity);
      this.pollenMesh.setColorAt(i, this._col);
    };
    const setFleck = (i, x, y, sc, rot, flipY, color, intensity) => {
      this._dummy.position.set(x, y, 0.15);
      this._dummy.rotation.set(0, 0, rot);
      this._dummy.scale.set(sc, sc * flipY, 1);
      this._dummy.updateMatrix();
      this.fleckMesh.setMatrixAt(i, this._dummy.matrix);
      this._col.copy(color).multiplyScalar(intensity);
      this.fleckMesh.setColorAt(i, this._col);
    };
    const setStar = (i, x, y, sc, rot, color, intensity) => {
      this._dummy.position.set(x, y, 0.16);
      this._dummy.rotation.set(0, 0, rot);
      this._dummy.scale.setScalar(sc);
      this._dummy.updateMatrix();
      this.starMesh.setMatrixAt(i, this._dummy.matrix);
      this._col.copy(color).multiplyScalar(intensity);
      this.starMesh.setColorAt(i, this._col);
    };
    const setInkBead = (i, x, y, sc, color, intensity) => {
      this._dummy.position.set(x, y, 0.16);
      this._dummy.rotation.set(0, 0, 0.28);
      this._dummy.scale.set(sc * 1.15, sc * 0.85, 1);
      this._dummy.updateMatrix();
      this.inkBeadMesh.setMatrixAt(i, this._dummy.matrix);
      this._col.copy(color).multiplyScalar(intensity);
      this.inkBeadMesh.setColorAt(i, this._col);
    };

    // 110 BPM half-bar brass twinkle cycle (~1.0909s)
    const halfBar = (60 / 110) * 2;
    const brassPulseAt = (offset) => {
      const p = ((tEff + offset) % halfBar) / halfBar;
      if (p > 0.42) return 0;
      return Math.sin((p / 0.42) * Math.PI);
    };

    if (id === 'answer_intro') {
      // 4 pollen inside upper-left window sunbeam + 3 wet-ink beads on notebook stroke
      for (let i = 0; i < 4; i++) {
        const r1 = this.pollenSeeds[i * 4 + 0];
        const r2 = this.pollenSeeds[i * 4 + 1];
        const r3 = this.pollenSeeds[i * 4 + 2];
        const x = -6.8 + r1 * 5.6 + Math.sin(tEff * 0.45 + r2 * 6.28) * 0.25;
        const y = -0.4 + r2 * 4.0 + Math.cos(tEff * 0.36 + r1 * 6.28) * 0.2;
        setPollen(i, x, y, 0.52 + r3 * 0.38, cIvory, 0.6 + 0.25 * Math.sin(tEff * 1.1 + r3 * 6));
      }
      const inkPts = [[-2.1, -0.35], [-0.4, 0.15], [1.6, 0.42]];
      for (let i = 0; i < 3; i++) {
        const b = 0.45 + 0.55 * Math.pow(Math.sin(tEff * 1.3 + i * 2.1) * 0.5 + 0.5, 2.0);
        setInkBead(i, inkPts[i][0], inkPts[i][1], 0.62 + b * 0.32, i === 1 ? cGold : cSapphire, b * 0.85);
      }
    } else if (id === 'answer_verse1') {
      // 6 pollen drifting upward over right sunlit coastal steps
      for (let i = 0; i < 6; i++) {
        const r1 = this.pollenSeeds[i * 4 + 0];
        const r2 = this.pollenSeeds[i * 4 + 1];
        const r3 = this.pollenSeeds[i * 4 + 2];
        const phase = (tEff * 0.14 + r2) % 1;
        const x = 1.4 + r1 * 5.2 + Math.sin(tEff * 0.6 + r3 * 6.28) * 0.3;
        const y = -2.6 + phase * 5.0;
        setPollen(i, x, y, 0.48 + r3 * 0.42, cIvory, Math.sin(phase * Math.PI) * 0.72);
      }
    } else if (id === 'answer_pre1' || id === 'answer_interlude') {
      // Strictly 0 particles for pure coastal breeze / crisp vinyl patio still-life!
    } else if (id === 'answer_chorus1') {
      // 6 paper flecks gliding left-to-right + 6 beat-synced chrome/surf brass stars
      for (let i = 0; i < 6; i++) {
        const r1 = this.fleckSeeds[i * 4 + 0];
        const r2 = this.fleckSeeds[i * 4 + 1];
        const r3 = this.fleckSeeds[i * 4 + 2];
        const r4 = this.fleckSeeds[i * 4 + 3];
        const phase = (tEff * (0.09 + r1 * 0.05) + r2) % 1;
        const x = -7.6 + phase * 15.2;
        const y = 0.25 + r3 * 3.1 + Math.sin(tEff * 1.4 + r4 * 6.28) * 0.35;
        const flipY = 0.35 + 0.65 * Math.abs(Math.cos(tEff * (2.2 + r1 * 1.6) + r4 * 6.28));
        setFleck(i, x, y, 0.52 + r4 * 0.38, tEff * 0.8 * (i % 2 === 0 ? 1 : -1) + r3 * 3, flipY, cIvory, 0.88);
      }
      const ch1Stars = [[-4.8, 0.2], [-2.9, -0.4], [1.4, -0.9], [3.1, -1.1], [4.4, -0.5], [0.2, 0.55]];
      for (let i = 0; i < 6; i++) {
        const pulse = brassPulseAt(i * 0.19);
        if (pulse > 0.02) {
          setStar(i, ch1Stars[i][0], ch1Stars[i][1], 0.35 + pulse * 0.85, pulse * 0.4, i % 2 === 0 ? cGold : cIvory, pulse * 0.92);
        }
      }
    } else if (id === 'answer_verse2') {
      // 8 half-speed pollen suspended inside overexposed train-window shaft
      for (let i = 0; i < 8; i++) {
        const r1 = this.pollenSeeds[i * 4 + 0];
        const r2 = this.pollenSeeds[i * 4 + 1];
        const r3 = this.pollenSeeds[i * 4 + 2];
        const x = -3.8 + r1 * 6.8 + Math.sin(tEff * 0.26 + r2 * 6.28) * 0.28;
        const y = -1.0 + r2 * 4.3 + Math.cos(tEff * 0.2 + r3 * 6.28) * 0.22;
        setPollen(i, x, y, 0.45 + r3 * 0.44, cIvory, 0.52 + 0.25 * Math.sin(tEff * 0.7 + r1 * 8));
      }
    } else if (id === 'answer_pre2') {
      // 5 warm amber pollen lifting along seaside railing
      for (let i = 0; i < 5; i++) {
        const r1 = this.pollenSeeds[i * 4 + 0];
        const r2 = this.pollenSeeds[i * 4 + 1];
        const r3 = this.pollenSeeds[i * 4 + 2];
        const phase = (tEff * 0.12 + r2) % 1;
        const x = -3.5 + r1 * 8.0 + Math.sin(tEff * 0.5 + r3 * 6.28) * 0.25;
        const y = -2.2 + phase * 4.0;
        setPollen(i, x, y, 0.5 + r3 * 0.36, cAmber, Math.sin(phase * Math.PI) * 0.74);
      }
    } else if (id === 'answer_chorus2') {
      // 7 paper flecks near clothesline sky + 6 brass trumpet & sea glints
      for (let i = 0; i < 7; i++) {
        const r1 = this.fleckSeeds[i * 4 + 0];
        const r2 = this.fleckSeeds[i * 4 + 1];
        const r3 = this.fleckSeeds[i * 4 + 2];
        const r4 = this.fleckSeeds[i * 4 + 3];
        const phase = (tEff * (0.08 + r1 * 0.05) + r2) % 1;
        const x = -7.6 + phase * 15.2;
        const y = 0.4 + r3 * 3.1 + Math.sin(tEff * 1.2 + r4 * 6.28) * 0.3;
        const flipY = 0.35 + 0.65 * Math.abs(Math.cos(tEff * (2.0 + r1 * 1.5) + r4 * 6.28));
        setFleck(i, x, y, 0.54 + r4 * 0.34, tEff * 0.7 * (i % 2 === 0 ? 1 : -1) + r3 * 2, flipY, i % 2 === 0 ? cIvory : cGold, 0.86);
      }
      const ch2Stars = [[-5.6, -1.6], [-4.3, -2.1], [-1.8, 0.2], [1.6, 0.4], [3.8, -0.3], [5.1, -1.1]];
      for (let i = 0; i < 6; i++) {
        const pulse = brassPulseAt(i * 0.17);
        if (pulse > 0.02) {
          setStar(i, ch2Stars[i][0], ch2Stars[i][1], 0.36 + pulse * 0.84, pulse * 0.35, cGold, pulse * 0.9);
        }
      }
    } else if (id === 'answer_bridge') {
      // 4 intimate honey pollen hovering above stacked Polaroids, fading to 0 by 158.5s
      const fadeOut = 1.0 - smoothstep(156.8, 158.5, tEff);
      if (fadeOut > 0.01) {
        for (let i = 0; i < 4; i++) {
          const r1 = this.pollenSeeds[i * 4 + 0];
          const r2 = this.pollenSeeds[i * 4 + 1];
          const r3 = this.pollenSeeds[i * 4 + 2];
          const x = -3.2 + r1 * 5.6 + Math.sin(tEff * 0.38 + r2 * 6.28) * 0.24;
          const y = -2.0 + r2 * 3.4 + Math.cos(tEff * 0.3 + r3 * 6.28) * 0.18;
          setPollen(i, x, y, 0.56 + r3 * 0.36, cAmber, (0.55 + 0.25 * Math.sin(tEff * 0.8 + i * 2)) * fadeOut);
        }
      }
    } else if (id === 'answer_final') {
      // 8 golden-coral paper flecks + 6 radiant brass stars on molten ocean & festoon bulbs
      for (let i = 0; i < 8; i++) {
        const r1 = this.fleckSeeds[i * 4 + 0];
        const r2 = this.fleckSeeds[i * 4 + 1];
        const r3 = this.fleckSeeds[i * 4 + 2];
        const r4 = this.fleckSeeds[i * 4 + 3];
        const phase = (tEff * (0.1 + r1 * 0.06) + r2) % 1;
        const x = -7.8 + phase * 15.6;
        const y = 0.0 + r3 * 3.6 + Math.sin(tEff * 1.5 + r4 * 6.28) * 0.36;
        const flipY = 0.32 + 0.68 * Math.abs(Math.cos(tEff * (2.5 + r1 * 1.6) + r4 * 6.28));
        setFleck(i, x, y, 0.58 + r4 * 0.38, tEff * 0.9 * (i % 2 === 0 ? 1 : -1) + r3 * 3, flipY, i % 3 === 0 ? cCoral : cGold, 0.92);
      }
      const finStars = [[-4.8, 1.3], [-2.5, 0.9], [-0.4, -0.4], [1.9, -0.2], [4.1, 0.7], [5.8, 1.5]];
      for (let i = 0; i < 6; i++) {
        const pulse = brassPulseAt(i * 0.16);
        if (pulse > 0.02) {
          setStar(i, finStars[i][0], finStars[i][1], 0.42 + pulse * 0.95, pulse * 0.48, i % 2 === 0 ? cIvory : cAmber, pulse * 0.96);
        }
      }
    } else if (id === 'answer_outro') {
      // 4 sunset-gold wet-ink beads freezing cleanly at 214.70s!
      const inkPts = [[-2.4, -0.45], [-0.7, 0.05], [1.1, 0.35], [2.2, 0.18]];
      for (let i = 0; i < 4; i++) {
        const b = 0.52 + 0.48 * Math.pow(Math.sin(tEff * 1.15 + i * 1.7) * 0.5 + 0.5, 2.0);
        setInkBead(i, inkPts[i][0], inkPts[i][1], 0.58 + b * 0.28, cAmber, b * 0.85);
      }
    }

    this.pollenMesh.instanceMatrix.needsUpdate = true;
    if (this.pollenMesh.instanceColor) this.pollenMesh.instanceColor.needsUpdate = true;
    this.fleckMesh.instanceMatrix.needsUpdate = true;
    if (this.fleckMesh.instanceColor) this.fleckMesh.instanceColor.needsUpdate = true;
    this.starMesh.instanceMatrix.needsUpdate = true;
    if (this.starMesh.instanceColor) this.starMesh.instanceColor.needsUpdate = true;
    this.inkBeadMesh.instanceMatrix.needsUpdate = true;
    if (this.inkBeadMesh.instanceColor) this.inkBeadMesh.instanceColor.needsUpdate = true;
  }

  _initOldScarAtmosphere() {
    // 1) Tapered glowing scar-coal ember flake
    const emberTex = makeCanvasTex(64, (g, s) => {
      g.beginPath();
      g.moveTo(s * 0.5, s * 0.08);
      g.quadraticCurveTo(s * 0.72, s * 0.48, s * 0.52, s * 0.92);
      g.quadraticCurveTo(s * 0.28, s * 0.52, s * 0.5, s * 0.08);
      const grad = g.createLinearGradient(0, s * 0.08, 0, s * 0.92);
      grad.addColorStop(0.0, '#FFFBEB');
      grad.addColorStop(0.35, '#F97316');
      grad.addColorStop(0.7, '#DC2626');
      grad.addColorStop(1.0, 'rgba(41,18,20,0.0)');
      g.fillStyle = grad;
      g.fill();
    });
    this.scarEmberMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.24, 0.36),
      new THREE.MeshBasicNodeMaterial({
        map: emberTex,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
      SCAR_EMBER_COUNT
    );
    this.scarEmberMesh.frustumCulled = false;
    this.scarEmberMesh.renderOrder = 16;
    this.scene.add(this.scarEmberMesh);

    // 2) Chalk-ivory / pale-moss spore bokeh dust mote
    const boneDustTex = makeCanvasTex(64, (g, s) => {
      const c = s / 2;
      const grad = g.createRadialGradient(c, c, 0, c, c, c - 2);
      grad.addColorStop(0.0, 'rgba(241,245,249,0.92)');
      grad.addColorStop(0.45, 'rgba(203,213,225,0.34)');
      grad.addColorStop(1.0, 'rgba(167,243,208,0.0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, s, s);
    });
    this.boneDustMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.34, 0.34),
      new THREE.MeshBasicNodeMaterial({
        map: boneDustTex,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
      BONE_DUST_COUNT
    );
    this.boneDustMesh.frustumCulled = false;
    this.boneDustMesh.renderOrder = 14;
    this.scene.add(this.boneDustMesh);

    // 3) 24k Kintsugi gold-foil shard
    const goldLeafTex = makeCanvasTex(80, (g, s) => {
      g.beginPath();
      g.moveTo(18, 22);
      g.lineTo(54, 14);
      g.lineTo(66, 48);
      g.lineTo(36, 66);
      g.lineTo(14, 46);
      g.closePath();
      const grad = g.createLinearGradient(14, 14, 66, 66);
      grad.addColorStop(0.0, '#FFFBEB');
      grad.addColorStop(0.5, '#F59E0B');
      grad.addColorStop(1.0, '#92400E');
      g.fillStyle = grad;
      g.fill();
      g.strokeStyle = 'rgba(255,251,235,0.8)';
      g.lineWidth = 1.6;
      g.stroke();
    });
    this.goldLeafMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.28, 0.28),
      new THREE.MeshBasicNodeMaterial({
        map: goldLeafTex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        depthTest: false,
      }),
      GOLD_LEAF_COUNT
    );
    this.goldLeafMesh.frustumCulled = false;
    this.goldLeafMesh.renderOrder = 15;
    this.scene.add(this.goldLeafMesh);

    // 4) Anamorphic tapered soft 4-needle star glint
    const starSparkTex = makeCanvasTex(96, (g, s) => {
      const c = s / 2;
      const hGrad = g.createLinearGradient(8, c, s - 8, c);
      hGrad.addColorStop(0.0, 'rgba(254,249,195,0.0)');
      hGrad.addColorStop(0.5, 'rgba(255,253,240,0.92)');
      hGrad.addColorStop(1.0, 'rgba(254,249,195,0.0)');
      g.fillStyle = hGrad;
      g.beginPath();
      g.moveTo(8, c);
      g.quadraticCurveTo(c, c - 1.8, s - 8, c);
      g.quadraticCurveTo(c, c + 1.8, 8, c);
      g.fill();

      const vGrad = g.createLinearGradient(c, 8, c, s - 8);
      vGrad.addColorStop(0.0, 'rgba(254,249,195,0.0)');
      vGrad.addColorStop(0.5, 'rgba(255,253,240,0.92)');
      vGrad.addColorStop(1.0, 'rgba(254,249,195,0.0)');
      g.fillStyle = vGrad;
      g.beginPath();
      g.moveTo(c, 8);
      g.quadraticCurveTo(c + 1.8, c, c, s - 8);
      g.quadraticCurveTo(c - 1.8, c, c, 8);
      g.fill();

      const grad = g.createRadialGradient(c, c, 0, c, c, 18);
      grad.addColorStop(0.0, 'rgba(255,255,255,0.95)');
      grad.addColorStop(0.35, 'rgba(254,240,138,0.45)');
      grad.addColorStop(1.0, 'rgba(254,240,138,0.0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, s, s);
    });
    this.starSparkMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.55, 0.55),
      new THREE.MeshBasicNodeMaterial({
        map: starSparkTex,
        transparent: true,
        opacity: 0.82,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
      STAR_SPARK_COUNT
    );
    this.starSparkMesh.frustumCulled = false;
    this.starSparkMesh.renderOrder = 16;
    this.scene.add(this.starSparkMesh);

    const makeSeeds = (count, offset) => {
      const arr = new Float32Array(count * 4);
      for (let i = 0; i < count; i++) {
        const s = (i + offset) * 19.31;
        arr[i * 4 + 0] = hash(s);
        arr[i * 4 + 1] = hash(s * 1.4 + 3.2);
        arr[i * 4 + 2] = hash(s * 2.1 + 7.5);
        arr[i * 4 + 3] = hash(s * 0.8 + 11.4);
      }
      return arr;
    };
    this.scarEmberSeeds = makeSeeds(SCAR_EMBER_COUNT, 13);
    this.boneDustSeeds = makeSeeds(BONE_DUST_COUNT, 83);
    this.goldLeafSeeds = makeSeeds(GOLD_LEAF_COUNT, 149);
    this.starSparkSeeds = makeSeeds(STAR_SPARK_COUNT, 211);

    // 5) High-density neutral-white cosmic stardust pool for A8 bridge -> A3/A7 scorched ring convergence
    // Uses NormalBlending so overlapping ring particles preserve vivid flame-orange saturation under ACES tone mapping!
    const cosmicTex = makeCanvasTex(64, (g, s) => {
      const c = s / 2;
      const grad = g.createRadialGradient(c, c, 0, c, c, c - 2);
      grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
      grad.addColorStop(0.24, 'rgba(255,255,255,0.92)');
      grad.addColorStop(0.5, 'rgba(255,255,255,0.38)');
      grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, s, s);
    });
    this._cosmicOpacity = uniform(0.0);
    const cosmicMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      blending: THREE.NormalBlending,
      depthWrite: false,
      depthTest: false,
    });
    cosmicMat.colorNode = Fn(() => texture(cosmicTex, uv()).rgb.mul(instanceColor))();
    cosmicMat.opacityNode = Fn(() => texture(cosmicTex, uv()).a.mul(this._cosmicOpacity))();
    this.cosmicDustMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.085, 0.085),
      cosmicMat,
      COSMIC_DUST_COUNT
    );
    this.cosmicDustMesh.frustumCulled = false;
    this.cosmicDustMesh.renderOrder = 15;
    // Allocate instanceColor buffer BEFORE first WebGPU shader compile!
    for (let i = 0; i < COSMIC_DUST_COUNT; i++) {
      this.cosmicDustMesh.setColorAt(i, new THREE.Color('#FFFFFF'));
    }
    this.scene.add(this.cosmicDustMesh);

    // 6 floats per particle: [sx, sy, ringAngle, ringJitter, twinklePhase, speedSeed]
    this.cosmicDustSeeds = new Float32Array(COSMIC_DUST_COUNT * 6);
    for (let i = 0; i < COSMIC_DUST_COUNT; i++) {
      const s = (i + 37) * 31.17;
      const r0 = hash(s);
      const r1 = hash(s * 1.37 + 2.9);
      const r2 = hash(s * 2.13 + 5.7);
      const r3 = hash(s * 0.89 + 9.4);
      const r4 = hash(s * 1.71 + 13.8);
      const sx = (r0 - 0.5) * 15.4;
      const sy = (r1 - 0.5) * 8.2;
      const ringAngle = (i / COSMIC_DUST_COUNT) * Math.PI * 2 + (r2 - 0.5) * 0.08;
      // 88% tight along the scorched ring rim, 12% delicate inner/outer ember corona
      const isCorona = i % 8 === 0;
      const ringJitter = isCorona ? (r3 - 0.5) * 0.45 : (r3 - 0.5) * 0.09;
      this.cosmicDustSeeds[i * 6 + 0] = sx;
      this.cosmicDustSeeds[i * 6 + 1] = sy;
      this.cosmicDustSeeds[i * 6 + 2] = ringAngle;
      this.cosmicDustSeeds[i * 6 + 3] = ringJitter;
      this.cosmicDustSeeds[i * 6 + 4] = r4;
      this.cosmicDustSeeds[i * 6 + 5] = hash(s * 2.71 + 17.3);
    }
  }

  _updateOldScarAtmosphere(t, sb) {
    const id = sb.slide.id;
    const cAmber = new THREE.Color('#F59E0B');
    const cGold = new THREE.Color('#FBBF24');
    const cCrimson = new THREE.Color('#EF4444');
    const cBone = new THREE.Color('#ECFDF5');
    const cMoss = new THREE.Color('#6EE7B7');
    const cStar = new THREE.Color('#FEF9C3');

    for (let i = 0; i < SCAR_EMBER_COUNT; i++) this._hideSlot(this.scarEmberMesh, i);
    for (let i = 0; i < BONE_DUST_COUNT; i++) this._hideSlot(this.boneDustMesh, i);
    for (let i = 0; i < GOLD_LEAF_COUNT; i++) this._hideSlot(this.goldLeafMesh, i);
    for (let i = 0; i < STAR_SPARK_COUNT; i++) this._hideSlot(this.starSparkMesh, i);
    for (let i = 0; i < COSMIC_DUST_COUNT; i++) this._hideSlot(this.cosmicDustMesh, i);
    this._cosmicOpacity.value = 0.0;

    const setDust = (i, x, y, sc, color, intensity) => {
      this._dummy.position.set(x, y, 0.14);
      this._dummy.rotation.set(0, 0, 0);
      this._dummy.scale.setScalar(sc);
      this._dummy.updateMatrix();
      this.boneDustMesh.setMatrixAt(i, this._dummy.matrix);
      this._col.copy(color).multiplyScalar(intensity);
      this.boneDustMesh.setColorAt(i, this._col);
    };
    const setEmber = (i, x, y, sc, rot, color, intensity) => {
      this._dummy.position.set(x, y, 0.16);
      this._dummy.rotation.set(0, 0, rot);
      this._dummy.scale.setScalar(sc);
      this._dummy.updateMatrix();
      this.scarEmberMesh.setMatrixAt(i, this._dummy.matrix);
      this._col.copy(color).multiplyScalar(intensity);
      this.scarEmberMesh.setColorAt(i, this._col);
    };
    const setLeaf = (i, x, y, sc, rot, flipX, intensity) => {
      this._dummy.position.set(x, y, 0.15);
      this._dummy.rotation.set(0, 0, rot);
      this._dummy.scale.set(sc * flipX, sc, 1);
      this._dummy.updateMatrix();
      this.goldLeafMesh.setMatrixAt(i, this._dummy.matrix);
      this._col.copy(cGold).multiplyScalar(intensity);
      this.goldLeafMesh.setColorAt(i, this._col);
    };
    const setSpark = (i, x, y, sc, intensity) => {
      this._dummy.position.set(x, y, 0.16);
      this._dummy.rotation.set(0, 0, 0);
      this._dummy.scale.setScalar(sc);
      this._dummy.updateMatrix();
      this.starSparkMesh.setMatrixAt(i, this._dummy.matrix);
      this._col.copy(cStar).multiplyScalar(intensity);
      this.starSparkMesh.setColorAt(i, this._col);
    };

    if (id === 'oldscar_verse1') {
      // 4 warm amber dust motes inside the central corridor door-slit light wedge
      for (let i = 0; i < 4; i++) {
        const r1 = this.boneDustSeeds[i * 4 + 0];
        const r2 = this.boneDustSeeds[i * 4 + 1];
        const x = -1.2 + r1 * 2.4 + Math.sin(t * 0.35 + i * 2) * 0.18;
        const y = -3.2 + r2 * 4.8 + Math.cos(t * 0.25 + i * 1.5) * 0.15;
        setDust(i, x, y, 0.45 + r1 * 0.3, cAmber, 0.48 + 0.25 * Math.sin(t * 0.8 + i * 2));
      }
    } else if (id === 'oldscar_pre1' || id === 'oldscar_outro') {
      // Strictly 0 particles for breathless tension & dying silence!
    } else if (id === 'oldscar_chorus1' || id === 'oldscar_chorus2') {
      // Rising scar embers peel directly off the exact A3/A7 black-water ring perimeter
      const eCount = id === 'oldscar_chorus2' ? 8 : 6;
      for (let i = 0; i < eCount; i++) {
        const r1 = this.scarEmberSeeds[i * 4 + 0];
        const r2 = this.scarEmberSeeds[i * 4 + 1];
        const phase = (t * (0.14 + r1 * 0.08) + r2) % 1;
        const ang = (i / eCount) * Math.PI * 2 + r1 * 0.8 + t * 0.06;
        const x = SCAR_RING_CX + Math.cos(ang) * (SCAR_RING_RX * (0.88 + r1 * 0.22)) + Math.sin(t * 1.1 + i * 1.7) * 0.18;
        const y = SCAR_RING_CY + Math.sin(ang) * SCAR_RING_RY + phase * 3.4;
        setEmber(i, x, y, 0.44 + r2 * 0.36, Math.sin(t * 1.1 + i) * 0.3, i % 2 === 0 ? cGold : cCrimson, Math.sin(phase * Math.PI) * 0.88);
      }
      const lCount = id === 'oldscar_chorus2' ? 3 : 2;
      for (let i = 0; i < lCount; i++) {
        const r1 = this.goldLeafSeeds[i * 4 + 0];
        const r2 = this.goldLeafSeeds[i * 4 + 1];
        const side = i % 2 === 0 ? -1 : 1;
        const phase = (t * 0.09 + r2) % 1;
        const x = side * (SCAR_RING_RX * (0.55 + r1 * 0.65));
        const y = -0.3 + phase * 3.8;
        setLeaf(i, x, y, 0.4 + r1 * 0.22, t * 0.8 * side + r2 * 4, 0.35 + 0.65 * Math.abs(Math.cos(t * 1.7 + r1 * 6)), Math.sin(phase * Math.PI) * 0.68);
      }
    } else if (id === 'oldscar_interlude') {
      const fade = 1 - smoothstep(83.2, 84.8, t);
      if (fade > 0.01) {
        for (let i = 0; i < 4; i++) {
          const r1 = this.scarEmberSeeds[i * 4 + 0];
          const phase = (t * 0.18 + r1) % 1;
          setEmber(i, 1.3 + r1 * 1.8 + Math.sin(t + i) * 0.2, 0.4 + phase * 3.4, 0.48 + r1 * 0.3, 0.2, cAmber, Math.sin(phase * Math.PI) * 0.8 * fade);
        }
      }
    } else if (id === 'oldscar_verse2') {
      for (let i = 0; i < 7; i++) {
        const r1 = this.boneDustSeeds[i * 4 + 0];
        const r2 = this.boneDustSeeds[i * 4 + 1];
        const x = -5.8 + r1 * 7.6 + Math.sin(t * 0.3 + r2 * 6) * 0.26;
        const y = -1.6 + r2 * 5.2 + Math.cos(t * 0.22 + r1 * 6) * 0.2;
        setDust(i, x, y, 0.42 + r1 * 0.32, i % 3 === 0 ? cMoss : cBone, 0.5 + 0.25 * Math.sin(t * 0.7 + i));
      }
    } else if (id === 'oldscar_pre2') {
      for (let i = 0; i < 3; i++) {
        const r1 = this.boneDustSeeds[i * 4 + 0];
        const phase = (t * 0.14 + r1) % 1;
        setDust(i, (r1 - 0.5) * 3.4, -1.0 + phase * 4.2, 0.44 + r1 * 0.28, cBone, Math.sin(phase * Math.PI) * 0.65);
      }
      if (t >= 103.0) {
        const wake = smoothstep(103.0, 105.5, t);
        for (let i = 0; i < 3; i++) {
          const r1 = this.scarEmberSeeds[i * 4 + 0];
          const phase = (t * 0.22 + r1) % 1;
          setEmber(i, (r1 - 0.5) * 2.2, -0.6 + phase * 3.6, 0.48 + r1 * 0.3, -0.15, cCrimson, Math.sin(phase * Math.PI) * 0.85 * wake);
        }
      }
    } else if (id === 'oldscar_bridge') {
      const entry = smoothstep(142.8, 144.4, t);
      const fadeOut = smoothstep(158.4, 160.8, t);
      const cut = 1.0 - fadeOut;
      const env = entry * cut;
      this._cosmicOpacity.value = env * 0.94;
      if (env > 0.005) {
        const cCoolStar = new THREE.Color('#CBD5E1');
        const cFlameBright = new THREE.Color('#FF7A1A');
        const cFlameOrange = new THREE.Color('#FF4D0A');
        const cFlameRed = new THREE.Color('#DC2626');
        // Exact 2:36 ignition cue right as "点着烧光" is sung (155.75s -> 156.85s)
        const igniteGlobal = smoothstep(155.75, 156.85, t);

        for (let i = 0; i < COSMIC_DUST_COUNT; i++) {
          const base = i * 6;
          const sx = this.cosmicDustSeeds[base + 0];
          const sy = this.cosmicDustSeeds[base + 1];
          const baseAng = this.cosmicDustSeeds[base + 2];
          const rJit = this.cosmicDustSeeds[base + 3];
          const phase = this.cosmicDustSeeds[base + 4];
          const spd = this.cosmicDustSeeds[base + 5];

          // Per-particle staggered convergence: "所有散开的尘埃 回到原来方向" -> "认出你的模样"
          const tStart = 146.5 + spd * 1.1;
          const tEnd = 151.8 + spd * 1.1;
          const conv = smoothstep(tStart, tEnd, t);

          // Gentle cosmic float while scattered
          const fx = sx + Math.sin(t * (0.28 + spd * 0.25) + phase * 6.283) * 0.26;
          const fy = sy + Math.cos(t * (0.22 + spd * 0.2) + phase * 6.283) * 0.18;

          // Target point on exact A3/A7 black-water ring ellipse with slow orbital glide
          const ang = baseAng + (t - 146.5) * 0.09 * conv;
          const tx = SCAR_RING_CX + Math.cos(ang) * (SCAR_RING_RX + rJit);
          const ty = SCAR_RING_CY + Math.sin(ang) * (SCAR_RING_RY + rJit * 0.42);

          // Curved orbital swirl during travel so particles spiral gracefully inward
          const swirlAmp = Math.sin(conv * Math.PI) * (0.85 + spd * 0.85);
          const swirlSign = i % 2 === 0 ? 1 : -1;
          const swirlX = -Math.sin(ang) * swirlAmp * swirlSign;
          const swirlY = Math.cos(ang) * swirlAmp * 0.48 * swirlSign;

          let x = fx + (tx - fx) * conv + swirlX;
          let y = fy + (ty - fy) * conv + swirlY;

          // Phase 3 (2:36 "点着烧光"): fast flame-orange wave wraps cleanly around the ring
          const normAng = ((baseAng % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          const wave = smoothstep(0.0, 1.0, igniteGlobal * 1.45 - (normAng / (Math.PI * 2)) * 0.45);

          // ~12% corona particles peel upward like tiny fiery embers off the blazing ring
          const isPeel = i % 8 === 0;
          if (isPeel && wave > 0.01) {
            y += wave * wave * (0.65 + spd * 2.1);
            x += Math.sin(t * 2.8 + phase * 12.0) * 0.16 * wave;
          } else if (wave > 0.01) {
            // Subtle incandescent thermal shimmer along the locked ring
            x += Math.sin(t * 14.0 + i * 2.1) * 0.018 * wave;
            y += Math.cos(t * 12.0 + i * 1.7) * 0.015 * wave;
          }

          // Gentle dying-ember drift during smooth 2.4s exit fade
          if (fadeOut > 0.001) {
            y += fadeOut * (0.25 + spd * 0.65);
          }

          // Async star blinking when scattered -> crisp stardust ring -> vivid flame orange at 2:36
          // Keep RGB vibrant during fadeOut (true GPU alpha handles dissolution without black dots!)
          const blinkRaw = Math.sin(t * (1.2 + spd * 2.4) + phase * 6.283) * 0.5 + 0.5;
          const blink = 0.22 + 0.78 * Math.pow(blinkRaw, 2.2);
          const lum = (blink * (1 - conv) + (0.72 + 0.22 * blinkRaw) * conv) * (1.0 + wave * 0.22);

          const baseScale = 0.45 + spd * 0.65;
          let sc = isPeel && wave > 0.01
            ? baseScale * (0.68 + 0.28 * wave)
            : baseScale * (0.88 + 0.28 * conv) * (1.0 + wave * 0.28);
          sc *= 1.0 - fadeOut * 0.28;

          this._dummy.position.set(x, y, 0.15);
          this._dummy.rotation.set(0, 0, 0);
          this._dummy.scale.setScalar(sc);
          this._dummy.updateMatrix();
          this.cosmicDustMesh.setMatrixAt(i, this._dummy.matrix);

          // Pre-2:36 stardust -> smooth per-particle lerp into vivid A3/A7 flame orange
          this._col.copy(i % 3 === 0 ? cCoolStar : cStar).lerp(cGold, conv * 0.42);
          if (wave > 0.001) {
            const targetFlame = isPeel
              ? cFlameOrange.clone().lerp(cFlameRed, 0.45 + spd * 0.4)
              : Math.abs(rJit) < 0.024
                ? cFlameBright
                : cFlameOrange;
            this._col.lerp(targetFlame, wave);
          }
          const intensityBoost = wave > 0.001 ? 0.98 + wave * 0.24 : 0.95;
          this._col.multiplyScalar(lum * intensityBoost);
          this.cosmicDustMesh.setColorAt(i, this._col);
        }

        // Keep 4 subtle accent star glints fading out as particles converge
        const starFade = env * (1 - smoothstep(148.5, 153.5, t));
        if (starFade > 0.01) {
          for (let i = 0; i < 4; i++) {
            const r1 = this.starSparkSeeds[i * 4 + 0];
            const r2 = this.starSparkSeeds[i * 4 + 1];
            const pulse = 0.25 + 0.75 * Math.pow(Math.sin(t * (0.9 + r1 * 0.8) + i * 1.4) * 0.5 + 0.5, 2.0);
            setSpark(i, -6.4 + r1 * 12.8, 0.6 + r2 * 3.2, 0.3 + pulse * 0.48, pulse * 0.72 * starFade);
          }
        }
      }
    } else if (id === 'oldscar_final' && t < 204.5) {
      for (let i = 0; i < 8; i++) {
        const r1 = this.scarEmberSeeds[i * 4 + 0];
        const r2 = this.scarEmberSeeds[i * 4 + 1];
        const phase = (t * (0.2 + r1 * 0.1) + r2) % 1;
        const x = -5.2 + r1 * 10.4 + Math.sin(t * 1.4 + i) * 0.38;
        const y = -2.2 + phase * 6.0;
        setEmber(i, x, y, 0.56 + r2 * 0.48, Math.sin(t * 1.3 + i) * 0.4, i % 3 === 0 ? cStar : (i % 2 === 0 ? cGold : cCrimson), Math.sin(phase * Math.PI) * 0.96);
      }
      for (let i = 0; i < 5; i++) {
        const r1 = this.goldLeafSeeds[i * 4 + 0];
        const r2 = this.goldLeafSeeds[i * 4 + 1];
        const phase = (t * 0.14 + r2) % 1;
        setLeaf(i, -6.2 + r1 * 12.4, -2.0 + phase * 6.0, 0.55 + r1 * 0.35, t * 1.1 * (i % 2 === 0 ? 1 : -1) + r2 * 5, 0.35 + 0.65 * Math.abs(Math.cos(t * 2.1 + r1 * 6)), Math.sin(phase * Math.PI) * 0.85);
      }
      for (let i = 0; i < 3; i++) {
        const r1 = this.starSparkSeeds[i * 4 + 0];
        const pulse = 0.25 + 0.75 * Math.pow(Math.sin(t * 2.2 + i * 2.1) * 0.5 + 0.5, 2.0);
        setSpark(i, -4.4 + r1 * 8.8, 1.2 + i * 0.75, 0.42 + pulse * 0.6, pulse * 0.85);
      }
    }

    this.scarEmberMesh.instanceMatrix.needsUpdate = true;
    if (this.scarEmberMesh.instanceColor) this.scarEmberMesh.instanceColor.needsUpdate = true;
    this.boneDustMesh.instanceMatrix.needsUpdate = true;
    if (this.boneDustMesh.instanceColor) this.boneDustMesh.instanceColor.needsUpdate = true;
    this.goldLeafMesh.instanceMatrix.needsUpdate = true;
    if (this.goldLeafMesh.instanceColor) this.goldLeafMesh.instanceColor.needsUpdate = true;
    this.starSparkMesh.instanceMatrix.needsUpdate = true;
    if (this.starSparkMesh.instanceColor) this.starSparkMesh.instanceColor.needsUpdate = true;
    this.cosmicDustMesh.instanceMatrix.needsUpdate = true;
    if (this.cosmicDustMesh.instanceColor) this.cosmicDustMesh.instanceColor.needsUpdate = true;
  }

  _initOverfittingAtmosphere() {
    // Neutral-white pinpoint texture + NormalBlending + pre-allocated instanceColor
    // avoids WebGPU dead-color compilation AND dark-dot fade artifacts!
    const nodeTex = makeCanvasTex(64, (g, s) => {
      const c = s / 2;
      const grad = g.createRadialGradient(c, c, 0, c, c, c - 2);
      grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
      grad.addColorStop(0.28, 'rgba(255,255,255,0.92)');
      grad.addColorStop(0.55, 'rgba(255,255,255,0.34)');
      grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, s, s);
    });
    this._overfitOpacity = uniform(0.0);
    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      blending: THREE.NormalBlending,
      depthWrite: false,
      depthTest: false,
    });
    mat.colorNode = Fn(() => texture(nodeTex, uv()).rgb.mul(instanceColor))();
    mat.opacityNode = Fn(() => texture(nodeTex, uv()).a.mul(this._overfitOpacity))();

    this.overfitMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.09, 0.09),
      mat,
      OVERFIT_NODE_COUNT
    );
    this.overfitMesh.frustumCulled = false;
    this.overfitMesh.renderOrder = 16;
    for (let i = 0; i < OVERFIT_NODE_COUNT; i++) {
      this.overfitMesh.setColorAt(i, new THREE.Color('#FFFFFF'));
    }
    this.scene.add(this.overfitMesh);

    // 6 floats per node: [r0, r1, r2, r3, angle, ringIdx]
    this.overfitSeeds = new Float32Array(OVERFIT_NODE_COUNT * 6);
    for (let i = 0; i < OVERFIT_NODE_COUNT; i++) {
      const s = (i + 53) * 29.37;
      this.overfitSeeds[i * 6 + 0] = hash(s);
      this.overfitSeeds[i * 6 + 1] = hash(s * 1.31 + 2.7);
      this.overfitSeeds[i * 6 + 2] = hash(s * 2.09 + 5.3);
      this.overfitSeeds[i * 6 + 3] = hash(s * 0.83 + 9.1);
      this.overfitSeeds[i * 6 + 4] = (i / OVERFIT_NODE_COUNT) * Math.PI * 2 + (hash(s * 1.7 + 4.1) - 0.5) * 0.14;
      this.overfitSeeds[i * 6 + 5] = i % 3;
    }
  }

  _updateOverfittingAtmosphere(t, sb, audio) {
    const id = sb.slide.id;
    const cCyan = new THREE.Color('#22D3EE');
    const cSky = new THREE.Color('#38BDF8');
    const cMagenta = new THREE.Color('#FF2E93');
    const cViolet = new THREE.Color('#E879F9');
    const cWhite = new THREE.Color('#F8FAFC');
    const bassPulse = audio?.bassPulse ?? 0.0;

    for (let i = 0; i < OVERFIT_NODE_COUNT; i++) this._hideSlot(this.overfitMesh, i);
    this._overfitOpacity.value = 0.0;

    const setNode = (i, x, y, sc, color, boost = 1.0, z = 0.15) => {
      this._dummy.position.set(x, y, z);
      this._dummy.rotation.set(0, 0, 0);
      this._dummy.scale.setScalar(sc);
      this._dummy.updateMatrix();
      this.overfitMesh.setMatrixAt(i, this._dummy.matrix);
      this._col.copy(color).multiplyScalar(boost);
      this.overfitMesh.setColorAt(i, this._col);
    };

    if (id === 'overfit_intro') {
      // 240 cyan oscilloscope-wave dots + subtle origin coordinates
      const entry = smoothstep(0.2, 2.2, t);
      this._overfitOpacity.value = 0.84 * entry;
      for (let i = 0; i < 200; i++) {
        const u = i / 199;
        const x = (u - 0.5) * 14.4;
        const env = Math.sin(u * Math.PI);
        const y = -0.35 + env * (Math.sin(u * 22.0 - t * 2.8) * 0.42 + Math.sin(u * 9.0 + t * 1.4) * 0.22) * (0.6 + bassPulse * 0.55);
        setNode(i, x, y, 0.42 + env * 0.42, i % 11 === 0 ? cMagenta : cCyan, 0.9 + env * 0.25);
      }
      for (let i = 200; i < 240; i++) {
        const b = i * 6;
        const r0 = this.overfitSeeds[b + 0];
        const r1 = this.overfitSeeds[b + 1];
        const r2 = this.overfitSeeds[b + 2];
        const x = (r0 - 0.5) * 13.5;
        const y = (r1 - 0.5) * 6.8 + Math.sin(t * 0.5 + r2 * 6.28) * 0.2;
        const pulse = 0.35 + 0.65 * Math.pow(Math.sin(t * 1.8 + r2 * 10) * 0.5 + 0.5, 2.0);
        setNode(i, x, y, 0.38 + pulse * 0.32, cSky, 0.65 + pulse * 0.4);
      }
    } else if (id === 'overfit_verse1') {
      // 40 crisp cyan data packets orbiting the central memory bus
      this._overfitOpacity.value = 0.86;
      const beatRate = 118 / 60;
      for (let i = 0; i < 40; i++) {
        const u = ((i / 40) + t * 0.08 * beatRate * 0.5) % 1;
        const ang = u * Math.PI * 2;
        const rx = i % 2 === 0 ? 3.55 : 2.55;
        const ry = i % 2 === 0 ? 1.15 : 0.78;
        const x = Math.cos(ang) * rx;
        const y = -0.85 + Math.sin(ang) * ry;
        const hot = i % 5 === 0;
        setNode(i, x, y, hot ? 0.95 : 0.62, hot ? cMagenta : cCyan, hot ? 1.15 : 0.92);
      }
    } else if (id === 'overfit_pre1' || id === 'overfit_pre2') {
      // 64 cyan/magenta nodes flowing symmetrically into slide_02's magenta dead-loop ring
      const isPre2 = id === 'overfit_pre2';
      this._overfitOpacity.value = 0.88;
      const ringCx = -1.89;
      const ringCy = -1.42;
      for (let i = 0; i < 64; i++) {
        const b = i * 6;
        const r0 = this.overfitSeeds[b + 0];
        const phase = (t * (isPre2 ? 0.34 : 0.24) + r0) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const branchSpread = (1 - Math.pow(phase, 0.72)) * (0.9 + (i % 4) * 0.85);
        const x = ringCx + side * branchSpread + Math.sin(phase * Math.PI * 2 + i) * 0.06;
        const y = 3.6 - phase * (3.6 - ringCy);
        const nearLock = smoothstep(0.68, 0.98, phase);
        this._col.copy(cCyan).lerp(cMagenta, isPre2 ? Math.max(0.35, nearLock) : nearLock);
        setNode(i, x, y, 0.52 + nearLock * 0.58, this._col, 0.92 + nearLock * 0.28);
      }
    } else if (id === 'overfit_chorus1' || id === 'overfit_chorus2' || id === 'overfit_final') {
      const count = id === 'overfit_final' ? 140 : id === 'overfit_chorus2' ? 120 : 100;
      this._overfitOpacity.value = 0.9;
      for (let i = 0; i < count; i++) {
        const b = i * 6;
        const r0 = this.overfitSeeds[b + 0];
        const r1 = this.overfitSeeds[b + 1];
        const r2 = this.overfitSeeds[b + 2];
        const baseAng = (i / count) * Math.PI * 2 + r0 * 0.45;
        const speed = 0.22 + r0 * 0.45;
        const ang = baseAng + t * speed * (i % 2 === 0 ? 1 : -1);
        const radius = (0.7 + r1 * 5.2) * (1.0 - bassPulse * 0.08);
        const phase = (t * (0.18 + r2 * 0.25) + r0) % 1;
        const x = Math.cos(ang) * radius;
        const y = id === 'overfit_chorus1'
          ? -1.6 + phase * 5.2 + Math.sin(ang * 2) * 0.35
          : Math.sin(ang) * radius * 0.48 + (phase - 0.5) * 2.2;
        const isMag = i % 3 === 0;
        const color = i % 9 === 0 ? cWhite : (isMag ? cMagenta : cCyan);
        const sc = (0.45 + r2 * 0.65) * (1.0 + bassPulse * 0.35);
        setNode(i, x, y, sc, color, 0.95 + bassPulse * 0.2);
      }
    } else if (id === 'overfit_verse2') {
      // 80 cyan vector-space constellation nodes + 14 magenta cosine homing pulses
      this._overfitOpacity.value = 0.88;
      for (let i = 0; i < 80; i++) {
        const b = i * 6;
        const r0 = this.overfitSeeds[b + 0];
        const r1 = this.overfitSeeds[b + 1];
        const r2 = this.overfitSeeds[b + 2];
        const x = (r0 - 0.5) * 14.2 + Math.sin(t * 0.35 + r2 * 6.28) * 0.22;
        const y = (r1 - 0.5) * 6.8 + Math.cos(t * 0.28 + r0 * 6.28) * 0.16;
        setNode(i, x, y, 0.45 + r2 * 0.42, i % 6 === 0 ? cWhite : cSky, 0.85);
      }
      for (let i = 80; i < 94; i++) {
        const b = i * 6;
        const ang = ((i - 80) / 14) * Math.PI * 2 + this.overfitSeeds[b + 1] * 0.4;
        const phase = (t * 0.38 + this.overfitSeeds[b + 0]) % 1;
        const dist = (1 - phase) * 5.8;
        setNode(i, Math.cos(ang) * dist, Math.sin(ang) * dist * 0.55, 0.62 + (1 - phase) * 0.45, cMagenta, 1.15);
      }
    } else if (id === 'overfit_bridge_denoise') {
      // ALL 1,200 nodes: chaotic Gaussian noise snow (159.5..163.5) -> razor-sharp nested rings (163.5..176.2)
      const entry = smoothstep(159.5, 161.2, t);
      this._overfitOpacity.value = 0.94 * entry;
      const ringRadii = [2.6, 1.75, 0.95];
      for (let i = 0; i < OVERFIT_NODE_COUNT; i++) {
        const b = i * 6;
        const r0 = this.overfitSeeds[b + 0];
        const r1 = this.overfitSeeds[b + 1];
        const r2 = this.overfitSeeds[b + 2];
        const r3 = this.overfitSeeds[b + 3];
        const baseAng = this.overfitSeeds[b + 4];
        const ringIdx = this.overfitSeeds[b + 5];

        const tStart = 163.2 + r2 * 1.6;
        const tEnd = 173.8 + r2 * 2.4;
        const conv = smoothstep(tStart, tEnd, t);

        // Noisy scattered position with slight digital jitter fading to 0
        const noiseAmp = (1 - conv) * (0.28 + r3 * 0.42);
        const nx = (r0 - 0.5) * 15.6 + Math.sin(t * 7.5 + i * 1.7) * noiseAmp;
        const ny = (r1 - 0.5) * 8.6 + Math.cos(t * 6.8 + i * 2.3) * noiseAmp;

        const targetR = ringRadii[ringIdx] + (r3 - 0.5) * 0.08;
        const ang = baseAng + (t - 163.2) * (ringIdx === 2 ? -0.42 : ringIdx === 1 ? 0.28 : -0.18) * conv;
        const tx = Math.cos(ang) * targetR;
        const ty = Math.sin(ang) * targetR * (0.86 + ringIdx * 0.06);

        const swirl = Math.sin(conv * Math.PI) * (0.7 + r2 * 0.8);
        const x = nx + (tx - nx) * conv - Math.sin(ang) * swirl * (ringIdx === 1 ? -1 : 1);
        const y = ny + (ty - ny) * conv + Math.cos(ang) * swirl * 0.65;

        const isCore = ringIdx === 2;
        const color = isCore
          ? cCyan.clone().lerp(cMagenta, conv)
          : ringIdx === 1
            ? cSky.clone().lerp(cViolet, conv * 0.65)
            : cCyan;
        const sc = (0.48 + r2 * 0.42) * (0.85 + conv * 0.35);
        setNode(i, x, y, sc, color, 0.92 + conv * 0.22);
      }
    } else if (id === 'overfit_bridge_singularity') {
      // ALL 1,200 nodes shift cyan -> blazing magenta/white & spiral inward to (0,0) event horizon
      const prog = Math.max(0, Math.min(1, (t - 177.2) / 15.3));
      const fadeOut = smoothstep(191.0, 192.5, t);
      this._overfitOpacity.value = 0.96 * (1.0 - fadeOut);
      const ringRadii = [2.6, 1.75, 0.95];
      for (let i = 0; i < OVERFIT_NODE_COUNT; i++) {
        const b = i * 6;
        const r2 = this.overfitSeeds[b + 2];
        const r3 = this.overfitSeeds[b + 3];
        const baseAng = this.overfitSeeds[b + 4];
        const ringIdx = this.overfitSeeds[b + 5];

        const collapse = Math.pow(prog, 1.35 + r2 * 0.45);
        const startR = ringRadii[ringIdx] + (r3 - 0.5) * 0.14;
        const r = startR * (1.0 - collapse * 0.94) + 0.08 * Math.sin(t * 4.0 + i);
        const angVel = 0.55 + collapse * 5.2 + ringIdx * 0.35;
        const ang = baseAng + (t - 177.2) * angVel;

        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r * (0.88 - collapse * 0.18);

        const heat = smoothstep(0.05, 0.72, collapse);
        this._col.copy(cCyan).lerp(cMagenta, heat);
        if (collapse > 0.78) this._col.lerp(cWhite, (collapse - 0.78) / 0.22 * 0.75);
        const sc = (0.55 + r2 * 0.48) * (1.0 + collapse * 0.38) * (1.0 - fadeOut * 0.3);
        setNode(i, x, y, sc, this._col, 0.98 + heat * 0.28);
      }
    } else if (id === 'overfit_break') {
      // Strictly 0 particles during halting monologue (192.5..202.5); then radial tick riser
      if (t >= 202.5) {
        const ramp = smoothstep(202.5, 208.65, t);
        this._overfitOpacity.value = 0.9 * ramp;
        for (let i = 0; i < 160; i++) {
          const b = i * 6;
          const ang = (i / 160) * Math.PI * 2 + this.overfitSeeds[b + 1] * 0.2;
          const phase = (t * (0.6 + ramp * 1.4) + this.overfitSeeds[b + 0]) % 1;
          const dist = (1.0 - phase) * (5.6 - ramp * 2.2) + 0.25;
          setNode(i, Math.cos(ang) * dist, 0.765 + Math.sin(ang) * dist * 0.62, 0.45 + ramp * 0.48, i % 3 === 0 ? cMagenta : cCyan, 0.95 + ramp * 0.25);
        }
      }
    } else if (id === 'overfit_post') {
      // 120 acid-magenta bias streaks leaning along +4.7 deg RLHF tilt vector
      this._overfitOpacity.value = 0.92;
      const tilt = 0.082;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      for (let i = 0; i < 120; i++) {
        const b = i * 6;
        const r0 = this.overfitSeeds[b + 0];
        const r1 = this.overfitSeeds[b + 1];
        const phase = (t * (0.75 + r0 * 0.5) + r1) % 1;
        const lx = -7.8 + phase * 15.6;
        const ly = (r0 - 0.5) * 6.8;
        const x = lx * cosT - ly * sinT;
        const y = lx * sinT + ly * cosT;
        setNode(i, x, y, 0.62 + r1 * 0.45, i % 4 === 0 ? cCyan : cMagenta, 1.05);
      }
    } else if (id === 'overfit_outro') {
      // 180 cyan/white pinpoint nodes gently converging 360° into slide_08's Fixed Point (0, +0.765)
      const fade = 1.0 - smoothstep(255.0, 260.8, t);
      this._overfitOpacity.value = 0.88 * fade;
      if (fade > 0.005) {
        const prog = Math.max(0, Math.min(1, (t - 243.5) / 17.5));
        for (let i = 0; i < 180; i++) {
          const b = i * 6;
          const r0 = this.overfitSeeds[b + 0];
          const r2 = this.overfitSeeds[b + 2];
          const ang = (i / 180) * Math.PI * 2 + (t - 243.5) * 0.14;
          const startDist = 1.2 + r0 * 5.2;
          const dist = startDist * (1.0 - smoothstep(0.0, 0.95, prog) * 0.96);
          const color = i % 10 === 0 ? cMagenta : (i % 3 === 0 ? cWhite : cCyan);
          setNode(i, Math.cos(ang) * dist, 0.765 + Math.sin(ang) * dist * 0.56, 0.42 + r2 * 0.34, color, 0.9);
        }
      }
    }

    this.overfitMesh.instanceMatrix.needsUpdate = true;
    if (this.overfitMesh.instanceColor) this.overfitMesh.instanceColor.needsUpdate = true;
  }
}
