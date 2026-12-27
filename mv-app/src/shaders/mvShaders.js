import * as THREE from 'three/webgpu';
import {
  Fn,
  abs,
  clamp,
  cos,
  dot,
  floor,
  fract,
  length,
  max,
  min,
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

/**
 * Shared dynamic uniforms for the 2.5D Slide Stage + Kinetic Lyrics WebGPU pipeline.
 * All art-house dream-pop uniforms default to 0.0 so `03.硬通货` remains 100% untouched.
 */
export function createMvUniforms() {
  return {
    uTime: uniform(0.0),
    uKick: uniform(0.0),
    uBass: uniform(0.0),
    uEnergy: uniform(0.5),
    uScale: uniform(1.03),
    uPanX: uniform(0.0),
    uPanY: uniform(0.0),
    uPrevScale: uniform(1.03),
    uPrevPanX: uniform(0.0),
    uPrevPanY: uniform(0.0),
    uRoll: uniform(0.0),
    uMix: uniform(1.0),
    uTransType: uniform(0.0),
    uGlitch: uniform(0.0),
    uBuildZoom: uniform(0.0),
    uFlash: uniform(0.0),
    uInvert: uniform(0.0),
    uLightLeak: uniform(0.0),
    uSpotlight: uniform(0.0),
    uScanlines: uniform(0.0),
    uLetterbox: uniform(0.0),
    uLyricGlitch: uniform(0.0),
    uLyricWave: uniform(0.0),
    // FX 1: Horizon-Masked Planar Water Refraction
    uWaterRipple: uniform(0.0),
    uWaterHorizon: uniform(0.35),
    uWaterPierMask: uniform(0.0),
    // FX 2: Selective Tilt-Shift Peripheral Vertigo Defocus
    uDreamBlur: uniform(0.0),
    // FX 3: Wong Kar-wai 3-Layer Recursive Ghost Trails
    uMultiEcho: uniform(0.0),
    // FX 4: Mirror-Axis Palindrome Double-Exposure Folding
    uMirrorFold: uniform(0.0),
    // FX 5: Screen-Space Occlusion Volumetric God Rays (directional aspect-exact cone!)
    uGodRay: uniform(0.0),
    uRayOriginX: uniform(0.5),
    uRayOriginY: uniform(0.8),
    uRayDirX: uniform(0.0),
    uRayDirY: uniform(-1.0),
    uRayCone: uniform(0.6),
    uRaySpread: uniform(1.15),
    // FX 5b: Image-Derived Bright-Area Luminance Cutoff Glow (100% locked to artwork!)
    uLightCutoff: uniform(0.0),
    uCutoffThresh: uniform(0.35),
    // FX 6: Nocturnal Chiaroscuro Desaturation + Ether Dissolution
    uNocturneMood: uniform(0.0),
    uEtherFade: uniform(0.0),
    uEtherTint: uniform(new THREE.Color(0.022, 0.04, 0.095)),
    // FX 7-11: Sunny Funk / 35mm Analog Summer (`08.答案`, all default 0.0)
    uFilmHalation: uniform(0.0),
    // FX 14 — Warm-Ring Luminance Modulation (`02.旧伤` A3/A7 rhythmic flare; 1.0 = neutral)
    uRingGlow: uniform(1.0),
    uSunBleach: uniform(0.0),
    uRisoGrain: uniform(0.0),
    uSummerShimmer: uniform(0.0),
    uShimmerBandY: uniform(0.44),
    uApertureFrame: uniform(0.0),
    // FX 12: Surgical local region shaders (`08.答案`, all default 0.0)
    uLocalFxType: uniform(0.0),
    uLocalFxAmt: uniform(0.0),
    uFreezeTime: uniform(9999.0),
    // FX 13: Crisp film-grain toggle, localized sea ripple, and A3/A7 parallel God Rays
    uFilmGrain: uniform(1.0),
    uSeaRippleAmt: uniform(0.0),
    uSeaRippleMode: uniform(0.0),
    uParallelRay: uniform(0.0),
    // FX 15: Real GPU Schwarzschild Ray-Marched Gargantua Black Hole (`05.过拟合` Acts 16-17)
    uBlackHoleAmt: uniform(0.0),
    uBhCamDist: uniform(13.5),
    uBhPitch: uniform(0.16),
    uBhYaw: uniform(0.0),
    uBhRoll: uniform(-0.12),
    uBhCooling: uniform(0.0),
    uBhSpin: uniform(1.0),
    uBhFade: uniform(1.0),
    uBhCenterY: uniform(0.0),
    // FX 16: Song-Dynasty Xuan-Paper & Wet-Edge Ink-Bleed (`06.卜算子·无端`, default 0.0)
    uXuanPaperAmt: uniform(0.0),
    // FX 17: Gothic Ink-Comic Black / White / Crimson (`01.异端` & `09.绯红礼拜`, default 0.0)
    uGothicComicAmt: uniform(0.0),
    uGothicHalftone: uniform(0.0),
    uCrimsonPulse: uniform(0.0),
    uComicImpact: uniform(0.0),
    // Legacy unused haze kept at 0 for compatibility
    uPrismHaze: uniform(0.0),
    uEmissiveBoost: uniform(1.14),
    uChromatic: uniform(0.02),
    uPrimary: uniform(new THREE.Color('#00f0ff')),
    uSecondary: uniform(new THREE.Color('#4f7cff')),
    uAccent: uniform(new THREE.Color('#ffd166')),
  };
}

/**
 * Fullscreen 16:9 2.5D Slide Stage shader (multi-track WebGPU/TSL):
 * Supports both Pop-Art Anime (`03.硬通货`) and Art-House Dream-Pop (`07.ERISED`)
 * with distinct, act-gated shader modules.
 */
export function createSlideStageMaterial(u, texA, texB, options = {}) {
  const supportOverlayAlpha = Boolean(options.supportOverlayAlpha);
  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: supportOverlayAlpha,
    depthWrite: false,
    depthTest: false,
  });

  mat.colorNode = Fn(() => {
    const baseUv = uv();
    const rawCenter = baseUv.sub(0.5);

    const cr = cos(u.uRoll);
    const sr = sin(u.uRoll);
    const rotUv = vec2(
      rawCenter.x.mul(cr).sub(rawCenter.y.mul(sr)),
      rawCenter.x.mul(sr).add(rawCenter.y.mul(cr))
    );

    const zoomPunch = u.uKick.mul(0.007).add(u.uBuildZoom.mul(0.055));
    const overscan = abs(u.uRoll).mul(1.8).add(1.0);
    const scaleB = u.uScale.add(zoomPunch).mul(overscan);
    const scaleA = u.uPrevScale.add(zoomPunch).mul(overscan);

    const isRipple = smoothstep(1.5, 2.0, u.uTransType).mul(smoothstep(2.5, 2.0, u.uTransType));
    const transEnv = u.uMix.mul(u.uMix.oneMinus()).mul(4.0);
    const dist = length(rawCenter);
    const rippleOffset = sin(dist.mul(24.0).sub(u.uMix.mul(16.0))).mul(0.018).mul(transEnv).mul(isRipple);

    const isGlitchTrans = smoothstep(0.5, 1.0, u.uTransType).mul(smoothstep(1.5, 1.0, u.uTransType));
    const transGlitch = isGlitchTrans.mul(transEnv).mul(0.55);
    const totalGlitch = clamp(u.uGlitch.add(transGlitch), 0.0, 1.0);
    const glitchGate = smoothstep(0.02, 0.16, totalGlitch);

    const sliceIdx = floor(baseUv.y.mul(20.0));
    const sliceRand = fract(sin(sliceIdx.mul(73.1).add(floor(u.uTime.mul(22.0)).mul(19.7))).mul(43758.5453));
    const sliceMask = smoothstep(0.68, 0.94, sliceRand);
    const xTear = sliceRand.sub(0.5).mul(0.075).mul(sliceMask).mul(totalGlitch).mul(glitchGate);

    const isZoomTrans = smoothstep(0.5, 0.0, u.uTransType);
    const zoomBurst = isZoomTrans.mul(transEnv).mul(0.08);

    // FX 1 — Horizon-Masked Perspective Water Refraction (0.0 above painted shoreline!)
    const waterGate = smoothstep(0.01, 0.08, u.uWaterRipple);
    const shoreMask = smoothstep(0.0, 1.0, u.uWaterHorizon.add(0.02).sub(baseUv.y).div(0.07));
    const pierHalfW = baseUv.y.mul(-0.52).add(0.31);
    const outsidePier = smoothstep(0.0, 1.0, abs(rawCenter.x).sub(pierHalfW).div(0.06));
    const pierSafe = mix(1.0, outsidePier, u.uWaterPierMask);
    const waterMask = shoreMask.mul(pierSafe).mul(waterGate);

    const waterDepth = clamp(u.uWaterHorizon.sub(baseUv.y).div(u.uWaterHorizon.add(0.001)), 0.0, 1.0);
    const freqY = mix(56.0, 20.0, waterDepth);
    const ampScale = waterDepth.mul(0.75).add(0.25).mul(u.uWaterRipple).mul(waterMask);

    const waveX = sin(baseUv.y.mul(freqY).add(u.uTime.mul(1.25)))
      .mul(0.0052)
      .add(sin(baseUv.y.mul(freqY.mul(1.9)).sub(u.uTime.mul(0.85))).mul(0.0022))
      .mul(ampScale);
    const waveY = cos(baseUv.x.mul(18.0).sub(u.uTime.mul(0.95)))
      .mul(0.0028)
      .mul(ampScale);
    const refractOffset = vec2(waveX, waveY);

    // FX 7 — Band-Masked Horizon Heat Mirage (`08.答案`: distant tarmac/ocean only!)
    const shimGate = smoothstep(0.01, 0.08, u.uSummerShimmer);
    const shimBand = smoothstep(0.0, 0.14, abs(baseUv.y.sub(u.uShimmerBandY))).oneMinus();
    const shimX = sin(baseUv.y.mul(115.0).sub(u.uTime.mul(3.2)).add(baseUv.x.mul(12.0))).mul(0.0015);
    const shimY = cos(baseUv.x.mul(64.0).add(u.uTime.mul(2.5))).mul(0.0008);
    const shimOffset = vec2(shimX, shimY).mul(shimBand).mul(u.uSummerShimmer).mul(shimGate);

    // Localized Sea-Only Water Ripple (`08.答案`: 1=A3/A7 huge sea, 2=A4 coast, 3=A10 Pacific)
    const seaModeIs = (n) =>
      smoothstep(n - 0.5, n - 0.05, u.uSeaRippleMode).mul(
        smoothstep(n + 0.05, n + 0.5, u.uSeaRippleMode).oneMinus()
      );
    const seaRipGate = smoothstep(0.01, 0.08, u.uSeaRippleAmt).mul(u.uMix);
    const mSea1Pre = smoothstep(0.578, 0.598, baseUv.y).oneMinus()
      .mul(smoothstep(0.0, 0.036, baseUv.y.sub(baseUv.x.sub(0.05).mul(0.58).add(0.02))))
      .mul(smoothstep(0.452, 0.486, baseUv.x).oneMinus());
    const d1Sea = clamp(baseUv.y.mul(-1.0).add(0.595).div(0.595), 0.0, 1.0);
    const mSea2Pre = smoothstep(0.448, 0.466, baseUv.y).oneMinus()
      .mul(smoothstep(0.0, 0.025, baseUv.y.sub(baseUv.x.mul(0.11).add(0.298))))
      .mul(smoothstep(0.68, 0.73, baseUv.x).oneMinus());
    const mSea3Pre = smoothstep(0.345, 0.365, baseUv.y).oneMinus()
      .mul(smoothstep(0.0, 0.04, baseUv.x.sub(baseUv.y.mul(-0.24).add(0.45))));
    const seaRipMask = clamp(
      mSea1Pre.mul(seaModeIs(1.0))
        .add(mSea2Pre.mul(seaModeIs(2.0)).mul(0.45))
        .add(mSea3Pre.mul(seaModeIs(3.0)).mul(0.62)),
      0.0,
      1.0
    ).mul(u.uSeaRippleAmt).mul(seaRipGate);
    const seaFreqY = mix(82.0, 32.0, d1Sea.mul(seaModeIs(1.0)).add(seaModeIs(1.0).oneMinus().mul(0.45)));
    const sWaveX = sin(baseUv.y.mul(seaFreqY).add(u.uTime.mul(2.1)).add(baseUv.x.mul(10.0))).mul(0.0036)
      .add(sin(baseUv.y.mul(seaFreqY.mul(1.75)).sub(u.uTime.mul(1.45))).mul(0.0015));
    const sWaveY = cos(baseUv.x.mul(28.0).sub(u.uTime.mul(1.65))).mul(0.0015);
    const seaRipOffset = vec2(sWaveX, sWaveY).mul(seaRipMask);

    const uvA = rotUv
      .div(scaleA.add(zoomBurst))
      .add(vec2(u.uPrevPanX.add(xTear), u.uPrevPanY.add(rippleOffset)))
      .add(refractOffset)
      .add(shimOffset)
      .add(seaRipOffset)
      .add(0.5);
    const uvB = rotUv
      .div(scaleB.add(zoomBurst))
      .add(vec2(u.uPanX.add(xTear), u.uPanY.add(rippleOffset)))
      .add(refractOffset)
      .add(shimOffset)
      .add(seaRipOffset)
      .add(0.5);

    // FX 16a — Subtle organic Xuan-paper mulberry fiber micro-deflection (0.0 on all other tracks)
    const xpGate = smoothstep(0.01, 0.08, u.uXuanPaperAmt);
    const fiberA = sin(baseUv.x.mul(390.0).add(sin(baseUv.y.mul(145.0)).mul(2.4)));
    const fiberB = cos(baseUv.y.mul(290.0).sub(sin(baseUv.x.mul(175.0)).mul(2.1)));
    const xpWarp = vec2(fiberA, fiberB).mul(0.00012).mul(xpGate);
    const uvBs = clamp(uvB.add(xpWarp), 0.0, 1.0);

    const colA = texture(texA, clamp(uvA, 0.0, 1.0)).rgb;

    const rgbOff = totalGlitch.mul(glitchGate).mul(0.01);
    const cB_r = texture(texB, clamp(uvBs.add(vec2(rgbOff, 0.0)), 0.0, 1.0)).r;
    const cB_g = texture(texB, uvBs).g;
    const cB_b = texture(texB, clamp(uvBs.sub(vec2(rgbOff, 0.0)), 0.0, 1.0)).b;
    let colB = vec3(cB_r, cB_g, cB_b);

    // FX 2 — Selective Tilt-Shift Peripheral Vertigo Defocus (center stays razor-sharp when <= 0.45)
    const blurGate = smoothstep(0.01, 0.08, u.uDreamBlur);
    const blurBreath = sin(u.uTime.mul(0.52)).mul(0.22).add(0.78);
    const centerBleed = smoothstep(0.45, 0.95, u.uDreamBlur);
    const peripheralMask = smoothstep(0.16, 0.68, dist);
    const focusMask = mix(peripheralMask, 1.0, centerBleed);
    const blurRad = u.uDreamBlur.mul(0.0125).mul(blurBreath).mul(focusMask).mul(blurGate);

    const b1 = texture(texB, clamp(uvB.add(vec2(blurRad, blurRad.mul(0.62))), 0.0, 1.0)).rgb;
    const b2 = texture(texB, clamp(uvB.add(vec2(blurRad.mul(-1.0), blurRad.mul(0.62))), 0.0, 1.0)).rgb;
    const b3 = texture(texB, clamp(uvB.add(vec2(blurRad, blurRad.mul(-0.62))), 0.0, 1.0)).rgb;
    const b4 = texture(texB, clamp(uvB.add(vec2(blurRad.mul(-1.0), blurRad.mul(-0.62))), 0.0, 1.0)).rgb;
    const blurredB = colB.mul(0.34).add(b1.add(b2).add(b3).add(b4).mul(0.165));
    colB = mix(colB, blurredB, clamp(u.uDreamBlur.mul(0.88), 0.0, 0.95).mul(focusMask).mul(blurGate));

    let blended = mix(colA, colB, u.uMix);

    // FX 3 — Wong Kar-wai 3-Layer Recursive Step-Printing Ghost Trails
    const echoGate = smoothstep(0.01, 0.08, u.uMultiEcho);
    const e1Off = vec2(
      sin(u.uTime.mul(0.41)).mul(0.015),
      cos(u.uTime.mul(0.33)).mul(0.008)
    ).mul(u.uMultiEcho);
    const e2Ang = sin(u.uTime.mul(0.27)).mul(0.011).mul(u.uMultiEcho);
    const ec = cos(e2Ang);
    const es = sin(e2Ang);
    const uvC = uvB.sub(0.5);
    const e2Uv = vec2(uvC.x.mul(ec).sub(uvC.y.mul(es)), uvC.x.mul(es).add(uvC.y.mul(ec)))
      .div(u.uMultiEcho.mul(0.025).add(1.0)).add(0.5).sub(e1Off.mul(0.8));
    const e3Uv = uvC.div(u.uMultiEcho.mul(0.046).add(1.0)).add(0.5).add(
      vec2(cos(u.uTime.mul(0.23)).mul(0.02), sin(u.uTime.mul(0.37)).mul(0.01)).mul(u.uMultiEcho)
    );

    const echo1 = texture(texB, clamp(uvB.add(e1Off), 0.0, 1.0)).rgb.mul(mix(vec3(1.0), u.uPrimary, 0.32));
    const echo2 = texture(texB, clamp(e2Uv, 0.0, 1.0)).rgb.mul(mix(vec3(1.0), u.uSecondary, 0.36));
    const echo3 = texture(texB, clamp(e3Uv, 0.0, 1.0)).rgb.mul(mix(vec3(1.0), u.uAccent, 0.4));
    const echoStack = echo1.mul(0.46).add(echo2.mul(0.32)).add(echo3.mul(0.22));
    blended = mix(blended, blended.mul(0.58).add(echoStack.mul(0.55)), u.uMultiEcho.mul(0.6).mul(echoGate));

    // FX 4 — Mirror-Axis Palindrome Double-Exposure Folding
    const foldGate = smoothstep(0.01, 0.08, u.uMirrorFold);
    const foldDrift = sin(u.uTime.mul(0.29)).mul(0.006).mul(u.uMirrorFold);
    const mirrorUv = vec2(clamp(uvB.x.oneMinus().add(foldDrift), 0.0, 1.0), uvB.y);
    const mirrorCol = texture(texB, mirrorUv).rgb.mul(mix(vec3(1.0), u.uSecondary, 0.24));
    const axisDist = abs(rawCenter.x);
    const foldProfile = smoothstep(0.0, 1.0, axisDist.div(0.44)).mul(0.52).add(0.48);
    blended = mix(blended, blended.mul(0.64).add(mirrorCol.mul(0.52)), u.uMirrorFold.mul(0.54).mul(foldProfile).mul(foldGate));

    const seamGlow = pow(clamp(smoothstep(0.0, 1.0, axisDist.div(0.016)).oneMinus(), 0.0001, 1.0), 2.2);
    blended = blended.add(mix(u.uPrimary, u.uSecondary, 0.5).mul(seamGlow).mul(u.uMirrorFold).mul(0.13).mul(foldGate));

    // FX 5 — Directional Aspect-Exact Occlusion Volumetric God Rays (NO 360° pinwheel!)
    const rayGate = smoothstep(0.01, 0.08, u.uGodRay);
    const rayOrigin = vec2(u.uRayOriginX, u.uRayOriginY);
    const toLight = rayOrigin.sub(baseUv);
    const fromLightAspect = vec2(baseUv.x.sub(rayOrigin.x).mul(1.7778), baseUv.y.sub(rayOrigin.y));
    const rayDist = length(fromLightAspect);
    const pixelDir = fromLightAspect.div(rayDist.add(0.001));
    const beamDir = vec2(u.uRayDirX, u.uRayDirY);

    // Strictly zero rays outside the directional cone (no backward/upward leaks!)
    const align = dot(pixelDir, beamDir);
    const coneMask = pow(
      clamp(smoothstep(0.0, 1.0, align.sub(u.uRayCone).div(u.uRayCone.oneMinus().add(0.01))), 0.0001, 1.0),
      1.55
    );
    // Exact signed angular offset across beam axis (zero branch-cut seam)
    const perp = pixelDir.x.mul(beamDir.y).sub(pixelDir.y.mul(beamDir.x));

    const rayStep = toLight.mul(0.72);
    let rayOcc = vec3(0.0);
    for (let k = 1; k <= 6; k++) {
      const fracK = k / 6.0;
      const w = (1.0 - k / 7.0) * 0.27;
      const tapCol = texture(texB, clamp(uvB.add(rayStep.mul(fracK)), 0.0, 1.0)).rgb;
      const tapLuma = dot(tapCol, vec3(0.299, 0.587, 0.114));
      const emitMask = smoothstep(0.36, 0.85, tapLuma);
      rayOcc = rayOcc.add(tapCol.mul(emitMask).mul(w));
    }

    const shaftA = sin(perp.mul(18.0).add(u.uTime.mul(0.16))).mul(0.5).add(0.5);
    const shaftB = sin(perp.mul(31.0).sub(u.uTime.mul(0.11))).mul(0.5).add(0.5);
    const shaftCurtain = pow(clamp(shaftA.mul(0.65).add(shaftB.mul(0.35)), 0.0001, 1.0), 1.4);
    const radialReach = pow(clamp(smoothstep(0.0, 1.0, rayDist.div(u.uRaySpread.add(0.01))).oneMinus(), 0.0001, 1.0), 1.35);

    const rayTint = mix(u.uPrimary, u.uSecondary, 0.34);
    const analyticShaft = rayTint.mul(shaftCurtain.mul(0.45).add(0.2)).mul(0.26);
    const totalGodRay = rayOcc.mul(shaftCurtain.mul(0.55).add(0.55)).add(analyticShaft)
      .mul(radialReach).mul(coneMask).mul(u.uGodRay).mul(rayGate);
    blended = blended.add(totalGodRay.mul(0.52));

    // FX 5b — Image-Derived Bright-Area Luminance Cutoff Glow (A1, A2, A4: 100% locked to artwork!)
    const cutoffGate = smoothstep(0.01, 0.08, u.uLightCutoff).mul(u.uMix);
    const extractBright = (sampleUv) => {
      const c = texture(texB, clamp(sampleUv, 0.0, 1.0)).rgb;
      const lm = dot(c, vec3(0.299, 0.587, 0.114));
      const mask = pow(
        clamp(smoothstep(0.0, 1.0, lm.sub(u.uCutoffThresh).div(u.uCutoffThresh.oneMinus().add(0.01))), 0.0001, 1.0),
        1.35
      );
      return c.mul(mask);
    };
    const cutCenter = extractBright(uvB).mul(0.22);
    const cutCard = extractBright(uvB.add(vec2(0.0024, 0.0)))
      .add(extractBright(uvB.add(vec2(-0.0024, 0.0))))
      .add(extractBright(uvB.add(vec2(0.0, 0.0043))))
      .add(extractBright(uvB.add(vec2(0.0, -0.0043))))
      .mul(0.115);
    const cutDiag = extractBright(uvB.add(vec2(0.0052, 0.0092)))
      .add(extractBright(uvB.add(vec2(-0.0052, 0.0092))))
      .add(extractBright(uvB.add(vec2(0.0052, -0.0092))))
      .add(extractBright(uvB.add(vec2(-0.0052, -0.0092))))
      .mul(0.08);
    const cutGlow = cutCenter.add(cutCard).add(cutDiag);
    const breath = sin(u.uTime.mul(0.85)).mul(0.16).add(0.84);
    const shimmer = sin(uvB.x.mul(7.0).sub(uvB.y.mul(5.0)).add(u.uTime.mul(0.45))).mul(0.1).add(0.9);
    blended = blended.add(cutGlow.mul(breath).mul(shimmer).mul(u.uLightCutoff).mul(cutoffGate));

    // FX 6 — Nocturnal Chiaroscuro Desaturation (preserving warm candle highlights)
    const noctGate = smoothstep(0.01, 0.08, u.uNocturneMood);
    const luma = dot(blended, vec3(0.299, 0.587, 0.114));
    const warmKeep = smoothstep(0.0, 1.0, blended.r.sub(blended.b).mul(2.2)).mul(smoothstep(0.35, 0.75, blended.r));
    const desat = u.uNocturneMood.mul(0.52).mul(warmKeep.mul(0.78).oneMinus()).mul(noctGate);
    const slateMono = vec3(luma.mul(0.86), luma.mul(0.91), luma.mul(1.06));
    blended = mix(blended, slateMono, desat);
    const noctVig = smoothstep(0.22, 0.92, dist).mul(u.uNocturneMood).mul(0.26).mul(noctGate);
    blended = blended.mul(noctVig.oneMinus());

    // FX 8 — 35mm Kodak Portra Warm Emulsion Halation (`08.答案`: edge-hugging bright halo)
    const halGate = smoothstep(0.01, 0.08, u.uFilmHalation).mul(u.uMix);
    const halBright = (sampleUv) => {
      const c = texture(texB, clamp(sampleUv, 0.0, 1.0)).rgb;
      const lm = dot(c, vec3(0.299, 0.587, 0.114));
      return smoothstep(0.62, 0.92, lm);
    };
    const coreBright = smoothstep(0.62, 0.92, dot(colB, vec3(0.299, 0.587, 0.114)));
    const avgNeighborBright = halBright(uvB.add(vec2(0.0045, 0.0)))
      .add(halBright(uvB.add(vec2(-0.0045, 0.0))))
      .add(halBright(uvB.add(vec2(0.0, 0.008))))
      .add(halBright(uvB.add(vec2(0.0, -0.008))))
      .add(halBright(uvB.add(vec2(0.0075, 0.013))))
      .add(halBright(uvB.add(vec2(-0.0075, 0.013))))
      .add(halBright(uvB.add(vec2(0.0075, -0.013))))
      .add(halBright(uvB.add(vec2(-0.0075, -0.013))))
      .mul(0.125);
    const haloMask = clamp(avgNeighborBright.sub(coreBright.mul(0.42)), 0.0, 1.0);
    const haloCol = mix(vec3(1.0, 0.42, 0.15), u.uAccent, 0.28).mul(haloMask);
    blended = blended.add(haloCol.mul(vec3(1.0).sub(blended.mul(0.45))).mul(u.uFilmHalation).mul(0.42).mul(halGate));

    // FX 14 — Warm-Ring Luminance Modulation (`02.旧伤` A3/A7 rhythmic flare; 1.0 = neutral)
    const ringWarmMask = smoothstep(0.06, 0.24, blended.r.sub(blended.b))
      .mul(smoothstep(0.08, 0.34, blended.r));
    const ringMod = mix(1.0, u.uRingGlow, ringWarmMask);
    blended = blended.mul(ringMod);
    const ringHot = max(u.uRingGlow.sub(1.0), 0.0);
    const ringCoreMask = smoothstep(0.42, 0.86, blended.r).mul(ringWarmMask);
    blended = blended.add(vec3(1.0, 0.68, 0.24).mul(ringCoreMask).mul(ringHot).mul(0.55));

    // FX 9 — Sun-Bleached Late-Summer Ink Fade (`08.答案` Verse 2)
    const bleachGate = smoothstep(0.01, 0.08, u.uSunBleach);
    const lifted = blended.mul(mix(1.0, 0.81, u.uSunBleach)).add(vec3(0.115, 0.098, 0.068).mul(u.uSunBleach));
    const bLuma = dot(lifted, vec3(0.299, 0.587, 0.114));
    const bWash = mix(
      vec3(bLuma.mul(0.95), bLuma.mul(0.99), bLuma.mul(0.96)),
      vec3(bLuma.mul(1.03), bLuma.mul(0.96), bLuma.mul(0.83)),
      smoothstep(0.25, 0.8, bLuma)
    );
    const bleached = mix(lifted, bWash, u.uSunBleach.mul(0.38));
    const sunRim = smoothstep(0.32, 0.88, dist).mul(baseUv.y.mul(0.55).add(0.45));
    blended = mix(blended, bleached.add(vec3(0.075, 0.058, 0.032).mul(sunRim).mul(u.uSunBleach)), bleachGate);

    // FX 10 — Cold-Press Cotton Paper Tooth & Static Riso Micro-Registration (`08.答案`)
    const risoGate = smoothstep(0.01, 0.08, u.uRisoGrain);
    const paperCell = floor(uvB.mul(vec2(960.0, 540.0)));
    const fiberHash = fract(sin(dot(paperCell, vec2(12.9898, 78.233))).mul(43758.5453));
    const weave = sin(uvB.x.mul(1360.0)).mul(cos(uvB.y.mul(760.0))).mul(0.5).add(0.5);
    const tooth = fiberHash.mul(0.65).add(weave.mul(0.35)).sub(0.5);
    const midLightMask = smoothstep(0.1, 0.48, dot(blended, vec3(0.299, 0.587, 0.114)));
    const risoTap = texture(texB, clamp(uvB.add(vec2(0.0008, -0.0006).mul(u.uRisoGrain)), 0.0, 1.0)).rgb;
    blended = mix(blended, vec3(risoTap.r, blended.g, blended.b), u.uRisoGrain.mul(0.1).mul(risoGate));
    blended = blended.add(tooth.mul(0.038).mul(midLightMask).mul(u.uRisoGrain).mul(risoGate));

    // FX 12 — Surgical Local Region Shaders (`08.答案`: locked to exact painted UV props!)
    const fxTime = min(u.uTime, u.uFreezeTime);
    const fxActive = smoothstep(0.01, 0.08, u.uLocalFxAmt).mul(u.uMix);
    const fxIs = (n) =>
      smoothstep(n - 0.5, n - 0.05, u.uLocalFxType).mul(
        smoothstep(n + 0.05, n + 0.5, u.uLocalFxType).oneMinus()
      );
    const seaSparkle = (p, tNode, sunX, freqScale) => {
      // Flat perspective-stretched horizontal sunlight flakes ("波光粼粼", not round dots!)
      const depth = clamp(p.y.mul(-1.0).add(0.62).div(0.62), 0.15, 1.0);
      const pxScale = mix(68.0, 34.0, depth).mul(freqScale);
      const pyScale = mix(380.0, 175.0, depth).mul(freqScale);
      const glintFine = pow(
        clamp(
          sin(p.x.mul(pxScale).add(tNode.mul(2.4)).add(sin(p.y.mul(120.0)).mul(1.8)))
            .mul(sin(p.y.mul(pyScale).sub(tNode.mul(2.0)).add(sin(p.x.mul(36.0)).mul(1.2))))
            .mul(0.5).add(0.5),
          0.0001,
          1.0
        ),
        14.0
      );
      const glintMid = pow(
        clamp(
          sin(p.x.mul(pxScale.mul(0.62)).sub(tNode.mul(1.8)).add(p.y.mul(32.0)))
            .mul(cos(p.y.mul(pyScale.mul(0.7)).add(tNode.mul(1.5))))
            .mul(0.5).add(0.5),
          0.0001,
          1.0
        ),
        12.0
      );
      const sunPath = pow(
        clamp(smoothstep(0.0, 0.34, abs(p.x.sub(sunX))).oneMinus(), 0.0001, 1.0),
        1.65
      );
      const sheen = pow(
        clamp(sin(p.y.mul(mix(140.0, 68.0, depth)).sub(tNode.mul(2.3)).add(p.x.mul(12.0))).mul(0.5).add(0.5), 0.0001, 1.0),
        2.6
      ).mul(sunPath).mul(0.24);
      return glintFine.mul(1.15).add(glintMid.mul(0.65)).mul(sunPath.mul(0.9).add(0.25)).add(sheen);
    };
    let localFxCol = vec3(0.0);

    // Local FX 1: slide_01 Wet Ink Specular + Window Sea Sparkle
    const fx1InkDist = length(uvB.sub(vec2(0.535, 0.435)).div(vec2(0.095, 0.065)));
    const fx1InkMask = smoothstep(0.85, 1.05, fx1InkDist).oneMinus()
      .mul(smoothstep(0.05, 0.18, colB.b.sub(colB.r)));
    const fx1Wave = sin(uvB.x.mul(48.0).sub(fxTime.mul(2.4)).add(uvB.y.mul(18.0))).mul(0.5).add(0.5);
    const fx1InkGleam = pow(clamp(fx1Wave, 0.0001, 1.0), 8.0).mul(fx1InkMask);
    const fx1SeaBox = smoothstep(0.2, 0.23, uvB.x).mul(smoothstep(0.76, 0.8, uvB.x).oneMinus())
      .mul(smoothstep(0.56, 0.59, uvB.y)).mul(smoothstep(0.71, 0.74, uvB.y).oneMinus())
      .mul(smoothstep(-0.02, 0.08, colB.b.sub(colB.r)));
    localFxCol = localFxCol.add(
      vec3(1.0, 0.94, 0.76).mul(fx1InkGleam).mul(0.58)
        .add(vec3(0.96, 0.99, 1.0).mul(seaSparkle(uvB, fxTime, 0.52, 1.0)).mul(fx1SeaBox).mul(0.62))
        .mul(fxIs(1.0))
    );

    // Local FX 2: slide_05 45-RPM Vinyl Spin Sheen + Soda Effervescence + Rainbow Caustics
    const dVin = uvB.sub(vec2(0.245, 0.655)).div(vec2(0.145, 0.165));
    const rVin = length(dVin);
    const vinMask = smoothstep(0.36, 0.44, rVin).mul(smoothstep(0.94, 1.02, rVin).oneMinus());
    const nVin = dVin.div(rVin.add(0.001));
    const spinAng = fxTime.mul(4.712);
    const sDir = vec2(cos(spinAng), sin(spinAng));
    const grooveSheen = pow(clamp(abs(dot(nVin, sDir)), 0.0001, 1.0), 7.0)
      .mul(sin(rVin.mul(95.0)).mul(0.35).add(0.65))
      .mul(vinMask);
    const gAmber = smoothstep(0.8, 1.05, length(uvB.sub(vec2(0.688, 0.64)).div(vec2(0.058, 0.14)))).oneMinus();
    const gMelon = smoothstep(0.8, 1.05, length(uvB.sub(vec2(0.842, 0.5)).div(vec2(0.062, 0.15)))).oneMinus();
    const sodaFizz = pow(
      clamp(sin(uvB.y.mul(85.0).sub(fxTime.mul(6.5)).add(uvB.x.mul(120.0))).mul(cos(uvB.x.mul(150.0).add(fxTime.mul(3.0)))).mul(0.5).add(0.5), 0.0001, 1.0),
      10.0
    ).mul(clamp(gAmber.add(gMelon), 0.0, 1.0));
    const cAmber = smoothstep(0.7, 1.05, length(uvB.sub(vec2(0.585, 0.44)).div(vec2(0.085, 0.085)))).oneMinus();
    const cMelon = smoothstep(0.7, 1.05, length(uvB.sub(vec2(0.74, 0.3)).div(vec2(0.085, 0.085)))).oneMinus();
    const cRipple = sin(uvB.x.mul(60.0).add(fxTime.mul(2.4))).mul(cos(uvB.y.mul(52.0).sub(fxTime.mul(1.9)))).mul(0.5).add(0.5);
    localFxCol = localFxCol.add(
      vec3(1.0, 0.94, 0.86).mul(grooveSheen).mul(0.28)
        .add(vec3(1.0, 0.96, 0.84).mul(sodaFizz).mul(0.32))
        .add(vec3(1.0, 0.62, 0.25).mul(cAmber).mul(cRipple).mul(0.18))
        .add(vec3(0.35, 1.0, 0.68).mul(cMelon).mul(cRipple).mul(0.18))
        .mul(fxIs(2.0))
    );

    // Local FX 3: slide_06 Coastal Train Gliding Sunlight Bars & Sea Sparkle
    const fx3Win1 = smoothstep(0.07, 0.1, uvB.x).mul(smoothstep(0.49, 0.52, uvB.x).oneMinus())
      .mul(smoothstep(0.46, 0.49, uvB.y)).mul(smoothstep(0.61, 0.64, uvB.y).oneMinus());
    const fx3Win2 = smoothstep(0.57, 0.6, uvB.x).mul(smoothstep(0.74, 0.77, uvB.x).oneMinus())
      .mul(smoothstep(0.49, 0.52, uvB.y)).mul(smoothstep(0.61, 0.64, uvB.y).oneMinus());
    const fx3Win = clamp(fx3Win1.add(fx3Win2), 0.0, 1.0)
      .mul(smoothstep(0.02, 0.12, colB.b.sub(colB.r)));
    const seatMask = smoothstep(0.4, 0.48, uvB.y).oneMinus();
    const poleBars = pow(
      clamp(sin(uvB.x.mul(14.0).add(uvB.y.mul(6.0)).add(fxTime.mul(1.85))).mul(0.5).add(0.5), 0.0001, 1.0),
      3.5
    ).mul(seatMask);
    localFxCol = localFxCol.add(
      vec3(1.0, 0.96, 0.86).mul(seaSparkle(uvB, fxTime, 0.28, 0.95)).mul(fx3Win).mul(0.56)
        .add(vec3(1.0, 0.86, 0.6).mul(poleBars).mul(0.11))
        .mul(fxIs(3.0))
    );

    // Local FX 4: slide_07 Brass Trumpet Stabs + Sparkling Afternoon Sea
    const trMask = smoothstep(0.8, 1.05, length(uvB.sub(vec2(0.175, 0.21)).div(vec2(0.13, 0.105)))).oneMinus()
      .mul(smoothstep(0.1, 0.26, colB.r.sub(colB.b)));
    const hornPulse = pow(clamp(sin(fxTime.mul(2.88)).mul(sin(fxTime.mul(2.88))), 0.0001, 1.0), 3.0);
    const fx4SeaBox = smoothstep(0.19, 0.23, uvB.x).mul(smoothstep(0.96, 0.99, uvB.x).oneMinus())
      .mul(smoothstep(0.33, 0.36, uvB.y)).mul(smoothstep(0.49, 0.52, uvB.y).oneMinus())
      .mul(smoothstep(0.03, 0.14, colB.b.sub(colB.r)));
    localFxCol = localFxCol.add(
      vec3(1.0, 0.84, 0.42).mul(trMask).mul(hornPulse).mul(0.42)
        .add(vec3(0.96, 0.99, 1.0).mul(seaSparkle(uvB, fxTime, 0.78, 1.0)).mul(fx4SeaBox).mul(0.68))
        .mul(fxIs(4.0))
    );

    // Local FX 5: slide_08 Amber Paperweight & Caustic Pool Breathing
    const dAmb = length(uvB.sub(vec2(0.45, 0.65)).div(vec2(0.095, 0.11)));
    const mAmb = smoothstep(0.75, 1.05, dAmb).oneMinus();
    const dPool = length(uvB.sub(vec2(0.535, 0.49)).div(vec2(0.115, 0.12)));
    const mPool = smoothstep(0.75, 1.05, dPool).oneMinus();
    const warmKey = smoothstep(0.12, 0.38, colB.r.sub(colB.b));
    const ambBreath = sin(fxTime.mul(1.15)).mul(0.28).add(0.72);
    const poolVeins = sin(dPool.mul(28.0).sub(fxTime.mul(1.3))).mul(cos(uvB.x.mul(45.0).add(fxTime.mul(0.8)))).mul(0.5).add(0.5);
    localFxCol = localFxCol.add(
      vec3(1.0, 0.72, 0.25).mul(mAmb).mul(warmKey).mul(ambBreath).mul(0.22)
        .add(vec3(1.0, 0.8, 0.38).mul(mPool).mul(warmKey).mul(poolVeins).mul(0.2))
        .mul(fxIs(5.0))
    );

    // Local FX 6: slide_09 Festoon Bulb Flicker + Molten Pacific Water Sparkle
    const fBox = smoothstep(0.0, 0.04, uvB.x).mul(smoothstep(0.34, 0.38, uvB.x).oneMinus())
      .mul(smoothstep(0.4, 0.44, uvB.y)).mul(smoothstep(0.74, 0.78, uvB.y).oneMinus());
    const fLuma = dot(colB, vec3(0.299, 0.587, 0.114));
    const fBulbs = smoothstep(0.74, 0.94, fLuma).mul(fBox)
      .mul(sin(uvB.x.mul(42.0).add(fxTime.mul(3.1))).mul(0.25).add(0.75));
    const fx6SeaMask = smoothstep(0.34, 0.365, uvB.y).oneMinus()
      .mul(smoothstep(0.0, 0.04, uvB.x.sub(uvB.y.mul(-0.24).add(0.44))));
    localFxCol = localFxCol.add(
      vec3(1.0, 0.82, 0.48).mul(fBulbs).mul(0.42)
        .add(vec3(1.0, 0.84, 0.54).mul(seaSparkle(uvB, fxTime, 0.75, 0.9)).mul(fx6SeaMask).mul(0.72))
        .mul(fxIs(6.0))
    );

    // Local FX 7: slide_02 Verse 1 Upper-Right Bay Sea Sparkle
    const fx7SeaMask = smoothstep(0.59, 0.62, uvB.x).mul(smoothstep(0.86, 0.9, uvB.x).oneMinus())
      .mul(smoothstep(0.61, 0.635, uvB.y)).mul(smoothstep(0.71, 0.735, uvB.y).oneMinus())
      .mul(smoothstep(0.05, 0.16, colB.b.sub(colB.r)));
    localFxCol = localFxCol.add(
      vec3(0.96, 0.99, 1.0).mul(seaSparkle(uvB, fxTime, 0.74, 1.15)).mul(fx7SeaMask).mul(0.62)
        .mul(fxIs(7.0))
    );

    // Local FX 8: slide_03 A3 & A7 HUGE Open Turquoise Sea Sparkle
    const fx8LeftSea = smoothstep(0.578, 0.598, uvB.y).oneMinus()
      .mul(smoothstep(0.0, 0.036, uvB.y.sub(uvB.x.sub(0.05).mul(0.58).add(0.02))))
      .mul(smoothstep(0.452, 0.486, uvB.x).oneMinus());
    const fx8RightSea = smoothstep(0.47, 0.49, uvB.x).mul(smoothstep(0.83, 0.86, uvB.x).oneMinus())
      .mul(smoothstep(0.49, 0.51, uvB.y)).mul(smoothstep(0.585, 0.6, uvB.y).oneMinus())
      .mul(smoothstep(0.06, 0.18, colB.b.sub(colB.r)));
    const fx8SeaMask = clamp(fx8LeftSea.add(fx8RightSea), 0.0, 1.0);
    localFxCol = localFxCol.add(
      vec3(1.0, 0.97, 0.86).mul(seaSparkle(uvB, fxTime, 0.35, 0.95)).mul(fx8SeaMask).mul(0.78)
        .mul(fxIs(8.0))
    );

    // Local FX 9: slide_04 A4 Coastal Turquoise Ocean Sparkle
    const fx9SeaMask = smoothstep(0.448, 0.466, uvB.y).oneMinus()
      .mul(smoothstep(0.0, 0.025, uvB.y.sub(uvB.x.mul(0.11).add(0.298))))
      .mul(smoothstep(0.68, 0.73, uvB.x).oneMinus())
      .mul(smoothstep(0.04, 0.15, colB.b.sub(colB.r)));
    localFxCol = localFxCol.add(
      vec3(0.98, 0.99, 1.0).mul(seaSparkle(uvB, fxTime, 0.26, 1.0)).mul(fx9SeaMask).mul(0.72)
        .mul(fxIs(9.0))
    );

    blended = blended.add(localFxCol.mul(u.uLocalFxAmt).mul(fxActive));

    // FX 13 — Parallel Unidirectional Tyndall God Rays (A3 & A7 ONLY — 3 airy breathing beams!)
    const pRayGate = smoothstep(0.01, 0.08, u.uParallelRay).mul(u.uMix);
    const beamS = baseUv.x.mul(1.7778 * 0.81).add(baseUv.y.mul(0.58));
    const along = baseUv.y.oneMinus().mul(0.81).add(baseUv.x.mul(1.7778 * 0.58));
    const pShaft = (center, width, amp, spd, phase) => {
      const d = abs(beamS.sub(center)).div(width);
      const band = pow(clamp(smoothstep(0.0, 1.0, d).oneMinus(), 0.0001, 1.0), 1.45);
      // Deep bright-to-dim breathing (0.08 -> 1.00) staggered across ~4-5.5s cycles
      const breathWave = sin(fxTime.mul(spd).add(phase)).mul(0.5).add(0.5);
      const breath = pow(clamp(breathWave, 0.0001, 1.0), 1.65).mul(0.92).add(0.08);
      // Subtle downward atmospheric light cascade along the beam axis
      const cascade = sin(along.mul(7.0).sub(fxTime.mul(1.75)).add(phase)).mul(0.22).add(0.78);
      return band.mul(breath).mul(cascade).mul(amp);
    };
    const shaftSum = pShaft(0.66, 0.115, 1.0, 1.25, 0.0)
      .add(pShaft(1.02, 0.078, 0.82, 1.48, 2.2))
      .add(pShaft(1.36, 0.095, 0.68, 1.12, 4.3));
    const pLongFade = smoothstep(0.08, 0.88, baseUv.y).mul(smoothstep(0.92, 1.0, baseUv.y).oneMinus().mul(0.25).add(0.75));
    const pHorizFade = smoothstep(0.15, 0.96, baseUv.x).oneMinus().mul(0.72).add(0.28);
    const pRayTint = mix(vec3(1.0, 0.97, 0.88), u.uAccent, 0.18);
    blended = blended.add(pRayTint.mul(shaftSum).mul(pLongFade).mul(pHorizFade).mul(u.uParallelRay).mul(0.24).mul(pRayGate));

    // Pop-Art light-leak & stage spotlight (strictly 0.0 in `07.ERISED`, preserved for `03.硬通货`)
    const leakCoord = baseUv.x.mul(1.2).add(baseUv.y.mul(0.55)).sub(sin(u.uTime.mul(0.45)).mul(0.65).add(0.85));
    const leakBand1 = pow(clamp(abs(leakCoord).mul(2.8).oneMinus(), 0.0001, 1.0), 2.4);
    const leakBand2 = pow(clamp(abs(leakCoord.sub(0.55)).mul(3.4).oneMinus(), 0.0001, 1.0), 3.0);
    const leakCol = u.uAccent.mul(leakBand1).add(u.uPrimary.mul(leakBand2).mul(0.65));
    blended = blended.add(leakCol.mul(u.uLightLeak.mul(u.uBass.mul(0.35).add(0.32))));

    const spotCenter = vec2(sin(u.uTime.mul(0.58)).mul(0.36), sin(u.uTime.mul(0.34)).mul(0.14).add(0.05));
    const spotDist = length(rawCenter.sub(spotCenter).mul(vec2(1.0, 1.45)));
    const spotMask = pow(clamp(smoothstep(0.58, 0.0, spotDist), 0.0001, 1.0), 1.6);
    const spotLift = mix(u.uPrimary, vec3(1.0), 0.45).mul(spotMask.mul(u.uSpotlight.mul(0.28)));
    blended = blended.mul(mix(1.0, spotMask.mul(0.35).add(0.76), u.uSpotlight)).add(spotLift);

    // Subtle print/CRT scanlines (ONLY when uScanlines > 0)
    const scan = sin(baseUv.y.mul(240.0)).mul(0.5).add(0.5);
    blended = blended.mul(mix(1.0, scan.mul(0.16).add(0.84), u.uScanlines));

    // Transition luminance flare on high-energy cuts
    const flare = transEnv.mul(isZoomTrans.add(isRipple)).mul(0.22);
    blended = blended.add(u.uAccent.mul(flare));

    // Strobe flash & brief invert on 都归我 ×4 / Hey!
    blended = mix(blended, vec3(1.0).sub(blended), u.uInvert);
    blended = blended.add(vec3(u.uFlash));

    // Subtle film grain (disabled on `08.答案` for crisp zero-disturbance gouache skies)
    const grain = fract(sin(dot(baseUv.add(fract(u.uTime.mul(17.3))), vec2(12.9898, 78.233))).mul(43758.5453));
    blended = blended.add(grain.sub(0.5).mul(0.014).mul(u.uFilmGrain));

    const vig = smoothstep(0.95, 0.34, dist);
    const vigFactor = supportOverlayAlpha
      ? mix(vig.mul(0.26).add(0.74), 1.0, smoothstep(0.01, 0.08, u.uBlackHoleAmt))
      : vig.mul(0.26).add(0.74);
    let finalCol = blended.mul(vigFactor);

    // FX 16b — Subtle Wet-Edge Ink Pooling & Antique Xuan-Paper Tooth (`06.卜算子·无端`)
    const xpSampleL = dot(texture(texB, clamp(uvBs.add(vec2(-0.0016, 0.0)), 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));
    const xpSampleR = dot(texture(texB, clamp(uvBs.add(vec2(0.0016, 0.0)), 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));
    const xpSampleU = dot(texture(texB, clamp(uvBs.add(vec2(0.0, -0.0028)), 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));
    const xpSampleD = dot(texture(texB, clamp(uvBs.add(vec2(0.0, 0.0028)), 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));
    const xpCenterLum = dot(blended, vec3(0.299, 0.587, 0.114));
    const xpAvgN = xpSampleL.add(xpSampleR).add(xpSampleU).add(xpSampleD).mul(0.25);
    const xpWetEdge = smoothstep(0.015, 0.16, xpAvgN.sub(xpCenterLum)).mul(0.055);
    const xpCell = floor(baseUv.mul(vec2(960.0, 540.0)));
    const xpFiber = fract(sin(dot(xpCell, vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5);
    const xpWeave = sin(baseUv.x.mul(720.0).add(baseUv.y.mul(240.0))).mul(cos(baseUv.y.mul(510.0).sub(baseUv.x.mul(160.0)))).mul(0.012);
    const xpMottle = sin(baseUv.x.mul(11.0).add(sin(baseUv.y.mul(7.0)))).mul(cos(baseUv.y.mul(9.0).sub(baseUv.x.mul(5.0)))).mul(0.014);
    const scrollEdge = smoothstep(0.42, 0.96, dist);
    const scrollTint = mix(vec3(1.0), vec3(0.895, 0.875, 0.825), scrollEdge.mul(0.75));
    const xpCol = blended
      .mul(scrollTint)
      .sub(vec3(xpWetEdge.mul(0.95), xpWetEdge.mul(0.88), xpWetEdge.mul(0.82)))
      .add(vec3(xpFiber.mul(0.022).add(xpWeave).add(xpMottle)));
    finalCol = mix(finalCol, clamp(xpCol, 0.0, 1.0), xpGate);

    // FX 17 — Gothic Ink-Comic 45° Ben-Day Halftone, Ink Tooth, Crimson Heartbeat & Impact Quantizer
    const gGate = smoothstep(0.01, 0.08, u.uGothicComicAmt);
    const gPx = baseUv.mul(vec2(1920.0, 1080.0)).div(8.5);
    const gRot = vec2(gPx.x.add(gPx.y), gPx.y.sub(gPx.x)).mul(0.7071);
    const gDotDist = length(fract(gRot).sub(0.5));
    const gLum = dot(blended, vec3(0.299, 0.587, 0.114));
    const gPenumbra = smoothstep(0.03, 0.12, gLum).mul(smoothstep(0.46, 0.24, gLum)).mul(smoothstep(0.22, 0.85, dist));
    const gHalftone = smoothstep(0.34, 0.25, gDotDist).mul(gPenumbra).mul(u.uGothicHalftone);
    const gInkTooth = fract(sin(dot(floor(baseUv.mul(vec2(1920.0, 1080.0))), vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5).mul(0.022).mul(smoothstep(0.02, 0.15, gLum));
    const gEdge = pow(clamp(smoothstep(0.38, 0.96, dist), 0.0001, 1.0), 1.8);
    const gPulse = u.uCrimsonPulse.mul(u.uBass.mul(0.45).add(0.55));
    const gBase = blended.mul(gHalftone.mul(0.55).oneMinus()).add(vec3(gInkTooth)).add(vec3(0.22, 0.012, 0.018).mul(gEdge).mul(gPulse));
    const gRedDom = smoothstep(0.22, 0.36, blended.r.sub(max(blended.g, blended.b)));
    const gBwSnap = smoothstep(0.36, 0.40, gLum);
    const gImpactBW = vec3(gBwSnap.oneMinus().mul(0.965));
    const gImpactCol = mix(gImpactBW, vec3(0.98, 0.08, 0.10), gRedDom);
    const gOut = mix(clamp(gBase, 0.0, 1.0), gImpactCol, smoothstep(0.1, 0.9, u.uComicImpact));
    finalCol = mix(finalCol, gOut, gGate);

    // Outro "Fading Into Ether" mist dissolution (default blue-mist for 07, obsidian ash for 02)
    const etherMist = u.uEtherTint;
    finalCol = mix(finalCol, etherMist, clamp(u.uEtherFade, 0.0, 0.94));

    // FX 11 — Tactile Polaroid / 35mm Slide Aperture Frame (`08.答案` Interlude & Bridge)
    const apGate = smoothstep(0.01, 0.08, u.uApertureFrame);
    const apP = abs(rawCenter).mul(vec2(1.7778, 1.0));
    const apHalf = vec2(mix(0.96, 0.825, u.uApertureFrame), mix(0.56, 0.435, u.uApertureFrame));
    const apQ = apP.sub(apHalf.sub(0.036));
    const apSdf = length(max(apQ, vec2(0.0))).sub(0.036);
    const innerShadow = smoothstep(-0.014, 0.0, apSdf)
      .mul(smoothstep(0.002, -0.001, apSdf))
      .mul(0.18)
      .mul(apGate);
    const matMask = smoothstep(-0.0015, 0.0025, apSdf).mul(apGate);
    const matCol = vec3(0.985, 0.968, 0.922).add(tooth.mul(0.012));
    finalCol = mix(finalCol.mul(innerShadow.oneMinus()), matCol, matMask);

    const barMask = smoothstep(u.uLetterbox, u.uLetterbox.add(0.012), baseUv.y)
      .mul(smoothstep(u.uLetterbox, u.uLetterbox.add(0.012), baseUv.y.oneMinus()));
    const finalBarMask = mix(barMask, 1.0, max(xpGate, gGate));
    return finalCol.mul(finalBarMask);
  })();

  if (supportOverlayAlpha) {
    mat.opacityNode = Fn(() => {
      const baseUv = uv();
      const bhOverlay = smoothstep(0.01, 0.08, u.uBlackHoleAmt);
      return mix(1.0, texture(texB, clamp(baseUv, 0.0, 1.0)).a, bhOverlay);
    })();
  }

  return mat;
}

/**
 * Full-frame 16:9 WebGPU Kinetic Lyrics Material:
 * Razor-sharp and tear-free everywhere except explicit 808/glitch cues.
 */
export function createKineticLyricMaterial(u, lyricTex) {
  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });

  mat.colorNode = Fn(() => {
    const baseUv = uv();
    const glitchGate = smoothstep(0.04, 0.2, u.uLyricGlitch);

    // Languid dream-breath frequency (1.25 rad/s instead of frantic 5.0 rad/s)
    const wave = sin(baseUv.y.mul(16.0).sub(u.uTime.mul(1.25))).mul(0.0014).mul(u.uLyricWave);

    const band = floor(baseUv.y.mul(22.0));
    const rand = fract(sin(band.mul(91.7).add(floor(u.uTime.mul(26.0)).mul(13.1))).mul(43758.5453));
    const tearMask = smoothstep(0.74, 0.96, rand).mul(u.uLyricGlitch).mul(glitchGate);
    const xShift = rand.sub(0.5).mul(0.1).mul(tearMask);

    const split = u.uLyricGlitch.mul(glitchGate).mul(0.01);
    const gUv = vec2(clamp(baseUv.x.add(xShift).add(wave), 0.0, 1.0), baseUv.y);
    const rUv = vec2(clamp(gUv.x.add(split), 0.0, 1.0), gUv.y);
    const bUv = vec2(clamp(gUv.x.sub(split), 0.0, 1.0), gUv.y);

    const r = texture(lyricTex, rUv).r;
    const g = texture(lyricTex, gUv).g;
    const b = texture(lyricTex, bUv).b;

    const rgb = vec3(r, g, b);
    const boost = u.uEmissiveBoost.mul(u.uKick.mul(0.12).add(1.0));
    const inverted = mix(rgb, vec3(1.0).sub(rgb), u.uInvert.mul(0.4));
    return inverted.mul(boost);
  })();

  mat.opacityNode = Fn(() => {
    const baseUv = uv();
    const glitchGate = smoothstep(0.04, 0.2, u.uLyricGlitch);
    const band = floor(baseUv.y.mul(22.0));
    const rand = fract(sin(band.mul(91.7).add(floor(u.uTime.mul(26.0)).mul(13.1))).mul(43758.5453));
    const tearMask = smoothstep(0.74, 0.96, rand).mul(u.uLyricGlitch).mul(glitchGate);
    const xShift = rand.sub(0.5).mul(0.1).mul(tearMask);
    const wave = sin(baseUv.y.mul(16.0).sub(u.uTime.mul(1.25))).mul(0.0014).mul(u.uLyricWave);
    const gUv = vec2(clamp(baseUv.x.add(xShift).add(wave), 0.0, 1.0), baseUv.y);
    return texture(lyricTex, gUv).a;
  })();

  return mat;
}

/**
 * Clean, glitch-free creator watermark material (immune to uLyricGlitch/uLyricWave/uInvert).
 */
export function createWatermarkMaterial(watermarkTex) {
  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });

  mat.colorNode = Fn(() => texture(watermarkTex, uv()).rgb)();
  mat.opacityNode = Fn(() => texture(watermarkTex, uv()).a)();

  return mat;
}
