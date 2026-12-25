const ASPECT = 16 / 9;

function smoothstep(e0, e1, x) {
  if (e0 === e1) return x < e0 ? 0 : 1;
  const u = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return u * u * (3 - 2 * u);
}

function clampBoxWeight(u, v, box, feather = 0.026) {
  if (!box) return 1.0;
  const [uMin, uMax, vMin, vMax] = box;
  const wL = smoothstep(uMin, uMin + feather, u);
  const wR = 1.0 - smoothstep(uMax - feather, uMax, u);
  const wB = smoothstep(vMin, vMin + feather, v);
  const wT = 1.0 - smoothstep(vMax - feather, vMax, v);
  return wL * wR * wB * wT;
}

/**
 * Deterministic 2D Forward-Kinematics Linear-Blend Skinning (LBS) Deformer.
 * Deforms a subdivided 16:9 orthographic PlaneGeometry(16, 9, 96, 54) in-place
 * using aspect-corrected UV-pinned bone chains so painted curtains, palm fronds,
 * hanging Polaroids, sketchbook pages, and festoon strings move with organic life
 * while nearby solid walls, frames, and railings remain 100% rigid.
 */
export class Bone2DSkinningDeformer {
  constructor(geometry) {
    this.geometry = geometry;
    this.posAttr = geometry.attributes.position;
    this.uvAttr = geometry.attributes.uv;
    this.basePos = new Float32Array(this.posAttr.array);
    this.baseUvs = new Float32Array(this.uvAttr.array);
    this.vertexCount = this.posAttr.count;
    this._dirty = false;
  }

  _reset() {
    if (!this._dirty) return;
    this.posAttr.array.set(this.basePos);
    this.posAttr.needsUpdate = true;
    this._dirty = false;
  }

  update(t, sb) {
    const rigs = sb?.slide?.rigs;
    if (!rigs || rigs.length === 0) {
      this._reset();
      return;
    }

    const mixWeight = sb.mix < 0.999 ? Math.max(0, (sb.mix - 0.35) / 0.65) : 1.0;
    if (mixWeight <= 0.001) {
      this._reset();
      return;
    }

    const tEff = sb.slide.freezeAt ? Math.min(t, sb.slide.freezeAt) : t;
    const scale = sb.scale || 1.0;
    const panX = sb.panX || 0.0;
    const panY = sb.panY || 0.0;
    const roll = sb.roll || 0.0;
    const cr = Math.cos(roll);
    const sr = Math.sin(roll);
    const invScale = 1.0 / Math.max(0.01, scale);

    // Precompute FK rest & posed segments for every rig in aspect-corrected UV space
    const solvedRigs = new Array(rigs.length);
    for (let r = 0; r < rigs.length; r++) {
      const rig = rigs[r];
      const radius = rig.radius ?? 0.1;
      const box = rig.clampBox || null;
      const bones = rig.bones || [];
      const segs = new Array(bones.length);

      let rx = rig.root[0] * ASPECT;
      let ry = rig.root[1];
      let px = rx;
      let py = ry;
      let cumRest = 0;
      let cumPose = 0;

      // Bounding box in image UV space (padded by radius + small sway margin)
      const padU = (radius * 1.45) / ASPECT;
      const padV = radius * 1.45;
      let bMinU = rig.root[0] - padU;
      let bMaxU = rig.root[0] + padU;
      let bMinV = rig.root[1] - padV;
      let bMaxV = rig.root[1] + padV;

      for (let b = 0; b < bones.length; b++) {
        const bone = bones[b];
        const len = bone.len ?? 0.08;
        const restAngle = bone.restAngle ?? 0;
        const restDelta = b === 0 ? restAngle : restAngle - bones[b - 1].restAngle;
        const swayAmp = bone.swayAmp ?? 0.03;
        const swayFreq = bone.swayFreq ?? 1.2;
        const phase = bone.phase ?? 0;
        const lag = bone.lag ?? 0.45;

        const dAng =
          Math.sin(tEff * swayFreq + phase - b * lag) * swayAmp +
          Math.sin(tEff * swayFreq * 1.87 + phase * 1.37) * (swayAmp * 0.22);

        const stretch = bone.stretchAmp
          ? 1.0 + Math.sin(tEff * swayFreq * 0.8 + phase) * bone.stretchAmp
          : 1.0;

        cumRest = b === 0 ? restAngle : cumRest + restDelta;
        cumPose = b === 0 ? restAngle + dAng : cumPose + restDelta + dAng;

        const r1x = rx + Math.cos(cumRest) * len;
        const r1y = ry + Math.sin(cumRest) * len;
        const p1x = px + Math.cos(cumPose) * len * stretch;
        const p1y = py + Math.sin(cumPose) * len * stretch;

        const rot = cumPose - cumRest;
        const dxR = r1x - rx;
        const dyR = r1y - ry;
        const lenSq = dxR * dxR + dyR * dyR || 1e-6;

        segs[b] = {
          r0x: rx,
          r0y: ry,
          dxR,
          dyR,
          lenSq,
          p0x: px,
          p0y: py,
          cosRot: Math.cos(rot),
          sinRot: Math.sin(rot),
          boneIdx: b,
        };

        const r1u = r1x / ASPECT;
        if (r1u - padU < bMinU) bMinU = r1u - padU;
        if (r1u + padU > bMaxU) bMaxU = r1u + padU;
        if (r1y - padV < bMinV) bMinV = r1y - padV;
        if (r1y + padV > bMaxV) bMaxV = r1y + padV;

        rx = r1x;
        ry = r1y;
        px = p1x;
        py = p1y;
      }

      if (box) {
        bMinU = Math.max(bMinU, box[0]);
        bMaxU = Math.min(bMaxU, box[1]);
        bMinV = Math.max(bMinV, box[2]);
        bMaxV = Math.min(bMaxV, box[3]);
      }

      solvedRigs[r] = { radius, box, feather: rig.feather ?? 0.026, pinRoot: rig.pinRoot !== false, bMinU, bMaxU, bMinV, bMaxV, segs };
    }

    const basePos = this.basePos;
    const baseUvs = this.baseUvs;
    const out = this.posAttr.array;

    for (let i = 0; i < this.vertexCount; i++) {
      const i2 = i * 2;
      const i3 = i * 3;
      const bu = baseUvs[i2];
      const bv = baseUvs[i2 + 1];

      // Exact sampled image UV matching mvShaders.js Ken Burns transform
      const cx = bu - 0.5;
      const cy = bv - 0.5;
      const rotX = cx * cr - cy * sr;
      const rotY = cx * sr + cy * cr;
      const su = rotX * invScale + panX + 0.5;
      const sv = rotY * invScale + panY + 0.5;

      let sumDx = 0;
      let sumDy = 0;
      let sumW = 0;

      for (let r = 0; r < solvedRigs.length; r++) {
        const srObj = solvedRigs[r];
        if (su < srObj.bMinU || su > srObj.bMaxU || sv < srObj.bMinV || sv > srObj.bMaxV) continue;

        const boxW = clampBoxWeight(su, sv, srObj.box, srObj.feather);
        if (boxW <= 0.001) continue;

        const ax = su * ASPECT;
        const ay = sv;
        const segs = srObj.segs;
        const radius = srObj.radius;

        for (let b = 0; b < segs.length; b++) {
          const s = segs[b];
          const vx = ax - s.r0x;
          const vy = ay - s.r0y;
          const proj = Math.max(0, Math.min(1, (vx * s.dxR + vy * s.dyR) / s.lenSq));
          const closestX = s.r0x + proj * s.dxR;
          const closestY = s.r0y + proj * s.dyR;
          const dist = Math.hypot(ax - closestX, ay - closestY);
          if (dist >= radius) continue;

          let w = smoothstep(radius, 0, dist) * boxW;
          if (srObj.pinRoot && s.boneIdx === 0) {
            w *= smoothstep(0.0, 0.25, proj);
          }
          if (w <= 0.001) continue;

          const tx = s.p0x + vx * s.cosRot - vy * s.sinRot;
          const ty = s.p0y + vx * s.sinRot + vy * s.cosRot;

          sumDx += w * (tx - ax);
          sumDy += w * (ty - ay);
          sumW += w;
        }
      }

      if (sumW > 0.0001) {
        const norm = sumW > 1.0 ? 1.0 / sumW : 1.0;
        // Convert aspect-corrected UV displacement to orthographic world units (height=9 -> 1 UV = 9 units)
        out[i3] = basePos[i3] + sumDx * norm * 9.0 * mixWeight;
        out[i3 + 1] = basePos[i3 + 1] + sumDy * norm * 9.0 * mixWeight;
        out[i3 + 2] = basePos[i3 + 2];
      } else {
        out[i3] = basePos[i3];
        out[i3 + 1] = basePos[i3 + 1];
        out[i3 + 2] = basePos[i3 + 2];
      }
    }

    this.posAttr.needsUpdate = true;
    this._dirty = true;
  }
}
