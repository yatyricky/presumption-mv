import * as THREE from 'three/webgpu';
import {
  Fn,
  clamp,
  dot,
  mix,
  pow,
  sin,
  smoothstep,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
} from 'three/tsl';

function smoothstepJS(e0, e1, x) {
  const u = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return u * u * (3 - 2 * u);
}

function makeWingTexture(isUpper) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 128);

  g.beginPath();
  if (isUpper) {
    // Ivory sunlit cel-gouache upper wing pointing right (+X)
    g.moveTo(8, 124);
    g.lineTo(248, 124);
    g.lineTo(26, 18);
    g.closePath();
    const grad = g.createLinearGradient(16, 18, 220, 124);
    grad.addColorStop(0.0, '#FFFDF7');
    grad.addColorStop(0.55, '#FEF3C7');
    grad.addColorStop(1.0, '#FFF8EB');
    g.fillStyle = grad;
  } else {
    // Cool shaded underside wing pointing right (+X)
    g.moveTo(8, 4);
    g.lineTo(248, 4);
    g.lineTo(36, 98);
    g.closePath();
    const grad = g.createLinearGradient(16, 4, 210, 96);
    grad.addColorStop(0.0, '#BFDBFE');
    grad.addColorStop(0.65, '#93C5FD');
    grad.addColorStop(1.0, '#E0F2FE');
    g.fillStyle = grad;
  }
  g.fill();

  g.strokeStyle = 'rgba(15, 41, 66, 0.72)';
  g.lineWidth = 4;
  g.lineJoin = 'round';
  g.stroke();

  // Subtle folded paper crease sheen
  g.beginPath();
  if (isUpper) {
    g.moveTo(16, 112);
    g.lineTo(234, 120);
  } else {
    g.moveTo(18, 14);
    g.lineTo(230, 8);
  }
  g.strokeStyle = isUpper ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.45)';
  g.lineWidth = 2.5;
  g.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeFuselageTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 64);
  g.beginPath();
  g.moveTo(10, 32);
  g.lineTo(248, 32);
  g.lineTo(42, 56);
  g.closePath();
  const grad = g.createLinearGradient(10, 32, 248, 32);
  grad.addColorStop(0.0, '#1E3A5F');
  grad.addColorStop(0.6, '#3B6E9C');
  grad.addColorStop(1.0, '#60A5FA');
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = 'rgba(15, 41, 66, 0.65)';
  g.lineWidth = 3;
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createPropMaterial(tex, uTint, uOpacity) {
  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: THREE.DoubleSide,
  });
  mat.colorNode = Fn(() => {
    const c = texture(tex, uv()).rgb;
    return c.mul(uTint);
  })();
  mat.opacityNode = Fn(() => texture(tex, uv()).a.mul(uOpacity))();
  return mat;
}

function createRibbonMaterial(uTime, uAlpha, uColA, uColB, uSpecCol) {
  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: THREE.DoubleSide,
  });
  mat.colorNode = Fn(() => {
    const p = uv();
    const grad = mix(uColA, uColB, p.x);
    const sheenWave = sin(p.x.mul(18.0).sub(uTime.mul(3.4)).add(p.y.mul(4.0))).mul(0.5).add(0.5);
    const sheen = pow(clamp(sheenWave, 0.0001, 1.0), 6.0);
    const edgeHi = pow(clamp(sin(p.y.mul(3.14159)), 0.0001, 1.0), 0.7);
    return grad.add(uSpecCol.mul(sheen).mul(edgeHi).mul(0.75));
  })();
  mat.opacityNode = Fn(() => {
    const p = uv();
    // Tapered calligraphic brush silhouette fading cleanly at both tips
    const headFade = smoothstep(0.0, 0.14, p.x);
    const tailFade = smoothstep(0.72, 1.0, p.x).oneMinus();
    const crossFade = smoothstep(0.0, 0.25, p.y).mul(smoothstep(0.75, 1.0, p.y).oneMinus());
    return headFade.mul(tailFade).mul(crossFade).mul(uAlpha);
  })();
  return mat;
}

/**
 * Reusable Articulated 2D Skeletal Foreground Prop System (WebGPU/TSL):
 * 1) Multi-bone flexing cel-gouache Origami Paper Airplane (`root -> fuselage + upperWing + lowerWing`)
 * 2) 6-bone kinematic Wet-Ink Calligraphic Ribbon with gliding specular TSL shader
 */
export class Rigged2DProps {
  constructor(scene, trackConfig = {}) {
    this.scene = scene;
    this.enabled = Boolean(trackConfig?.features?.rigged2DProps);
    this.trackId = trackConfig?.id || '';
    if (!this.enabled) return;

    if (this.trackId === '02-old-scar') {
      this._initKintsugiVein();
      this._initEmberAshWisp();
    } else {
      this._initOrigamiPlane();
      this._initWetInkRibbon();
    }
  }

  _initOrigamiPlane() {
    this.planeTint = uniform(new THREE.Color('#FFFFFF'));
    this.planeOpacity = uniform(0.0);

    this.planeRoot = new THREE.Group();
    this.planeRoot.renderOrder = 18;
    this.planeRoot.visible = false;

    const fuseMat = createPropMaterial(makeFuselageTexture(), this.planeTint, this.planeOpacity);
    const upperMat = createPropMaterial(makeWingTexture(true), this.planeTint, this.planeOpacity);
    const lowerMat = createPropMaterial(makeWingTexture(false), this.planeTint, this.planeOpacity);

    const fuseGeo = new THREE.PlaneGeometry(1.5, 0.36);
    this.fuselage = new THREE.Mesh(fuseGeo, fuseMat);
    this.fuselage.position.set(0, 0, -0.01);
    this.planeRoot.add(this.fuselage);

    // Upper wing bone pivoted along central crease
    this.upperWingBone = new THREE.Group();
    this.upperWingBone.position.set(0, 0.0, 0.01);
    const upGeo = new THREE.PlaneGeometry(1.55, 0.78);
    upGeo.translate(0, 0.38, 0);
    this.upperWing = new THREE.Mesh(upGeo, upperMat);
    this.upperWingBone.add(this.upperWing);
    this.planeRoot.add(this.upperWingBone);

    // Lower wing bone pivoted along central crease
    this.lowerWingBone = new THREE.Group();
    this.lowerWingBone.position.set(0, 0.0, 0.0);
    const loGeo = new THREE.PlaneGeometry(1.55, 0.62);
    loGeo.translate(0, -0.3, 0);
    this.lowerWing = new THREE.Mesh(loGeo, lowerMat);
    this.lowerWingBone.add(this.lowerWing);
    this.planeRoot.add(this.lowerWingBone);

    this.scene.add(this.planeRoot);
  }

  _initWetInkRibbon() {
    this.ribTime = uniform(0.0);
    this.ribAlpha = uniform(0.0);
    this.ribColA = uniform(new THREE.Color('#1D4ED8'));
    this.ribColB = uniform(new THREE.Color('#F59E0B'));
    this.ribSpec = uniform(new THREE.Color('#FFFDF5'));

    this.ribGeo = new THREE.PlaneGeometry(5.6, 0.38, 40, 2);
    this.ribBasePos = new Float32Array(this.ribGeo.attributes.position.array);
    this.ribBaseUv = new Float32Array(this.ribGeo.attributes.uv.array);
    this.ribMat = createRibbonMaterial(this.ribTime, this.ribAlpha, this.ribColA, this.ribColB, this.ribSpec);
    this.ribMesh = new THREE.Mesh(this.ribGeo, this.ribMat);
    this.ribMesh.renderOrder = 17;
    this.ribMesh.visible = false;
    this.scene.add(this.ribMesh);
  }

  _evalPlaneFlight(t) {
    // Flight 1: Act 02 Verse 1 (24.6s - 34.2s) — morning coastal climb L->R
    if (t >= 24.6 && t <= 34.2) {
      const p = (t - 24.6) / (34.2 - 24.6);
      const ease = p * p * (3 - 2 * p);
      const x = -7.1 + ease * 14.9;
      const y = -0.55 + Math.sin(p * Math.PI) * 1.15 + ease * 2.55;
      const dx = 14.9;
      const dy = Math.cos(p * Math.PI) * Math.PI * 1.15 + 2.55;
      const ang = Math.atan2(dy, dx);
      const alpha = smoothstepJS(0.0, 0.1, p) * (1 - smoothstepJS(0.86, 1.0, p));
      const scale = 0.88 - ease * 0.24;
      return { active: true, x, y, ang, flipX: 1, scale, alpha, tint: '#FFFFFF', flapFreq: 5.2 };
    }
    // Flight 2: Act 10 Final Chorus (174.5s - 184.5s) — golden-hour glide R->L
    if (t >= 174.5 && t <= 184.5) {
      const p = (t - 174.5) / (184.5 - 174.5);
      const ease = p * p * (3 - 2 * p);
      const x = 7.6 - ease * 15.2;
      const y = 1.65 + Math.sin(p * Math.PI * 1.2) * 0.65 + ease * 0.72;
      const dx = -15.2;
      const dy = Math.cos(p * Math.PI * 1.2) * 1.2 * Math.PI * 0.65 + 0.72;
      const ang = Math.atan2(dy, -dx);
      const alpha = smoothstepJS(0.0, 0.1, p) * (1 - smoothstepJS(0.86, 1.0, p));
      const scale = 0.82 - ease * 0.18;
      return { active: true, x, y, ang, flipX: -1, scale, alpha, tint: '#FFE0B2', flapFreq: 4.4 };
    }
    return { active: false };
  }

  _updateOrigamiPlane(t) {
    const fl = this._evalPlaneFlight(t);
    if (!fl.active) {
      this.planeRoot.visible = false;
      this.planeOpacity.value = 0;
      return;
    }
    this.planeRoot.visible = true;
    this.planeRoot.position.set(fl.x, fl.y, 0.18);
    this.planeRoot.rotation.set(0, 0, fl.ang * fl.flipX);
    this.planeRoot.scale.set(fl.scale * fl.flipX, fl.scale, 1);

    // Subtle multi-bone wing flex (never cartoonish flapping — crisp paper aerodynamics!)
    const flex = Math.sin(t * fl.flapFreq) * 0.085 + Math.sin(t * 2.1) * 0.04;
    this.upperWingBone.scale.set(1, 1 + flex, 1);
    this.upperWingBone.rotation.z = flex * 0.4;
    this.lowerWingBone.scale.set(1, 1 - flex * 0.75, 1);
    this.lowerWingBone.rotation.z = -flex * 0.3;

    this.planeTint.value.set(fl.tint);
    this.planeOpacity.value = fl.alpha * 0.94;
  }

  _updateWetInkRibbon(t) {
    let active = false;
    let p = 0;
    let baseX = 0;
    let baseY = 0;
    let amp = 0.45;
    let colA = '#1D4ED8';
    let colB = '#F59E0B';
    let widthScale = 1.0;

    // Window 1: Act 01 Intro (9.8s - 13.3s) — "墨迹还没干"
    if (t >= 9.8 && t <= 13.3) {
      active = true;
      p = (t - 9.8) / 3.5;
      baseX = 0.0;
      baseY = -0.35;
      amp = 0.42;
      colA = '#1D4ED8';
      colB = '#38BDF8';
      widthScale = 0.92;
    }
    // Window 2: Act 03 Pre-Chorus 1 (44.8s - 51.8s) — "这一行 我来写完" melisma!
    else if (t >= 44.8 && t <= 51.8) {
      active = true;
      p = (t - 44.8) / 7.0;
      baseX = -0.25;
      baseY = 0.85;
      amp = 0.56;
      colA = '#0284C7';
      colB = '#FFB703';
      widthScale = 1.18;
    }

    if (!active) {
      this.ribMesh.visible = false;
      this.ribAlpha.value = 0;
      return;
    }

    this.ribMesh.visible = true;
    this.ribTime.value = t;
    this.ribColA.value.set(colA);
    this.ribColB.value.set(colB);
    const alpha = smoothstepJS(0.0, 0.16, p) * (1 - smoothstepJS(0.76, 1.0, p));
    this.ribAlpha.value = alpha * 0.82;

    // 6-bone kinematic wave chain deforming the ribbon spine deterministically
    const boneCount = 6;
    const spineY = new Float32Array(boneCount + 1);
    const spineNormX = new Float32Array(boneCount + 1);
    const spineNormY = new Float32Array(boneCount + 1);
    for (let b = 0; b <= boneCount; b++) {
      const u = b / boneCount;
      spineY[b] = Math.sin(u * Math.PI * 1.45 - t * 2.2) * amp * Math.sin(u * Math.PI);
    }
    for (let b = 0; b <= boneCount; b++) {
      const dy = spineY[Math.min(boneCount, b + 1)] - spineY[Math.max(0, b - 1)];
      const dx = 1.0;
      const inv = 1 / (Math.hypot(dx, dy) || 1);
      spineNormX[b] = -dy * inv;
      spineNormY[b] = dx * inv;
    }

    const pos = this.ribGeo.attributes.position.array;
    const base = this.ribBasePos;
    const uvs = this.ribBaseUv;
    const count = this.ribGeo.attributes.position.count;
    const drawMask = smoothstepJS(0.0, 0.42, p);

    for (let i = 0; i < count; i++) {
      const u = uvs[i * 2];
      const vOff = base[i * 3 + 1];
      const fBone = u * boneCount;
      const b0 = Math.min(boneCount - 1, Math.floor(fBone));
      const frac = fBone - b0;
      const sy = spineY[b0] * (1 - frac) + spineY[b0 + 1] * frac;
      const nx = spineNormX[b0] * (1 - frac) + spineNormX[b0 + 1] * frac;
      const ny = spineNormY[b0] * (1 - frac) + spineNormY[b0 + 1] * frac;
      // Calligraphic nib-tip taper
      const taper = Math.sin(u * Math.PI) * 0.92 + 0.08;
      const xWorld = base[i * 3] * widthScale * (0.35 + drawMask * 0.65) + baseX + nx * vOff * taper;
      const yWorld = sy + baseY + ny * vOff * taper;
      pos[i * 3] = xWorld;
      pos[i * 3 + 1] = yWorld;
      pos[i * 3 + 2] = 0.17;
    }
    this.ribGeo.attributes.position.needsUpdate = true;
  }

  _initKintsugiVein() {
    this.kinTime = uniform(0.0);
    this.kinAlpha = uniform(0.0);
    this.kinHeat = uniform(0.0);

    this.kinGeo = new THREE.PlaneGeometry(6.8, 0.36, 48, 2);
    this.kinBasePos = new Float32Array(this.kinGeo.attributes.position.array);
    this.kinBaseUv = new Float32Array(this.kinGeo.attributes.uv.array);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
    });
    mat.colorNode = Fn(() => {
      const p = uv();
      const rim = pow(clamp(sin(p.y.mul(3.14159)), 0.0001, 1.0), 0.65);
      const wave = sin(p.x.mul(16.0).sub(this.kinTime.mul(3.2))).mul(0.5).add(0.5);
      const magma = mix(vec3(0.86, 0.15, 0.15), vec3(0.98, 0.75, 0.14), rim);
      const whiteCore = vec3(1.0, 0.98, 0.92).mul(pow(clamp(rim, 0.0001, 1.0), 3.0)).mul(wave.mul(0.55).add(0.45)).mul(this.kinHeat.mul(0.55).add(0.65));
      return mix(vec3(0.07, 0.04, 0.05), magma.add(whiteCore), smoothstep(0.12, 0.38, rim));
    })();
    mat.opacityNode = Fn(() => {
      const p = uv();
      const head = smoothstep(0.0, 0.08, p.x);
      const tail = smoothstep(0.92, 1.0, p.x).oneMinus();
      const cross = smoothstep(0.0, 0.2, p.y).mul(smoothstep(0.8, 1.0, p.y).oneMinus());
      return head.mul(tail).mul(cross).mul(this.kinAlpha);
    })();
    this.kinMesh = new THREE.Mesh(this.kinGeo, mat);
    this.kinMesh.renderOrder = 17;
    this.kinMesh.visible = false;
    this.scene.add(this.kinMesh);
  }

  _initEmberAshWisp() {
    this.wispTint = uniform(new THREE.Color('#E2E8F0'));
    this.wispOpacity = uniform(0.0);
    this.wispEmberGlow = uniform(0.0);

    const makeFanTex = (upper) => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 96;
      const g = c.getContext('2d');
      g.clearRect(0, 0, 128, 96);
      g.strokeStyle = 'rgba(241, 245, 249, 0.85)';
      g.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const ang = (upper ? -1 : 1) * (0.28 + i * 0.14);
        const len = 72 + (i % 2) * 18;
        g.lineWidth = i % 2 === 0 ? 2.6 : 1.6;
        g.beginPath();
        g.moveTo(12, upper ? 86 : 10);
        g.quadraticCurveTo(12 + Math.cos(ang) * len * 0.5, (upper ? 86 : 10) + Math.sin(ang) * len * 0.65, 12 + Math.cos(ang) * len, (upper ? 86 : 10) + Math.sin(ang) * len * 0.5);
        g.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    };

    const makeStemTex = () => {
      const c = document.createElement('canvas');
      c.width = 160;
      c.height = 32;
      const g = c.getContext('2d');
      g.strokeStyle = '#94A3B8';
      g.lineWidth = 4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(10, 16);
      g.lineTo(148, 16);
      g.stroke();
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    };

    const makeTipTex = () => {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(32, 32, 1, 32, 32, 28);
      grad.addColorStop(0.0, 'rgba(255, 251, 235, 1.0)');
      grad.addColorStop(0.35, 'rgba(249, 115, 22, 0.85)');
      grad.addColorStop(0.7, 'rgba(220, 38, 38, 0.35)');
      grad.addColorStop(1.0, 'rgba(220, 38, 38, 0.0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    };

    this.wispRoot = new THREE.Group();
    this.wispRoot.renderOrder = 18;
    this.wispRoot.visible = false;

    const stem = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.2), createPropMaterial(makeStemTex(), this.wispTint, this.wispOpacity));
    this.wispRoot.add(stem);

    this.wispUpperBone = new THREE.Group();
    this.wispUpperBone.position.set(0.38, 0.02, 0.01);
    const upGeo = new THREE.PlaneGeometry(0.85, 0.62);
    upGeo.translate(0.36, 0.26, 0);
    this.wispUpperBone.add(new THREE.Mesh(upGeo, createPropMaterial(makeFanTex(true), this.wispTint, this.wispOpacity)));
    this.wispRoot.add(this.wispUpperBone);

    this.wispLowerBone = new THREE.Group();
    this.wispLowerBone.position.set(0.38, -0.02, 0.0);
    const loGeo = new THREE.PlaneGeometry(0.85, 0.62);
    loGeo.translate(0.36, -0.26, 0);
    this.wispLowerBone.add(new THREE.Mesh(loGeo, createPropMaterial(makeFanTex(false), this.wispTint, this.wispOpacity)));
    this.wispRoot.add(this.wispLowerBone);

    // Glowing ember tip node
    const tipMat = new THREE.MeshBasicNodeMaterial({
      map: makeTipTex(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    });
    tipMat.opacityNode = this.wispEmberGlow;
    this.wispTip = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), tipMat);
    this.wispTip.position.set(-0.42, 0, 0.02);
    this.wispRoot.add(this.wispTip);

    this.scene.add(this.wispRoot);
  }

  _updateKintsugiVein(t) {
    let active = false;
    let p = 0;
    let widthScale = 1.0;
    let heat = 0.0;
    // Both beats appear at EXACT same screen Y (-0.95): "在相同地方发亮"!
    if (t >= 42.5 && t <= 50.2) {
      active = true;
      p = (t - 42.5) / 7.7;
      widthScale = 1.0;
      heat = 0.5;
    } else if (t >= 183.5 && t <= 196.5) {
      active = true;
      p = (t - 183.5) / 13.0;
      widthScale = 1.18;
      heat = 1.0;
    }
    if (!active) {
      this.kinMesh.visible = false;
      this.kinAlpha.value = 0;
      return;
    }
    this.kinMesh.visible = true;
    this.kinTime.value = t;
    this.kinHeat.value = heat;
    const alpha = smoothstepJS(0.0, 0.14, p) * (1 - smoothstepJS(0.8, 1.0, p));
    this.kinAlpha.value = alpha * (heat > 0.7 ? 0.92 : 0.8);

    const boneCount = 7;
    const spineY = new Float32Array(boneCount + 1);
    const nxArr = new Float32Array(boneCount + 1);
    const nyArr = new Float32Array(boneCount + 1);
    // Jagged deterministic Kintsugi crack spine
    const kinks = [0, 0.24, -0.18, 0.28, -0.14, 0.22, -0.09, 0.05];
    for (let b = 0; b <= boneCount; b++) {
      spineY[b] = kinks[b] + Math.sin(t * 1.4 + b * 1.1) * 0.03;
    }
    for (let b = 0; b <= boneCount; b++) {
      const dy = spineY[Math.min(boneCount, b + 1)] - spineY[Math.max(0, b - 1)];
      const inv = 1 / (Math.hypot(1.0, dy) || 1);
      nxArr[b] = -dy * inv;
      nyArr[b] = 1.0 * inv;
    }
    const drawMask = smoothstepJS(0.0, 0.36, p);
    const pos = this.kinGeo.attributes.position.array;
    const base = this.kinBasePos;
    const uvs = this.kinBaseUv;
    const count = this.kinGeo.attributes.position.count;
    for (let i = 0; i < count; i++) {
      const u = uvs[i * 2];
      const vOff = base[i * 3 + 1];
      const f = u * boneCount;
      const b0 = Math.min(boneCount - 1, Math.floor(f));
      const frac = f - b0;
      const sy = spineY[b0] * (1 - frac) + spineY[b0 + 1] * frac;
      const nx = nxArr[b0] * (1 - frac) + nxArr[b0 + 1] * frac;
      const ny = nyArr[b0] * (1 - frac) + nyArr[b0 + 1] * frac;
      const taper = Math.sin(u * Math.PI) * 0.9 + 0.1;
      pos[i * 3] = base[i * 3] * widthScale * (0.25 + drawMask * 0.75) + nx * vOff * taper;
      pos[i * 3 + 1] = sy - 0.95 + ny * vOff * taper;
      pos[i * 3 + 2] = 0.17;
    }
    this.kinGeo.attributes.position.needsUpdate = true;
  }

  _updateEmberAshWisp(t) {
    // Beat 2A: Verse 2 -> Pre-Chorus 2 (93.5 - 104.5s) drifting L->R, igniting past 99.2s!
    if (t >= 93.5 && t <= 104.5) {
      const p = (t - 93.5) / 11.0;
      const x = -6.8 + p * 13.2;
      const y = 0.35 + Math.sin(p * Math.PI * 2.2) * 0.75;
      const alpha = smoothstepJS(0.0, 0.1, p) * (1 - smoothstepJS(0.86, 1.0, p));
      const ignite = smoothstepJS(98.8, 102.5, t);
      this.wispRoot.visible = true;
      this.wispRoot.position.set(x, y, 0.18);
      this.wispRoot.rotation.set(0, 0, -0.18 + Math.sin(t * 1.4) * 0.12);
      this.wispRoot.scale.set(0.9, 0.9, 1);
      const flex = Math.sin(t * 2.2) * 0.14;
      this.wispUpperBone.rotation.z = flex;
      this.wispLowerBone.rotation.z = -flex * 0.9;
      this.wispTint.value.set(ignite > 0.4 ? '#FDE68A' : '#E2E8F0');
      this.wispOpacity.value = alpha * 0.88;
      this.wispEmberGlow.value = alpha * ignite * 0.95;
      return;
    }
    // Beat 2B: Bridge (149.2 - 159.4s) reversing R->L into cosmic star core!
    if (t >= 149.2 && t <= 159.4) {
      const p = (t - 149.2) / 10.2;
      const ease = p * p * (3 - 2 * p);
      const x = 6.5 * (1 - ease);
      const y = 0.85 * (1 - ease) + 0.55 * ease + Math.sin(p * Math.PI * 1.8) * 0.42;
      const alpha = smoothstepJS(0.0, 0.12, p) * (1 - smoothstepJS(0.86, 1.0, p));
      const flare = smoothstepJS(154.0, 158.6, t);
      this.wispRoot.visible = true;
      this.wispRoot.position.set(x, y, 0.18);
      this.wispRoot.rotation.set(0, 0, 0.16 + Math.cos(t * 1.5) * 0.1);
      this.wispRoot.scale.set(-0.92 * (1 - flare * 0.25), 0.92 * (1 - flare * 0.25), 1);
      const flex = Math.sin(t * 2.0) * 0.12;
      this.wispUpperBone.rotation.z = flex;
      this.wispLowerBone.rotation.z = -flex * 0.85;
      this.wispTint.value.set('#FEF3C7');
      this.wispOpacity.value = alpha * 0.9;
      this.wispEmberGlow.value = alpha * (0.42 + flare * 0.58);
      return;
    }
    this.wispRoot.visible = false;
    this.wispOpacity.value = 0;
    this.wispEmberGlow.value = 0;
  }

  update(t) {
    if (!this.enabled) return;
    if (this.trackId === '02-old-scar') {
      this._updateKintsugiVein(t);
      this._updateEmberAshWisp(t);
      return;
    }
    this._updateOrigamiPlane(t);
    this._updateWetInkRibbon(t);
  }
}
