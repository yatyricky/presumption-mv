import * as THREE from 'three/webgpu';
import {
  Break,
  Fn,
  If,
  Loop,
  abs,
  atan,
  clamp,
  cos,
  cross,
  dot,
  exp,
  float,
  floor,
  fract,
  length,
  log,
  max,
  mix,
  normalize,
  pow,
  sin,
  smoothstep,
  sqrt,
  uv,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';

/**
 * Real GPU WebGPU/TSL Schwarzschild Geodesic Ray-Marched Gargantua Black Hole Shader
 * for `05.过拟合` (Acts 16–17: 181.7–196.2s).
 *
 * Physics:
 * - Exact Schwarzschild null geodesic equation: a = -1.5 * r_s * h^2 * pos / r^5 (r_s = 1)
 * - Velocity-Verlet adaptive integration (tight near photon sphere r=1.5 & equatorial disk)
 * - Volumetric 3D turbulent FBM plasma accretion disk + exact midplane-crossing core
 * - Seamless Keplerian spiral shear (zero atan branch-cut seam)
 * - Relativistic Doppler beaming tinted in 05's ice-cyan / white-hot / acid-magenta palette
 * - Heat-Death cooling redshift (uBhCooling: 0 -> 1) toward deep crimson embers & dark void
 * - Gravitationally lensed 3D procedural starfield & dust band (automatic Einstein arcs)
 */

const hash13 = Fn(([p]) => {
  const p3 = fract(p.mul(0.1031)).toVar();
  const s = dot(p3, vec3(p3.z, p3.y, p3.x).add(31.32));
  p3.addAssign(s);
  return fract(p3.x.add(p3.y).mul(p3.z));
});

const hash33 = Fn(([p]) => {
  return vec3(
    hash13(p),
    hash13(p.add(vec3(19.3, 7.1, 13.7))),
    hash13(p.add(vec3(41.1, 29.7, 5.3)))
  );
});

const noise3 = Fn(([p]) => {
  const i = floor(p);
  const f = fract(p);
  const u = f.mul(f).mul(float(3.0).sub(f.mul(2.0)));

  const n000 = hash13(i.add(vec3(0.0, 0.0, 0.0)));
  const n100 = hash13(i.add(vec3(1.0, 0.0, 0.0)));
  const n010 = hash13(i.add(vec3(0.0, 1.0, 0.0)));
  const n110 = hash13(i.add(vec3(1.0, 1.0, 0.0)));
  const n001 = hash13(i.add(vec3(0.0, 0.0, 1.0)));
  const n101 = hash13(i.add(vec3(1.0, 0.0, 1.0)));
  const n011 = hash13(i.add(vec3(0.0, 1.0, 1.0)));
  const n111 = hash13(i.add(vec3(1.0, 1.0, 1.0)));

  const nx00 = mix(n000, n100, u.x);
  const nx10 = mix(n010, n110, u.x);
  const nx01 = mix(n001, n101, u.x);
  const nx11 = mix(n011, n111, u.x);

  const nxy0 = mix(nx00, nx10, u.y);
  const nxy1 = mix(nx01, nx11, u.y);

  return mix(nxy0, nxy1, u.z);
});

const fbm3 = Fn(([p]) => {
  const sum = float(0.0).toVar();
  const q = p.toVar();
  sum.addAssign(noise3(q).mul(0.54));
  q.assign(q.mul(2.07).add(vec3(13.1, 7.7, 5.3)));
  sum.addAssign(noise3(q).mul(0.30));
  q.assign(q.mul(2.11).add(vec3(4.2, 11.9, 17.4)));
  sum.addAssign(noise3(q).mul(0.16));
  return sum;
});

const fbm4 = Fn(([p]) => {
  const sum = float(0.0).toVar();
  const q = p.toVar();
  sum.addAssign(noise3(q).mul(0.50));
  q.assign(q.mul(2.05).add(vec3(13.1, 7.7, 5.3)));
  sum.addAssign(noise3(q).mul(0.26));
  q.assign(q.mul(2.09).add(vec3(4.2, 11.9, 17.4)));
  sum.addAssign(noise3(q).mul(0.15));
  q.assign(q.mul(2.13).add(vec3(9.7, 3.3, 12.1)));
  sum.addAssign(noise3(q).mul(0.09));
  return sum;
});

const evalDiskColor = Fn(([temp, cooling]) => {
  const tEff = clamp(temp.mul(mix(float(1.0), float(0.42), cooling)), 0.0, 1.95);

  // Cyber-Gargantua palette matching 05.过拟合 (deep plum -> ruby-magenta -> electric violet -> vivid ice-cyan -> HDR white)
  const c0 = vec3(0.06, 0.008, 0.12);
  const c1 = vec3(0.62, 0.035, 0.30);
  const c2 = vec3(0.98, 0.12, 0.54);
  const c3 = vec3(0.70, 0.34, 1.00);
  const c4 = vec3(0.12, 0.88, 1.00);
  const c5 = vec3(1.18, 1.52, 1.72);

  const cyber = mix(c0, c1, smoothstep(0.04, 0.26, tEff)).toVar();
  cyber.assign(mix(cyber, c2, smoothstep(0.22, 0.56, tEff)));
  cyber.assign(mix(cyber, c3, smoothstep(0.54, 0.78, tEff)));
  cyber.assign(mix(cyber, c4, smoothstep(0.74, 1.08, tEff)));
  cyber.assign(mix(cyber, c5, smoothstep(1.08, 1.62, tEff)));

  // Heat-Death palette (deep blood-crimson / burnt dying embers)
  const h0 = vec3(0.025, 0.003, 0.008);
  const h1 = vec3(0.36, 0.015, 0.065);
  const h2 = vec3(0.88, 0.08, 0.20);
  const h3 = vec3(1.12, 0.38, 0.44);

  const heat = mix(h0, h1, smoothstep(0.05, 0.28, tEff)).toVar();
  heat.assign(mix(heat, h2, smoothstep(0.25, 0.62, tEff)));
  heat.assign(mix(heat, h3, smoothstep(0.60, 1.18, tEff)));

  return mix(cyber, heat, cooling);
});

const evalDiskSample = Fn(([samplePos, rayVel, bhTime, spin, cooling, isCore, bass]) => {
  const hr = length(vec2(samplePos.x, samplePos.z));

  // Sharp ISCO inner cliff + sweeping outer decay
  const innerFade = smoothstep(1.86, 2.34, hr);
  const outerT = clamp(float(1.0).sub(smoothstep(2.45, 8.6, hr)), 0.0001, 1.0);
  const outerFade = pow(outerT, float(1.65));
  const radialEnv = innerFade.mul(outerFade);

  // Seamless polar-spiral coordinates (no atan branch cut!)
  const ang = atan(samplePos.z, samplePos.x)
    .add(log(max(hr, float(0.5))).mul(4.8))
    .sub(bhTime.mul(spin).mul(float(0.45).add(float(1.6).div(hr.add(0.55)))));
  const sp = vec3(cos(ang).mul(hr), samplePos.y.mul(2.4), sin(ang).mul(hr));

  // Multi-scale turbulent plasma filaments with crisp dark dust lanes
  const nBroad = fbm3(sp.mul(0.82));
  const nFine = mix(
    fbm3(sp.mul(2.55).add(vec3(3.1, bhTime.mul(0.14), -2.7))),
    fbm4(sp.mul(2.85).add(vec3(3.1, bhTime.mul(0.14), -2.7))),
    isCore
  );

  // Stronger magneto-rotational concentric lanes & braided spiral rifts
  const mri = sin(hr.mul(8.6).add(nBroad.mul(6.2))).mul(0.42).add(0.58);
  const turb = clamp(nBroad.mul(0.48).add(nFine.mul(0.76)).mul(mri), 0.0, 1.45);
  const filament = pow(clamp(turb.mul(1.12), 0.0001, 1.55), float(1.72));

  // Relativistic Doppler beaming (left limb approaching -> vivid ice-cyan, right receding -> deep acid-magenta)
  const orbDir = normalize(vec3(samplePos.z, float(0.0), samplePos.x.negate()));
  const beta = clamp(sqrt(float(0.58).div(max(hr, float(1.45)))), 0.0, 0.62);
  const cosA = dot(orbDir, normalize(rayVel).negate());
  const gamma = float(1.0).div(sqrt(max(float(1.0).sub(beta.mul(beta)), float(0.1))));
  const doppler = clamp(float(1.0).div(gamma.mul(float(1.0).sub(beta.mul(cosA)))), 0.34, 2.30);
  const beaming = pow(doppler, float(2.05));

  // Inner thermal gradient boosted by turbulence & Doppler shift
  const innerHeat = pow(clamp(float(2.52).div(max(hr, float(1.72))), 0.0001, 1.65), float(1.22));
  const temp = innerHeat.mul(filament.mul(0.84).add(0.32)).mul(pow(doppler, float(0.88)));

  const rgb = evalDiskColor(temp, cooling)
    .mul(beaming)
    .mul(bass.mul(0.16).add(1.0))
    .mul(radialEnv)
    .mul(0.92);

  const density = radialEnv.mul(filament.mul(0.96).add(0.12));
  return vec4(rgb, density);
});

const starLayer = Fn(([dir, scale, densityThresh, brightness]) => {
  const scaled = dir.mul(scale);
  const cell = floor(scaled);
  const local = fract(scaled).sub(0.5);
  const rnd = hash33(cell);
  const jitter = rnd.sub(0.5).mul(0.68);
  const d = length(local.sub(jitter));
  const exists = smoothstep(densityThresh, densityThresh.add(0.06), rnd.x);
  const spot = smoothstep(float(0.115), float(0.010), d);
  // Subtle tint between cool ice-cyan, pure white, and faint magenta stars
  const tint = mix(
    vec3(0.62, 0.90, 1.0),
    mix(vec3(1.0, 0.98, 1.0), vec3(1.0, 0.48, 0.84), smoothstep(0.65, 0.98, rnd.z)),
    rnd.y
  );
  return tint.mul(spot.mul(exists).mul(brightness));
});

const evalStarfield = Fn(([dir, cooling]) => {
  // Subtle ultra-dark cosmos gradient + tilted galactic dust band
  const bandNormal = normalize(vec3(0.28, 0.88, -0.38));
  const bandDist = clamp(float(1.0).sub(abs(dot(dir, bandNormal))), 0.0001, 1.0);
  const bandShape = pow(bandDist, float(4.2));
  const nebNoise = fbm3(dir.mul(3.2).add(vec3(1.7, -2.3, 4.1)));
  const nebNoise2 = fbm3(dir.mul(6.4).sub(vec3(2.9, 1.1, 0.7)));

  const baseSky = vec3(0.008, 0.010, 0.026);
  const nebCyber = mix(vec3(0.04, 0.08, 0.22), vec3(0.24, 0.03, 0.16), nebNoise2)
    .mul(bandShape)
    .mul(nebNoise)
    .mul(0.55);
  const nebHeat = vec3(0.18, 0.018, 0.048)
    .mul(bandShape)
    .mul(nebNoise)
    .mul(0.32);

  const starsA = starLayer(dir, float(46.0), float(0.84), float(1.45));
  const starsB = starLayer(dir, float(108.0), float(0.76), float(0.72));
  const rawStars = starsA.add(starsB);
  const redStars = vec3(rawStars.r.mul(1.05), rawStars.g.mul(0.30), rawStars.b.mul(0.38));

  const skyCol = baseSky.add(mix(nebCyber, nebHeat, cooling));
  const finalStars = mix(rawStars, redStars, cooling.mul(0.92));
  const dim = mix(float(1.0), float(0.14), cooling);
  return skyCol.add(finalStars).mul(dim);
});

export function createBlackHoleMaterial(u) {
  const mat = new THREE.MeshBasicNodeMaterial({
    depthWrite: false,
    depthTest: false,
  });

  mat.colorNode = Fn(() => {
    const baseUv = uv();
    const ndc = baseUv.mul(2.0).sub(1.0);
    const p = vec2(ndc.x.mul(1.777778), ndc.y.sub(u.uBhCenterY));

    // Orbit camera around Schwarzschild singularity at origin
    const cp = cos(u.uBhPitch);
    const sp = sin(u.uBhPitch);
    const cy = cos(u.uBhYaw);
    const sy = sin(u.uBhYaw);

    const camPos = vec3(
      sy.mul(cp).mul(u.uBhCamDist),
      sp.mul(u.uBhCamDist),
      cy.mul(cp).mul(u.uBhCamDist)
    );

    const fwd = normalize(camPos.negate());
    const worldUp = vec3(0.0, 1.0, 0.0);
    const right0 = normalize(cross(fwd, worldUp));
    const up0 = cross(right0, fwd);

    const cr = cos(u.uBhRoll);
    const sr = sin(u.uBhRoll);
    const right = right0.mul(cr).add(up0.mul(sr));
    const up = up0.mul(cr).sub(right0.mul(sr));

    const pos = camPos.toVar();
    const vel = normalize(fwd.mul(1.85).add(right.mul(p.x)).add(up.mul(p.y))).toVar();

    // Conserved specific angular momentum squared h^2 = |x x v|^2
    const hVec = cross(pos, vel);
    const h2 = dot(hVec, hVec);

    const accum = vec3(0.0).toVar();
    const trans = float(1.0).toVar();
    const captured = float(0.0).toVar();
    const photonGlow = float(0.0).toVar();
    const prevPos = pos.toVar();
    const bhTime = max(u.uTime.sub(181.7), float(0.0));

    Loop(156, () => {
      const r2 = max(dot(pos, pos), float(0.0001));
      const r = sqrt(r2);

      If(r.lessThan(1.04), () => {
        captured.assign(1.0);
        Break();
      });

      If(r.greaterThan(18.5).and(dot(pos, vel).greaterThan(0.0)), () => {
        Break();
      });

      If(trans.lessThan(0.015), () => {
        Break();
      });

      // Adaptive step size: fast in empty space, fine near photon sphere & inside disk slab only
      const distFactor = clamp(r.sub(1.0).mul(0.115), 0.028, 0.72);
      const inDiskZone = smoothstep(float(9.2), float(7.5), r).mul(smoothstep(float(0.95), float(0.0), abs(pos.y)));
      const planeRefine = mix(float(1.0), float(0.58), inDiskZone);
      const speed = max(length(vel), float(1.0));
      const dt = distFactor.mul(planeRefine).div(speed);

      prevPos.assign(pos);

      // Velocity-Verlet geodesic update: a = -1.5 * h^2 * pos / r^5
      const r5 = max(r2.mul(r2).mul(r), float(0.0001));
      const a0 = pos.mul(float(-1.5).mul(h2).div(r5));
      const halfVel = vel.add(a0.mul(dt.mul(0.5)));
      const nextPos = pos.add(halfVel.mul(dt));

      const nr2 = max(dot(nextPos, nextPos), float(0.0001));
      const nr = sqrt(nr2);
      const nr5 = max(nr2.mul(nr2).mul(nr), float(0.0001));
      const a1 = nextPos.mul(float(-1.5).mul(h2).div(nr5));

      vel.assign(halfVel.add(a1.mul(dt.mul(0.5))));
      pos.assign(nextPos);

      // Grazing-only photon-sphere rim glow (never fogs the pitch-black shadow interior!)
      const ringDist = abs(r.sub(1.52));
      const tang = clamp(float(1.0).sub(abs(dot(pos.div(max(r, float(0.0001))), normalize(vel)))), 0.0001, 1.0);
      const tangMask = pow(tang, float(4.0));
      photonGlow.addAssign(exp(ringDist.mul(-26.0)).mul(tangMask).mul(dt).mul(trans).mul(0.55));

      // Volumetric 3D slab accretion disk integration
      const absY = abs(pos.y);
      If(absY.lessThan(0.75).and(r.greaterThan(1.75)).and(r.lessThan(8.6)), () => {
        const hDisk = max(r.sub(1.85), float(0.0)).mul(0.025).add(0.065);
        const yRatio = absY.div(hDisk);
        const vWeight = exp(yRatio.mul(yRatio).negate());
        If(vWeight.greaterThan(0.015), () => {
          const sample = evalDiskSample(
            pos,
            vel,
            bhTime,
            u.uBhSpin,
            u.uBhCooling,
            float(0.0),
            u.uBass
          );
          const alpha = clamp(sample.w.mul(vWeight).mul(dt).mul(1.85), 0.0, 0.85);
          accum.addAssign(sample.xyz.mul(alpha).mul(trans));
          trans.mulAssign(float(1.0).sub(alpha));
        });
      });

      // Exact midplane-crossing razor-sharp filament core (eliminates slice stepping!)
      If(prevPos.y.mul(pos.y).lessThanEqual(0.0), () => {
        const denom = max(abs(prevPos.y.sub(pos.y)), float(0.0001));
        const fracY = clamp(abs(prevPos.y).div(denom), 0.0, 1.0);
        const crossPos = mix(prevPos, pos, fracY);
        const hrC = length(vec2(crossPos.x, crossPos.z));
        If(hrC.greaterThan(1.82).and(hrC.lessThan(8.5)), () => {
          const core = evalDiskSample(
            crossPos,
            vel,
            bhTime,
            u.uBhSpin,
            u.uBhCooling,
            float(1.0),
            u.uBass
          );
          const cAlpha = clamp(core.w.mul(0.58), 0.0, 0.88);
          accum.addAssign(core.xyz.mul(cAlpha).mul(trans).mul(1.18));
          trans.mulAssign(float(1.0).sub(cAlpha.mul(0.75)));
        });
      });
    });

    // Keep event horizon interior PURE pitch-black obsidian; only escaping grazing rays get the razor photon ring
    const finalR = length(pos);
    If(finalR.lessThan(2.15), () => {
      captured.assign(1.0);
    });

    const ringColCyber = vec3(0.18, 0.92, 1.0);
    const ringColHeat = vec3(1.32, 0.24, 0.38);
    const ringCol = mix(ringColCyber, ringColHeat, u.uBhCooling);
    const finalCol = accum.toVar();

    If(captured.lessThan(0.5), () => {
      finalCol.addAssign(ringCol.mul(clamp(photonGlow, 0.0, 1.8)).mul(0.68));
      finalCol.addAssign(evalStarfield(normalize(vel), u.uBhCooling).mul(trans));
    });

    // Soft HDR filmic knee (keeps bright Doppler peaks around ~1.25–1.55 for clean WebGPU bloom)
    const tone = finalCol.div(finalCol.mul(0.32).add(1.0));

    // Gentle radial edge vignette to frame the cosmos
    const edgeDist = length(ndc.mul(vec2(1.0, 0.88)));
    const vig = smoothstep(float(1.35), float(0.45), edgeDist).mul(0.24).add(0.76);

    return tone.mul(vig).mul(clamp(u.uBhFade, 0.0, 1.0));
  })();

  return mat;
}
