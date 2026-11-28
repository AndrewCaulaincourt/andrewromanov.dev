import {
  Camera,
  Geometry,
  Mesh,
  Program,
  Renderer,
  Transform,
  type OGLRenderingContext,
} from 'ogl'
import { useEffect, useRef, type RefObject } from 'react'

type Vec3 = [number, number, number]

const CAMERA_FOV = 44
const CORRIDOR_START_CAM_Z = 1.8
const CORRIDOR_END_CAM_Z = -38.4
const PORTAL_COUNT = 19
const PORTAL_STEP_Z = 3.25
const FIRST_PORTAL_Z = -1.75

// Gentle architectural S-curve centerline for cinematic perspective depth (allocation-free)
function writeCorridorAxis(out: Vec3, z: number) {
  out[0] = Math.sin(z * 0.096) * 0.92 + Math.cos(z * 0.044) * 0.24
  out[1] = Math.cos(z * 0.078) * 0.44 - 0.04
  out[2] = z
}

function corridorAxis(z: number): Vec3 {
  const out: Vec3 = [0, 0, 0]
  writeCorridorAxis(out, z)
  return out
}

// Compute local orthonormal Frenet-like frame [right, up, forward] at depth z
function corridorFrame(z: number): { center: Vec3; right: Vec3; up: Vec3; bank: number } {
  const c0 = corridorAxis(z)
  const cAhead = corridorAxis(z - 0.5)
  const fwd = normalize3([cAhead[0] - c0[0], cAhead[1] - c0[1], cAhead[2] - c0[2]])
  const bank = Math.sin(z * 0.096) * 0.048
  const worldUp: Vec3 = [Math.sin(bank), Math.cos(bank), 0]
  const right = normalize3(cross3(fwd, worldUp))
  const up = normalize3(cross3(right, fwd))
  return { center: c0, right, up, bank }
}

function toCorridorWorld(z: number, lx: number, ly: number, dz = 0): Vec3 {
  const { center, right, up } = corridorFrame(z + dz)
  return [
    center[0] + right[0] * lx + up[0] * ly,
    center[1] + right[1] * lx + up[1] * ly,
    center[2] + right[2] * lx + up[2] * ly,
  ]
}

function normalize3(v: Vec3): Vec3 {
  const len = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / len, v[1] / len, v[2] / len]
}

function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

function evalQuadBezier(p0: Vec3, p1: Vec3, p2: Vec3, t: number): Vec3 {
  const mt = 1 - t
  const a = mt * mt
  const b = 2 * mt * t
  const c = t * t
  return [
    a * p0[0] + b * p1[0] + c * p2[0],
    a * p0[1] + b * p1[1] + c * p2[1],
    a * p0[2] + b * p1[2] + c * p2[2],
  ]
}

/* ============================================================================
   ARCHITECTURAL 16:10 PORTAL GATES & DATA HIGHWAY TOPOLOGY GENERATOR
   ============================================================================ */

type PortalNodeDef = {
  pos: Vec3
  z: number
  lx: number
  ly: number
  portalIdx: number
  slotIdx: number // 0..3 = 4 corners (TL, TR, BR, BL), 4..7 = mid-rail mullions (T, R, B, L)
  channel: number // 0, 1, 2 (synced to 3 projects)
  isCorner: boolean
  tier: number
}

type HighwayEdgeDef = {
  p0: Vec3
  p1: Vec3
  p2: Vec3
  phase: number
  kind: 0 | 1 | 2 // 0 = secondary brace, 1 = primary trunk highway, 2 = slim anti-aliased inner 16:10 bezel
  channel: number
  tier: number
}

function generateWebCorridorTopology() {
  const nodes: PortalNodeDef[] = []
  const highways: HighwayEdgeDef[] = []
  const portalNodeMap: number[][] = []

  for (let p = 0; p < PORTAL_COUNT; p += 1) {
    const z = FIRST_PORTAL_Z - p * PORTAL_STEP_Z
    // Subtle rhythmic breathing of 16:10 widescreen portal dimensions for rich architectural cadence
    const scalePulse = 1.0 + ((p % 3) - 1) * 0.048
    const hw = 3.34 * scalePulse // Sleek wide 16:10 fly-through aperture
    const hh = 2.06 * scalePulse
    const baseTier = p <= 3 ? 0.0 : Math.min(0.78, (p - 3) * 0.052)

    // 8 structural docking points per 16:10 Portal Gate:
    // 0: Top-Left, 1: Top-Right, 2: Bottom-Right, 3: Bottom-Left
    // 4: Top-Mid,  5: Right-Mid, 6: Bottom-Mid,   7: Left-Mid
    const coords: Array<[number, number, boolean]> = [
      [-hw, hh, true],
      [hw, hh, true],
      [hw, -hh, true],
      [-hw, -hh, true],
      [0, hh * 1.02, false],
      [hw * 1.025, 0, false],
      [0, -hh * 1.02, false],
      [-hw * 1.025, 0, false],
    ]

    const indices: number[] = []
    coords.forEach(([lx, ly, isCorner], sIdx) => {
      const pos = toCorridorWorld(z, lx, ly)
      indices.push(nodes.length)
      nodes.push({
        pos,
        z,
        lx,
        ly,
        portalIdx: p,
        slotIdx: sIdx,
        channel: (p + sIdx) % 3,
        isCorner,
        tier: baseTier,
      })
    })
    portalNodeMap.push(indices)

    // 1. 16:10 Rectangular Portal Perimeter Light Frame (8 segments connecting corners & mid-rail anchors)
    // Order around perimeter: TL(0) -> TM(4) -> TR(1) -> RM(5) -> BR(2) -> BM(6) -> BL(3) -> LM(7) -> TL(0)
    const perimOrder = [0, 4, 1, 5, 2, 6, 3, 7]
    for (let k = 0; k < perimOrder.length; k += 1) {
      const iA = indices[perimOrder[k]]
      const iB = indices[perimOrder[(k + 1) % perimOrder.length]]
      const a = nodes[iA]
      const b = nodes[iB]
      const midLx = (a.lx + b.lx) * 0.5 * 1.035
      const midLy = (a.ly + b.ly) * 0.5 * 1.035
      const ctrl = toCorridorWorld(z, midLx, midLy)

      highways.push({
        p0: a.pos,
        p1: ctrl,
        p2: b.pos,
        phase: (p * 0.19 + k * 0.125) % 1,
        kind: k % 2 === 0 ? 1 : 0,
        channel: p % 3,
        tier: baseTier,
      })
    }

    // Smooth anti-aliased 3D polygonal micro-tube inner 16:10 viewport bezel (eliminates 1px gl.LINES stair-stepping!)
    const iHw = 3.12 * scalePulse
    const iHh = 1.92 * scalePulse
    const bv = 0.22
    const oct: Array<[number, number]> = [
      [-iHw + bv, iHh],
      [iHw - bv, iHh],
      [iHw, iHh - bv],
      [iHw, -iHh + bv],
      [iHw - bv, -iHh],
      [-iHw + bv, -iHh],
      [-iHw, -iHh + bv],
      [-iHw, iHh - bv],
    ]
    for (let k = 0; k < oct.length; k += 1) {
      const [x0, y0] = oct[k]
      const [x1, y1] = oct[(k + 1) % oct.length]
      const pA = toCorridorWorld(z, x0, y0)
      const pB = toCorridorWorld(z, x1, y1)
      const pM = toCorridorWorld(z, (x0 + x1) * 0.5, (y0 + y1) * 0.5)
      highways.push({
        p0: pA,
        p1: pM,
        p2: pB,
        phase: (p * 0.17 + k * 0.125) % 1,
        kind: 2,
        channel: p % 3,
        tier: baseTier,
      })
    }
  }

  // 2. Uninterrupted Longitudinal Data Highways (Corner Trunk Buses + Mid-Wall Rails + Cross-Bay Braces)
  for (let p = 0; p < PORTAL_COUNT - 1; p += 1) {
    const ringA = portalNodeMap[p]
    const ringB = portalNodeMap[p + 1]

    // 4 Corner Main Trunk Buses + 4 Mid-Rail Bus Lines running continuously down the entire corridor
    for (let s = 0; s < 8; s += 1) {
      const a = nodes[ringA[s]]
      const b = nodes[ringB[s]]
      const isCorner = s < 4
      if (!isCorner && p % 2 === 1 && s !== 5 && s !== 7) continue

      const midZ = (a.z + b.z) * 0.5
      const midLx = (a.lx + b.lx) * 0.5 * (isCorner ? 1.02 : 1.05)
      const midLy = (a.ly + b.ly) * 0.5 * (isCorner ? 1.02 : 1.05)
      const ctrl = toCorridorWorld(midZ, midLx, midLy)

      highways.push({
        p0: a.pos,
        p1: ctrl,
        p2: b.pos,
        phase: (p * 0.27 + s * 0.17) % 1,
        kind: isCorner ? 1 : 0,
        channel: s % 3,
        tier: Math.max(0, b.tier - 0.08),
      })
    }

    // Architectural Cross-Bay Routing Braces along Left & Right Side Walls (never crossing the central view!)
    if (p >= 1) {
      // Left wall brace: TL(0) -> next LM(7) or BL(3)
      const leftPairs: Array<[number, number]> = p % 2 === 0 ? [[0, 7], [7, 3]] : [[3, 7], [7, 0]]
      // Right wall brace: TR(1) -> next RM(5) or BR(2)
      const rightPairs: Array<[number, number]> = p % 2 === 0 ? [[1, 5], [5, 2]] : [[2, 5], [5, 1]]

      ;[...leftPairs, ...rightPairs].forEach(([sA, sB], bIdx) => {
        const a = nodes[ringA[sA]]
        const b = nodes[ringB[sB]]
        const midZ = (a.z + b.z) * 0.5
        const ctrl = toCorridorWorld(
          midZ,
          (a.lx + b.lx) * 0.5 * 1.08,
          (a.ly + b.ly) * 0.5 * 1.04,
        )
        highways.push({
          p0: a.pos,
          p1: ctrl,
          p2: b.pos,
          phase: (p * 0.23 + bIdx * 0.31) % 1,
          kind: 0,
          channel: (p + bIdx) % 3,
          tier: Math.max(0.08, b.tier),
        })
      })
    }
  }

  return { nodes, highways, portalNodeMap }
}

/* ============================================================================
   GLSL SHADERS — ZERO-STALL ARCHITECTURAL CORRIDOR & HORIZON SHARD DISSOLUTION
   ============================================================================ */

const VERTEX_HORIZON_ARC_GLSL = `
uniform vec4 uHorizon;

float evalClipArcDist(vec4 clipPos) {
  if (clipPos.w <= 0.05) return 9.0;
  vec2 ndc = clipPos.xy / clipPos.w;
  float cssX = ndc.x * uHorizon.x;
  float cssYFromTop = (1.0 - ndc.y) * 0.5 * uHorizon.y;
  vec2 hUv = vec2(cssX, uHorizon.z - cssYFromTop) * uHorizon.w;
  if (hUv.y < -0.52) return -1.0;
  return length(hUv - vec2(0.0, -4.16)) - 3.84;
}
`

const HORIZON_CLEARANCE_GLSL = `
uniform vec4 uHorizon;
uniform float uDpr;

float evalHorizonArcDistFrag() {
  float cssX = gl_FragCoord.x / uDpr - uHorizon.x;
  float cssYFromTop = uHorizon.y - gl_FragCoord.y / uDpr;
  vec2 hUv = vec2(cssX, uHorizon.z - cssYFromTop) * uHorizon.w;
  if (hUv.y < -0.52) return -1.0;
  return length(hUv - vec2(0.0, -4.16)) - 3.84;
}

float evalHorizonClearance() {
  return smoothstep(0.036, 0.135, evalHorizonArcDistFrag());
}
`

const portalHardwareVertex = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute vec3 aPartMeta;    // [revealTier, channel, chamferFlag]
attribute vec3 aPartCenter;
attribute vec4 aPartDrift;   // [dx, dy, dz, seed]

uniform mat3 normalMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uComplexity;
${VERTEX_HORIZON_ARC_GLSL}

varying vec3 vNormal;
varying vec3 vViewPos;
varying vec3 vWorldPos;
varying vec3 vPartMeta;
varying float vShatter;
varying float vUnfold;

vec3 rotateAroundAxis(vec3 v, vec3 axis, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
}

void main() {
  float tier = aPartMeta.x;
  float unfold = tier <= 0.001 ? 1.0 : smoothstep(tier - 0.18, tier + 0.18, uComplexity);

  vec4 centerClip = projectionMatrix * (modelViewMatrix * vec4(aPartCenter, 1.0));
  float arcDist = evalClipArcDist(centerClip);

  float rawShatter = 1.0 - smoothstep(0.10, 0.45, arcDist);
  float fSeed = aPartDrift.w;
  float s = clamp((rawShatter - fSeed * 0.20) / 0.80, 0.0, 1.0);
  float shardScale = (1.0 - smoothstep(0.20, 0.96, s)) * (0.35 + 0.65 * unfold);

  if (shardScale <= 0.006 || unfold <= 0.004) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    vNormal = vec3(0.0, 0.0, 1.0);
    vViewPos = vec3(0.0, 0.0, -5.0);
    vWorldPos = position;
    vPartMeta = aPartMeta;
    vShatter = 1.0;
    vUnfold = 0.0;
    return;
  }

  vec3 localV = (position - aPartCenter) * shardScale;
  vec3 localN = normal;

  if (s > 0.002) {
    vec3 spinAxis = normalize(vec3(aPartDrift.y - 0.15, -aPartDrift.x, fSeed - 0.5));
    float spinAngle = s * (2.1 + fSeed * 2.4);
    localV = rotateAroundAxis(localV, spinAxis, spinAngle);
    localN = rotateAroundAxis(localN, spinAxis, spinAngle);
  }

  vec3 worldPos = aPartCenter + localV + aPartDrift.xyz * (pow(s, 1.25) * 0.68);
  vec4 mv = modelViewMatrix * vec4(worldPos, 1.0);
  vViewPos = mv.xyz;
  vWorldPos = worldPos;
  vNormal = normalize(normalMatrix * localN);
  vPartMeta = aPartMeta;
  vShatter = s;
  vUnfold = unfold;
  gl_Position = projectionMatrix * mv;
}
`

const portalHardwareFragment = `
precision highp float;
uniform vec2 uPointer;
uniform float uActiveProject;
uniform float uPulseWave;
uniform float uAlpha;
${HORIZON_CLEARANCE_GLSL}

varying vec3 vNormal;
varying vec3 vViewPos;
varying vec3 vWorldPos;
varying vec3 vPartMeta;
varying float vShatter;
varying float vUnfold;

const float PI = 3.14159265;

float ign(vec2 p) {
  vec3 m = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(m.z * fract(dot(p, m.xy)));
}

float D_GGX(float NoH, float roughness) {
  float a = roughness * roughness;
  float a2 = a * a;
  float denom = NoH * NoH * (a2 - 1.0) + 1.0;
  return a2 / max(PI * denom * denom, 0.0001);
}

float softbox(vec3 R, vec3 dir, vec3 upRef, vec2 halfSize, float sharpness) {
  vec3 fwd = normalize(dir);
  vec3 right = normalize(cross(upRef, fwd));
  vec3 up = cross(fwd, right);
  float nd = dot(R, fwd);
  if (nd <= 0.0) return 0.0;
  vec2 uv = vec2(dot(R, right), dot(R, up)) / max(nd, 0.001);
  vec2 d = abs(uv) - halfSize;
  float dist = length(max(d, 0.0));
  return exp(-dist * sharpness) * smoothstep(0.0, 0.32, nd);
}

void main() {
  float horizonClear = evalHorizonClearance();
  if (horizonClear <= 0.002 || vUnfold <= 0.004) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec3 satinBronze = vec3(0.72, 0.48, 0.38);
  vec3 deepOrange = vec3(0.92, 0.31, 0.09);
  vec3 darkAmber = vec3(0.46, 0.14, 0.045);
  vec3 sapphire = vec3(0.46, 0.70, 1.0);
  vec3 emberHot = vec3(1.0, 0.86, 0.72);

  float channel = vPartMeta.y;
  float chamfer = vPartMeta.z;
  float projFocus = exp(-abs(channel - uActiveProject) * 1.35);

  vec3 V = normalize(-vViewPos);
  vec3 N = normalize(vNormal);
  if (dot(N, V) < 0.0) N = -N;
  vec3 R = reflect(-V, N);
  float NoV = clamp(dot(N, V), 0.001, 1.0);
  float fresnel = pow(1.0 - NoV, 2.85);

  // Subtle CNC micro-grain along smoked dark-amber hardware
  float brush = 0.5 + 0.5 * sin((vWorldPos.x + vWorldPos.y) * 165.0 + vWorldPos.z * 40.0);
  float roughness = clamp(mix(0.24, 0.15, chamfer) + (brush - 0.5) * 0.03, 0.12, 0.36);

  vec3 keyDir = normalize(vec3(-0.52 + uPointer.x * 0.16, 0.74, 0.68));
  vec3 fillDir = normalize(vec3(0.66, -0.46, 0.48));
  vec3 rimDir = normalize(vec3(0.48, -0.62, -0.36));

  float diffKey = max(dot(N, keyDir), 0.0);
  float diffFill = max(dot(N, fillDir), 0.0);
  float diffRim = max(dot(N, rimDir), 0.0);

  float DKey = D_GGX(max(dot(N, normalize(keyDir + V)), 0.0), roughness);
  float sbTop = softbox(R, vec3(-0.42, 0.78, 0.52), vec3(0.0, 0.0, 1.0), vec2(0.84, 0.40), 3.2);

  float energy = clamp(0.52 + projFocus * 0.28 + uPulseWave * 0.34, 0.0, 1.20);
  vec3 accentCol = mix(deepOrange, mix(sapphire, deepOrange, 0.72), smoothstep(1.2, 2.0, channel) * 0.32);

  // Smoked semi-translucent dark-orange obsidian interior + crisp deep-orange beveled edges
  vec3 col = vec3(0.022, 0.013, 0.012);
  col += darkAmber * (0.14 + 0.28 * diffKey + 0.12 * diffFill);
  col += satinBronze * (min(DKey * 0.042, 0.36) * diffKey * (0.55 + chamfer * 0.45) + sbTop * 0.08);
  col += accentCol * ((fresnel * (0.46 + 0.56 * energy) + diffRim * 0.22 * energy + chamfer * diffKey * 0.20) * (0.65 + chamfer * 0.55));

  // Incandescent #FF551A ember heat as portal brackets fracture above the Horizon arc
  float ember = smoothstep(0.06, 0.72, vShatter);
  col += mix(deepOrange, emberHot, ember * 0.55) * ember * (0.46 + fresnel * 0.70);
  col += (ign(gl_FragCoord.xy) - 0.5) / 255.0;

  float dist = length(vViewPos);
  float nearFade = smoothstep(1.05, 2.55, dist);
  float farFog = pow(smoothstep(33.0, 4.2, dist), 1.32);
  float glassAlpha = mix(0.68, 0.94, clamp(fresnel * 0.85 + chamfer * 0.32 + ember * 0.5, 0.0, 1.0));
  float outAlpha = clamp(glassAlpha * nearFade * farFog * vUnfold * uAlpha * horizonClear, 0.0, 1.0);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), outAlpha);
}
`

const gridLatticeVertex = `
precision highp float;
attribute vec3 position;
attribute vec4 aGridMeta; // x = uAlong, y = phaseSeed, z = revealThreshold, w = kind (0=grid, 1=UI bay frame, 2=portal bevel)

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uComplexity;
${VERTEX_HORIZON_ARC_GLSL}

varying float vDist;
varying vec3 vMeta;
varying float vVis;
varying float vBreak;

void main() {
  vec4 baseClip = projectionMatrix * (modelViewMatrix * vec4(position, 1.0));
  float arcDist = evalClipArcDist(baseClip);
  float wBreak = 1.0 - smoothstep(0.08, 0.46, arcDist);

  float phase = aGridMeta.y;
  float uAlong = aGridMeta.x;
  vec3 snapDrift = vec3(
    sin(phase * 37.0 + uAlong * 5.2),
    0.42 + 0.35 * cos(phase * 19.0),
    cos(phase * 29.0 - uAlong * 4.1)
  ) * (wBreak * wBreak * 0.38);

  vec4 mv = modelViewMatrix * vec4(position + snapDrift, 1.0);
  float dist = length(mv.xyz);
  vDist = dist;
  vMeta = vec3(uAlong, phase, aGridMeta.w);
  vBreak = wBreak;

  float threshold = aGridMeta.z;
  float unfold = threshold <= 0.001
    ? 1.0
    : smoothstep(threshold - 0.18, threshold + 0.18, uComplexity);
  float envFade = smoothstep(0.90, 2.25, dist) * smoothstep(36.0, 4.4, dist);
  vVis = unfold * envFade;

  gl_Position = projectionMatrix * mv;
}
`

const gridLatticeFragment = `
precision highp float;
uniform float uTime;
uniform float uPulseWave;
uniform float uAlpha;
${HORIZON_CLEARANCE_GLSL}

varying float vDist;
varying vec3 vMeta;
varying float vVis;
varying float vBreak;

void main() {
  float horizonClear = evalHorizonClearance();
  if (vVis <= 0.003 || horizonClear <= 0.002) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float uAlong = vMeta.x;
  float phase = vMeta.y;
  float kind = vMeta.z;

  float cellSnap = fract(sin(floor(uAlong * 6.0 + phase * 17.0) * 78.233) * 43758.5453);
  float snapThresh = 0.12 + cellSnap * 0.62;
  float snapAlive = 1.0 - smoothstep(snapThresh, snapThresh + 0.22, vBreak);
  if (snapAlive <= 0.004) {
    gl_FragColor = vec4(0.0);
    return;
  }
  float snapSpark = smoothstep(snapThresh - 0.16, snapThresh + 0.04, vBreak) * snapAlive;

  vec3 coolSlate = vec3(0.46, 0.56, 0.76);
  vec3 deepCobalt = vec3(0.30, 0.40, 0.58);
  vec3 flagOrange = vec3(1.0, 0.333, 0.102);
  vec3 warmPlatinum = vec3(1.0, 0.86, 0.76);

  if (kind > 1.5) {
    // Precision 16:10 Portal inner architectural wireframe bezel
    vec3 bezelCol = mix(coolSlate, mix(flagOrange, warmPlatinum, snapSpark * 0.5), 0.38 + uPulseWave * 0.28 + snapSpark * 0.58);
    gl_FragColor = vec4(bezelCol, clamp((0.34 + snapSpark * 0.36) * snapAlive * vVis * uAlpha * horizonClear, 0.0, 0.90));
    return;
  }

  const float glintSpeed = 0.16;
  float head = fract(uTime * glintSpeed + phase);
  float d = uAlong - head;
  float microGlint = (d <= 0.0 && d > -0.30) ? exp(d * 12.0) : exp(-abs(d) * 38.0);

  float isUiBay = step(0.5, kind);
  float baseAlpha = mix(0.12, 0.24, isUiBay) + snapSpark * 0.28;
  float glintAlpha = microGlint * mix(0.18, 0.32, isUiBay);

  vec3 wireBase = mix(deepCobalt, coolSlate, isUiBay);
  vec3 col = mix(
    wireBase,
    mix(flagOrange, warmPlatinum, 0.28 + snapSpark * 0.35),
    clamp(microGlint * 0.84 + isUiBay * 0.18 + uPulseWave * 0.22 + snapSpark * 0.78, 0.0, 0.96)
  );

  gl_FragColor = vec4(col, clamp((baseAlpha + glintAlpha) * snapAlive * vVis * uAlpha * horizonClear, 0.0, 0.90));
}
`

const highwayTubeVertex = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute vec4 aTubeMeta; // x = u, y = phase, z = isSheath, w = revealTier
attribute float aChannel;

uniform mat3 normalMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uComplexity;
${VERTEX_HORIZON_ARC_GLSL}

varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec3 vTubeMeta;
varying float vChannel;
varying float vVis;
varying float vBreak;

void main() {
  vec4 baseClip = projectionMatrix * (modelViewMatrix * vec4(position, 1.0));
  float arcDist = evalClipArcDist(baseClip);
  float tBreak = 1.0 - smoothstep(0.09, 0.46, arcDist);

  float u = aTubeMeta.x;
  float phase = aTubeMeta.y;
  vec3 frayOffset = normal * (sin(u * 38.0 + phase * 23.0) * 0.032 * tBreak * tBreak) +
    vec3(0.0, 0.16 * tBreak * tBreak, 0.0);

  vec4 mv = modelViewMatrix * vec4(position + frayOffset, 1.0);
  vViewPos = mv.xyz;
  vNormalView = normalize(normalMatrix * normal);
  vTubeMeta = aTubeMeta.xyz;
  vChannel = aChannel;
  vBreak = tBreak;

  float tier = aTubeMeta.w;
  float unfold = tier <= 0.001
    ? 1.0
    : smoothstep(tier - 0.18, tier + 0.18, uComplexity);
  float dist = length(mv.xyz);
  vVis = unfold * smoothstep(0.95, 2.30, dist) * smoothstep(35.0, 4.6, dist);

  gl_Position = projectionMatrix * mv;
}
`

const highwayTubeFragment = `
precision highp float;
uniform float uTime;
uniform float uActiveProject;
uniform float uPulseWave;
uniform float uAlpha;
${HORIZON_CLEARANCE_GLSL}

varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec3 vTubeMeta;
varying float vChannel;
varying float vVis;
varying float vBreak;

void main() {
  float horizonClear = evalHorizonClearance();
  if (vVis <= 0.003 || horizonClear <= 0.002) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float u = vTubeMeta.x;
  float phase = vTubeMeta.y;
  float isSheath = vTubeMeta.z;

  float sparkRim = 0.0;
  float breakFade = 1.0;
  if (vBreak > 0.005) {
    float segHash = fract(sin(floor(u * 13.0 + phase * 19.0) * 91.345) * 43758.5453);
    float fineWave = abs(fract(u * 13.0 + phase * 19.0) - 0.5) * 2.0;
    float survival = 0.58 * segHash + 0.42 * (1.0 - fineWave);
    float cutLevel = vBreak * 1.06;
    if (survival < cutLevel) {
      gl_FragColor = vec4(0.0);
      return;
    }
    sparkRim = (1.0 - smoothstep(0.0, 0.15, survival - cutLevel)) * smoothstep(0.02, 0.25, vBreak);
    breakFade = 1.0 - smoothstep(0.78, 0.99, vBreak);
  }

  vec3 V = normalize(-vViewPos);
  float cyl = pow(clamp(abs(dot(normalize(vNormalView), V)), 0.0, 1.0), mix(0.82, 2.15, isSheath));

  const float speed = 0.21;
  float headFwd = fract(uTime * speed + phase);
  float dFwd = u - headFwd;
  float cometFwd = (dFwd <= 0.0 && dFwd > -0.34) ? exp(dFwd * 11.5) : exp(-abs(dFwd) * 42.0);

  float headRev = 1.0 - fract(uTime * (speed * 0.78) + phase + 0.47);
  float dRev = headRev - u;
  float cometRev = ((dRev <= 0.0 && dRev > -0.26) ? exp(dRev * 14.0) : exp(-abs(dRev) * 44.0)) * 0.62;

  float surge = 0.0;
  if (uPulseWave > 0.005) {
    float sPos = 1.0 - uPulseWave;
    surge = exp(-abs(u - sPos) * 7.0) * uPulseWave * 0.78;
  }

  float isBezel = step(8.0, vChannel);
  float ch = isBezel > 0.5 ? (vChannel - 10.0) : vChannel;
  float projFocus = exp(-abs(ch - uActiveProject) * 1.35);
  float energy = (cometFwd + cometRev + surge) * (0.82 + 0.34 * projFocus) + sparkRim * 1.25;
  float endCapFade = isBezel > 0.5 ? 1.0 : smoothstep(0.0, 0.04, u) * smoothstep(1.0, 0.96, u);

  vec3 coolWire = vec3(0.44, 0.54, 0.74);
  vec3 flagOrange = vec3(1.0, 0.333, 0.102);
  vec3 sapphire = vec3(0.48, 0.74, 1.0);
  vec3 hotCore = vec3(1.0, 0.90, 0.82);

  if (isBezel > 0.5) {
    // Cool slate-cobalt inner 16:10 architectural bezel with subtle warm pulse & anti-aliased tube falloff
    vec3 bezelBase = mix(coolWire, flagOrange, 0.24 + uPulseWave * 0.28 + sparkRim * 0.55) * mix(0.32, 0.09, isSheath);
    vec3 bezelGlint = mix(sapphire, hotCore, 0.45) * (cometFwd * 0.38 + surge * 0.55 + sparkRim) * mix(0.75, 0.22, isSheath);
    float bGain = 0.85 * cyl * breakFade * vVis * uAlpha * horizonClear;
    gl_FragColor = vec4((bezelBase + bezelGlint) * bGain, 1.0);
    return;
  }

  vec3 streamCol = mix(flagOrange, mix(sapphire, flagOrange, 0.55), smoothstep(1.2, 2.0, ch) * 0.38);
  vec3 baseWire = coolWire * mix(0.20, 0.055, isSheath) * 0.88;
  vec3 photonCol = mix(streamCol, hotCore, clamp(energy * (1.0 - isSheath * 0.55) * 0.68, 0.0, 0.88)) *
    energy * mix(1.04, 0.32, isSheath);

  float gain = 0.90 * cyl * endCapFade * breakFade * vVis * uAlpha * horizonClear;
  gl_FragColor = vec4((baseWire + photonCol) * gain, 1.0);
}
`

const corridorParticlesVertex = `
precision highp float;
attribute vec3 position;
attribute vec4 aParticleMeta; // x = size, y = revealThreshold, z = kind, w = seed
attribute vec4 aDustDir;      // xyz = burst velocity, w = nodeRadius

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
uniform float uDpr;
uniform float uComplexity;
uniform float uPulseWave;
${VERTEX_HORIZON_ARC_GLSL}

varying float vKind;
varying float vVis;
varying float vTwinkle;
varying float vSeed;

void main() {
  float kind = aParticleMeta.z;
  float seed = aParticleMeta.w;
  float threshold = aParticleMeta.y;
  vec3 pos = position;
  float shatterVis = 1.0;
  float sizeScale = 1.0;

  if (kind > 2.5) {
    // Dormant Ember Dust Motes awakening when Titanium Portal Brackets fracture near the Horizon arc
    vec4 hubClip = projectionMatrix * (modelViewMatrix * vec4(position, 1.0));
    float arcDist = evalClipArcDist(hubClip);
    float shatter = 1.0 - smoothstep(0.045, 0.44, arcDist);

    if (shatter <= 0.035) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vKind = kind;
      vVis = 0.0;
      vTwinkle = 0.0;
      vSeed = seed;
      return;
    }

    float localS = clamp((shatter - seed * 0.16) / 0.84, 0.0, 1.0);
    vec3 swirl = vec3(
      sin(uTime * 1.15 + seed * 31.0) * 0.14,
      (cos(uTime * 0.92 + seed * 19.0) * 0.09 + 0.18),
      sin(uTime * 0.84 + seed * 23.0) * 0.12
    ) * localS;

    pos = position + aDustDir.xyz * (aDustDir.w * 0.45 + pow(localS, 1.18) * 1.08) + swirl;
    shatterVis = smoothstep(0.02, 0.24, localS) * (1.0 - smoothstep(0.68, 0.98, localS));
    sizeScale = 1.0 - 0.42 * localS;
  } else if (kind > 1.5) {
    // Portal Corner Optical Beacon
    vec4 hubClip = projectionMatrix * (modelViewMatrix * vec4(position, 1.0));
    float arcDist = evalClipArcDist(hubClip);
    float shatter = 1.0 - smoothstep(0.10, 0.44, arcDist);
    shatterVis = 1.0 - smoothstep(0.18, 0.62, shatter);
    sizeScale = 1.0 + smoothstep(0.0, 0.30, shatter) * 0.28;
  } else if (kind < 0.5) {
    // Ambient streaming corridor photons
    float driftT = uTime * 0.28;
    pos.x += sin(driftT + seed * 19.0) * 0.05;
    pos.y += cos(driftT * 0.85 + seed * 23.0) * 0.05;
    pos.z += mod(uTime * (0.45 + fract(seed * 5.7) * 0.35) + seed * 12.0, 3.2) - 1.6;
  }

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  float dist = max(1.0, -mv.z);

  float unfold = threshold <= 0.001
    ? 1.0
    : smoothstep(threshold - 0.18, threshold + 0.18, uComplexity);
  float depthFade = smoothstep(1.1, 2.4, dist) * smoothstep(36.0, 4.2, dist);

  vKind = kind;
  vVis = unfold * depthFade * shatterVis;
  vTwinkle = 0.85 + 0.15 * sin(uTime * 1.5 + seed * 41.0);
  vSeed = seed;

  if (vVis <= 0.004) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    return;
  }

  float pulseBoost = (kind > 1.5 && kind < 2.5) ? (1.10 + uPulseWave * 0.22) : 1.0;
  gl_Position = projectionMatrix * mv;
  gl_PointSize = min(36.0, aParticleMeta.x * sizeScale * pulseBoost * uDpr * (7.2 / max(2.4, dist)));
}
`

const corridorParticlesFragment = `
precision highp float;
uniform float uAlpha;
uniform float uPulseWave;
${HORIZON_CLEARANCE_GLSL}

varying float vKind;
varying float vVis;
varying float vTwinkle;
varying float vSeed;

void main() {
  float horizonClear = evalHorizonClearance();
  if (horizonClear <= 0.002) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec2 p = gl_PointCoord - 0.5;
  float r = length(p);
  float circleMask = 1.0 - smoothstep(0.42, 0.50, r);
  if (circleMask <= 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float effAlpha = uAlpha * horizonClear;
  vec3 platinum = vec3(0.76, 0.84, 0.98);
  vec3 flagOrange = vec3(1.0, 0.333, 0.102);
  vec3 hotWhite = vec3(1.0, 0.93, 0.86);

  if (vKind > 2.5) {
    float core = exp(-r * 7.2);
    float halo = 1.0 - smoothstep(0.06, 0.48, r);
    float emberMix = fract(vSeed * 17.31);
    vec3 dustCol = mix(platinum * 0.92, mix(flagOrange, hotWhite, 0.46), smoothstep(0.22, 0.78, emberMix));
    float intensity = (core * 1.15 + halo * 0.34) * vTwinkle * circleMask * vVis * effAlpha;
    gl_FragColor = vec4(dustCol * intensity, 1.0);
    return;
  }

  if (vKind > 1.5) {
    float core = exp(-r * 8.2);
    float halo = (1.0 - smoothstep(0.04, 0.48, r)) * 0.32;
    float spikes = (
      exp(-abs(p.x) * 36.0) * exp(-abs(p.y) * 6.2) +
      exp(-abs(p.y) * 36.0) * exp(-abs(p.x) * 6.2)
    ) * 0.48;
    vec3 col = mix(flagOrange, hotWhite, clamp(core * 0.88, 0.0, 1.0));
    float intensity = (core * 1.08 + halo + spikes) * (0.94 + 0.24 * uPulseWave) * circleMask * vVis * effAlpha;
    gl_FragColor = vec4(col * intensity, 1.0);
    return;
  }

  if (vKind > 0.5) {
    float core = 1.0 - smoothstep(0.04, 0.24, r);
    float halo = 1.0 - smoothstep(0.08, 0.48, r);
    float warmMix = step(0.54, fract(vSeed * 11.73));
    vec3 nodeCol = mix(platinum * 0.88, mix(flagOrange, hotWhite, 0.42), warmMix);
    float intensity = (core * 0.88 + halo * 0.28) * vTwinkle * circleMask * vVis * effAlpha;
    gl_FragColor = vec4(nodeCol * intensity, 1.0);
    return;
  }

  float core = 1.0 - smoothstep(0.05, 0.28, r);
  float halo = 1.0 - smoothstep(0.10, 0.48, r);
  float warmProb = step(0.68, fract(vSeed * 7.31));
  vec3 dustCol = mix(platinum * 0.68, mix(flagOrange, hotWhite, 0.32), warmProb * 0.70);
  float intensity = (core * 0.58 + halo * 0.20) * 0.72 * vTwinkle * circleMask * vVis * effAlpha;

  gl_FragColor = vec4(dustCol * intensity, 1.0);
}
`

/* ============================================================================
   PROCEDURAL 3D ARCHITECTURAL PORTAL BRACKETS, GRID LATTICE & TUBES BUILDERS
   ============================================================================ */

// Emit a precision CNC smooth-filleted 3D architectural bar in corridor-local space (zero harsh facet bands!)
function emitPortalPrism(
  positions: number[],
  normals: number[],
  metas: number[],
  centers: number[],
  drifts: number[],
  z: number,
  cx: number,
  cy: number,
  czOff: number,
  hx: number,
  hy: number,
  hz: number,
  tier: number,
  channel: number,
  nextRand: () => number,
) {
  const { center, right, up } = corridorFrame(z + czOff)
  // Right-handed outward +Z axis (points toward viewer so outward normals & CCW winding match 100%!)
  const outZ = normalize3(cross3(right, up))

  const toW = (lx: number, ly: number, lz: number): Vec3 => [
    center[0] + right[0] * (cx + lx) + up[0] * (cy + ly) + outZ[0] * lz,
    center[1] + right[1] * (cx + lx) + up[1] * (cy + ly) + outZ[1] * lz,
    center[2] + right[2] * (cx + lx) + up[2] * (cy + ly) + outZ[2] * lz,
  ]

  const toWNorm = (nx: number, ny: number, nz: number): Vec3 =>
    normalize3([
      right[0] * nx + up[0] * ny + outZ[0] * nz,
      right[1] * nx + up[1] * ny + outZ[1] * nz,
      right[2] * nx + up[2] * ny + outZ[2] * nz,
    ])

  const radialOut = normalize3([right[0] * cx + up[0] * cy, right[1] * cx + up[1] * cy, 0])

  const emitSmoothQuad = (
    p0: Vec3, n0: Vec3, c0: number,
    p1: Vec3, n1: Vec3, c1: number,
    p2: Vec3, n2: Vec3, c2: number,
    p3: Vec3, n3: Vec3, c3: number,
  ) => {
    const fcx = (p0[0] + p1[0] + p2[0] + p3[0]) * 0.25
    const fcy = (p0[1] + p1[1] + p2[1] + p3[1]) * 0.25
    const fcz = (p0[2] + p1[2] + p2[2] + p3[2]) * 0.25
    const avgN = normalize3([
      n0[0] + n1[0] + n2[0] + n3[0],
      n0[1] + n1[1] + n2[1] + n3[1],
      n0[2] + n1[2] + n2[2] + n3[2],
    ])

    const seed = nextRand()
    const spread = 0.42 + nextRand() * 0.55
    const dx = (avgN[0] * 0.72 + radialOut[0] * 0.34 + (nextRand() - 0.5) * 0.30) * spread
    const dy = (avgN[1] * 0.68 + 0.30 + nextRand() * 0.26) * spread
    const dz = (avgN[2] * 0.72 + (nextRand() - 0.5) * 0.30) * spread

    const vList: Array<[Vec3, Vec3, number]> = [
      [p0, n0, c0], [p1, n1, c1], [p2, n2, c2],
      [p0, n0, c0], [p2, n2, c2], [p3, n3, c3],
    ]
    vList.forEach(([v, vn, ch]) => {
      positions.push(v[0], v[1], v[2])
      normals.push(vn[0], vn[1], vn[2])
      metas.push(tier, channel, ch)
      centers.push(fcx, fcy, fcz)
      drifts.push(dx, dy, dz, seed)
    })
  }

  // Smooth 16-point rounded-rectangle fillet perimeter in XY + front/back Z-bevels (like MobileWorld CNC Titanium!)
  const rad = Math.min(hx, hy) * 0.34
  const zBv = Math.min(hz * 0.32, rad * 0.85)
  const cornerSegs = 3
  const corners: Array<[number, number, number]> = [
    [hx - rad, hy - rad, 0],
    [-hx + rad, hy - rad, Math.PI * 0.5],
    [-hx + rad, -hy + rad, Math.PI],
    [hx - rad, -hy + rad, Math.PI * 1.5],
  ]

  type PerimPt = { x: number; y: number; nx: number; ny: number; isCorner: number }
  const perim: PerimPt[] = []
  corners.forEach(([ox, oy, aStart]) => {
    for (let s = 0; s <= cornerSegs; s += 1) {
      const a = aStart + (s / cornerSegs) * (Math.PI * 0.5)
      const nx = Math.cos(a)
      const ny = Math.sin(a)
      const isC = s > 0 && s < cornerSegs ? 1.0 : 0.45
      perim.push({ x: ox + nx * rad, y: oy + ny * rad, nx, ny, isCorner: isC })
    }
  })

  const nFront = toWNorm(0, 0, 1)
  const nBack = toWNorm(0, 0, -1)
  const cFront = toW(0, 0, hz)
  const cBack = toW(0, 0, -hz)

  for (let i = 0; i < perim.length; i += 1) {
    const a = perim[i]
    const b = perim[(i + 1) % perim.length]

    const nLatA = toWNorm(a.nx, a.ny, 0)
    const nLatB = toWNorm(b.nx, b.ny, 0)
    const nFrOutA = toWNorm(a.nx * 0.72, a.ny * 0.72, 0.69)
    const nFrOutB = toWNorm(b.nx * 0.72, b.ny * 0.72, 0.69)
    const nFrInA = toWNorm(a.nx * 0.20, a.ny * 0.20, 1.0)
    const nFrInB = toWNorm(b.nx * 0.20, b.ny * 0.20, 1.0)
    const nBkOutA = toWNorm(a.nx * 0.72, a.ny * 0.72, -0.69)
    const nBkOutB = toWNorm(b.nx * 0.72, b.ny * 0.72, -0.69)
    const nBkInA = toWNorm(a.nx * 0.20, a.ny * 0.20, -1.0)
    const nBkInB = toWNorm(b.nx * 0.20, b.ny * 0.20, -1.0)

    // Lateral brushed titanium band
    emitSmoothQuad(
      toW(a.x, a.y, -hz + zBv), nLatA, a.isCorner * 0.6,
      toW(b.x, b.y, -hz + zBv), nLatB, b.isCorner * 0.6,
      toW(b.x, b.y, hz - zBv), nLatB, b.isCorner * 0.6,
      toW(a.x, a.y, hz - zBv), nLatA, a.isCorner * 0.6,
    )

    // Front 45° CNC anodized chamfer rim (catches razor-sharp #FF551A speculars!)
    emitSmoothQuad(
      toW(a.x, a.y, hz - zBv), nFrOutA, 1.0,
      toW(b.x, b.y, hz - zBv), nFrOutB, 1.0,
      toW(b.x - b.nx * zBv, b.y - b.ny * zBv, hz), nFrInB, 1.0,
      toW(a.x - a.nx * zBv, a.y - a.ny * zBv, hz), nFrInA, 1.0,
    )

    // Back 45° CNC anodized chamfer rim
    emitSmoothQuad(
      toW(b.x, b.y, -hz + zBv), nBkOutB, 1.0,
      toW(a.x, a.y, -hz + zBv), nBkOutA, 1.0,
      toW(a.x - a.nx * zBv, a.y - a.ny * zBv, -hz), nBkInA, 1.0,
      toW(b.x - b.nx * zBv, b.y - b.ny * zBv, -hz), nBkInB, 1.0,
    )

    // Front & Back flat machined caps
    emitSmoothQuad(
      cFront, nFront, 0.15,
      toW(a.x - a.nx * zBv, a.y - a.ny * zBv, hz), nFront, 0.25,
      toW(b.x - b.nx * zBv, b.y - b.ny * zBv, hz), nFront, 0.25,
      cFront, nFront, 0.15,
    )
    emitSmoothQuad(
      cBack, nBack, 0.15,
      toW(b.x - b.nx * zBv, b.y - b.ny * zBv, -hz), nBack, 0.25,
      toW(a.x - a.nx * zBv, a.y - a.ny * zBv, -hz), nBack, 0.25,
      cBack, nBack, 0.15,
    )
  }
}

function buildPortalHardwareGeometry(gl: OGLRenderingContext, nodes: PortalNodeDef[]) {
  const positions: number[] = []
  const normals: number[] = []
  const metas: number[] = []
  const centers: number[] = []
  const drifts: number[] = []

  let rng = 27182818
  const nextRand = () => {
    rng = (rng * 1664525 + 1013904223) >>> 0
    return rng / 4294967296
  }

  nodes.forEach((node) => {
    const { z, lx, ly, isCorner, tier, channel, slotIdx } = node
    if (isCorner) {
      // Seamless Non-Overlapping Unibody CNC Titanium Framing Caliper (zero intersecting box seams!)
      const sx = Math.sign(lx) || 1
      const sy = Math.sign(ly) || 1
      const nodeHalf = 0.052
      const armLenX = 0.68
      const armLenY = 0.48
      const barThick = 0.030
      const barDepth = 0.052

      // Corner Precision Hub Block at (lx, ly)
      emitPortalPrism(
        positions, normals, metas, centers, drifts,
        z, lx, ly, 0,
        nodeHalf, nodeHalf, 0.072,
        tier, channel, nextRand,
      )
      // Horizontal Rail Arm abutting cleanly at inner face of Corner Hub (zero overlap!)
      emitPortalPrism(
        positions, normals, metas, centers, drifts,
        z, lx - sx * (nodeHalf + armLenX * 0.5 + 0.004), ly, 0,
        armLenX * 0.5, barThick, barDepth,
        tier, channel, nextRand,
      )
      // Vertical Mullion Arm abutting cleanly at inner face of Corner Hub (zero overlap!)
      emitPortalPrism(
        positions, normals, metas, centers, drifts,
        z, lx, ly - sy * (nodeHalf + armLenY * 0.5 + 0.004), 0,
        barThick, armLenY * 0.5, barDepth,
        tier, channel, nextRand,
      )
    } else {
      // Sleek Fiber-Bus Micro-Coupler
      const isHoriz = slotIdx === 4 || slotIdx === 6
      emitPortalPrism(
        positions, normals, metas, centers, drifts,
        z, lx, ly, 0,
        isHoriz ? 0.11 : 0.024,
        isHoriz ? 0.024 : 0.11,
        0.044,
        tier, channel, nextRand,
      )
    }
  })

  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(positions) },
    normal: { size: 3, data: new Float32Array(normals) },
    aPartMeta: { size: 3, data: new Float32Array(metas) },
    aPartCenter: { size: 3, data: new Float32Array(centers) },
    aPartDrift: { size: 4, data: new Float32Array(drifts) },
  })
}

function buildHighwayTubesGeometry(gl: OGLRenderingContext, highways: HighwayEdgeDef[]) {
  const positions: number[] = []
  const normals: number[] = []
  const metas: number[] = []
  const channels: number[] = []
  const indices: number[] = []

  const radialSides = 7
  let vertexOffset = 0

  const appendBezierTube = (
    p0: Vec3,
    p1: Vec3,
    p2: Vec3,
    segsAlong: number,
    tubeRadius: number,
    phase: number,
    isSheath: number,
    tier: number,
    channel: number,
    uniformRadius = false,
  ) => {
    const centers: Vec3[] = []
    for (let i = 0; i <= segsAlong; i += 1) {
      centers.push(evalQuadBezier(p0, p1, p2, i / segsAlong))
    }

    for (let i = 0; i <= segsAlong; i += 1) {
      const u = i / segsAlong
      const c = centers[i]
      const prev = centers[Math.max(0, i - 1)]
      const next = centers[Math.min(segsAlong, i + 1)]
      const tangent = normalize3([next[0] - prev[0], next[1] - prev[1], next[2] - prev[2]])
      const upRef: Vec3 = Math.abs(tangent[1]) < 0.92 ? [0, 1, 0] : [1, 0, 0]
      const binormal = normalize3(cross3(tangent, upRef))
      const normalP = normalize3(cross3(binormal, tangent))

      const taper = uniformRadius ? 1.0 : 0.65 + 0.35 * Math.sin(Math.PI * u)
      const rad = tubeRadius * taper

      for (let j = 0; j < radialSides; j += 1) {
        const phi = (j / radialSides) * Math.PI * 2
        const cosP = Math.cos(phi)
        const sinP = Math.sin(phi)
        const nx = normalP[0] * cosP + binormal[0] * sinP
        const ny = normalP[1] * cosP + binormal[1] * sinP
        const nz = normalP[2] * cosP + binormal[2] * sinP

        positions.push(c[0] + nx * rad, c[1] + ny * rad, c[2] + nz * rad)
        normals.push(nx, ny, nz)
        metas.push(u, phase, isSheath, tier)
        channels.push(channel)
      }
    }

    for (let i = 0; i < segsAlong; i += 1) {
      const rowA = vertexOffset + i * radialSides
      const rowB = vertexOffset + (i + 1) * radialSides
      for (let j = 0; j < radialSides; j += 1) {
        const jNext = (j + 1) % radialSides
        const a = rowA + j
        const b = rowA + jNext
        const c = rowB + jNext
        const d = rowB + j
        indices.push(a, b, c, a, c, d)
      }
    }

    vertexOffset += (segsAlong + 1) * radialSides
  }

  highways.forEach((hw) => {
    if (hw.kind === 2) {
      // Straight anti-aliased inner 16:10 viewport bezel micro-tube (tagged ch + 10.0 for cool-slate palette!)
      appendBezierTube(hw.p0, hw.p1, hw.p2, 6, 0.0042, hw.phase, 0.0, hw.tier, hw.channel + 10.0, true)
      appendBezierTube(hw.p0, hw.p1, hw.p2, 6, 0.0125, hw.phase, 1.0, hw.tier, hw.channel + 10.0, true)
    } else {
      const coreR = hw.kind === 1 ? 0.0105 : 0.0072
      const sheathR = hw.kind === 1 ? 0.028 : 0.018
      appendBezierTube(hw.p0, hw.p1, hw.p2, 26, coreR, hw.phase, 0.0, hw.tier, hw.channel, false)
      appendBezierTube(hw.p0, hw.p1, hw.p2, 26, sheathR, hw.phase, 1.0, hw.tier, hw.channel, false)
    }
  })

  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(positions) },
    normal: { size: 3, data: new Float32Array(normals) },
    aTubeMeta: { size: 4, data: new Float32Array(metas) },
    aChannel: { size: 1, data: new Float32Array(channels) },
    index: { data: vertexOffset > 65535 ? new Uint32Array(indices) : new Uint16Array(indices) },
  })
}

function buildCorridorGridAndParticles(gl: OGLRenderingContext, nodes: PortalNodeDef[]) {
  const linePositions: number[] = []
  const lineMetas: number[] = [] // [uAlong, phase, revealTier, kind]

  const pointPositions: number[] = []
  const pointMetas: number[] = [] // [size, revealTier, kind, seed]
  const pointDustDirs: number[] = []

  let rngState = 31415926
  const rand = () => {
    rngState = (rngState * 1664525 + 1013904223) >>> 0
    return rngState / 4294967296
  }

  const pushSeg = (a: Vec3, b: Vec3, phase: number, tier: number, kind: number) => {
    linePositions.push(a[0], a[1], a[2], b[0], b[1], b[2])
    lineMetas.push(0.0, phase, tier, kind, 1.0, phase, tier, kind)
  }

  // 1. Portal Corner Beacons + Horizon Shatter-Dust Motes
  nodes.forEach((node, nIdx) => {
    pointPositions.push(node.pos[0], node.pos[1], node.pos[2])
    pointMetas.push(node.isCorner ? 16.5 : 10.5, node.tier, 2.0, nIdx * 0.37)
    pointDustDirs.push(0, 0, 0, 0)

    const dustCount = node.isCorner ? 44 : 26
    for (let d = 0; d < dustCount; d += 1) {
      const u = rand() * 2 - 1
      const phi = rand() * Math.PI * 2
      const sinT = Math.sqrt(Math.max(0, 1 - u * u))
      const speed = 0.38 + Math.pow(rand(), 0.7) * 0.92
      const vx = Math.cos(phi) * sinT * speed
      const vy = (u * 0.72 + 0.34 + rand() * 0.28) * speed
      const vz = Math.sin(phi) * sinT * speed

      pointPositions.push(node.pos[0], node.pos[1], node.pos[2])
      pointMetas.push(1.8 + Math.pow(rand(), 1.6) * 3.4, node.tier, 3.0, rand())
      pointDustDirs.push(vx, vy, vz, 0.16)
    }
  })

  // 2. 12-Column Responsive CSS Grid Ticks & Wall UI Bays per Portal (inner 16:10 bezels are now smooth 3D micro-tubes!)
  for (let p = 0; p < PORTAL_COUNT; p += 1) {
    const z = FIRST_PORTAL_Z - p * PORTAL_STEP_Z
    const scalePulse = 1.0 + ((p % 3) - 1) * 0.048
    const hw = 3.12 * scalePulse
    const hh = 1.92 * scalePulse
    const tier = p <= 3 ? 0.0 : Math.min(0.78, (p - 3) * 0.052)

    // 12-Column Responsive CSS Grid Ticks along Top Ceiling & Bottom Floor of Portal
    const cols = 12
    for (let c = 1; c < cols; c += 1) {
      const u = c / cols
      const x = -hw * 0.90 + u * hw * 1.80
      const tickLen = c % 3 === 0 ? 0.16 : 0.085
      pushSeg(
        toCorridorWorld(z, x, hh),
        toCorridorWorld(z, x, hh + tickLen),
        (p * 0.13 + u) % 1,
        tier,
        0.0,
      )
      pushSeg(
        toCorridorWorld(z, x, -hh),
        toCorridorWorld(z, x, -hh - tickLen),
        (p * 0.13 + u + 0.5) % 1,
        tier,
        0.0,
      )
    }

    // Side-Wall Recessed Architectural UI Wireframe Bays (`kind = 1.0`) between portals!
    if (p < PORTAL_COUNT - 1) {
      const zBay0 = z - PORTAL_STEP_Z * 0.16
      const zBay1 = z - PORTAL_STEP_Z * 0.84
      ;[-1, 1].forEach((sideSign, sIdx) => {
        const wallX = sideSign * (hw + 0.42 + (p % 2) * 0.24)
        const bayHalfH = 1.18
        const tl = toCorridorWorld(zBay0, wallX, bayHalfH)
        const tr = toCorridorWorld(zBay1, wallX, bayHalfH)
        const br = toCorridorWorld(zBay1, wallX, -bayHalfH)
        const bl = toCorridorWorld(zBay0, wallX, -bayHalfH)
        const ph = (p * 0.29 + sIdx * 0.43) % 1

        // Outer bay window frame on corridor side wall
        pushSeg(tl, tr, ph, tier, 1.0)
        pushSeg(tr, br, (ph + 0.25) % 1, tier, 1.0)
        pushSeg(br, bl, (ph + 0.5) % 1, tier, 1.0)
        pushSeg(bl, tl, (ph + 0.75) % 1, tier, 1.0)

        // Browser header divider & 2-column internal UI layout split inside wall bay
        const hL = toCorridorWorld(zBay0, wallX, bayHalfH - 0.32)
        const hR = toCorridorWorld(zBay1, wallX, bayHalfH - 0.32)
        pushSeg(hL, hR, (ph + 0.15) % 1, tier, 1.0)

        const zMid = (zBay0 + zBay1) * 0.5
        const vTop = toCorridorWorld(zMid, wallX, bayHalfH - 0.32)
        const vBot = toCorridorWorld(zMid, wallX, -bayHalfH)
        pushSeg(vTop, vBot, (ph + 0.62) % 1, tier, 0.0)
      })
    }
  }

  // 3. Longitudinal Perspective Grid Rails along Outer Corridor Ceiling, Floor & Side Walls
  const zTotalSpan = PORTAL_COUNT * PORTAL_STEP_Z + 2.0
  const railCoords: Array<[number, number]> = [
    [-3.85, 2.25], [3.85, 2.25], [-3.85, -2.25], [3.85, -2.25],
    [-4.35, 0.85], [-4.35, -0.85], [4.35, 0.85], [4.35, -0.85],
    [-1.85, 2.55], [0.0, 2.62], [1.85, 2.55],
    [-1.85, -2.55], [0.0, -2.62], [1.85, -2.55],
  ]

  railCoords.forEach(([lx, ly], rIdx) => {
    const segs = 44
    for (let s = 0; s < segs; s += 1) {
      const u0 = s / segs
      const u1 = (s + 1) / segs
      const z0 = 1.2 - u0 * zTotalSpan
      const z1 = 1.2 - u1 * zTotalSpan
      const tier = u0 < 0.22 ? 0.0 : Math.min(0.82, (u0 - 0.22) * 0.95)
      pushSeg(
        toCorridorWorld(z0, lx, ly),
        toCorridorWorld(z1, lx, ly),
        (rIdx * 0.17 + s * 0.09) % 1,
        tier,
        0.0,
      )
    }
  })

  // 4. 1,400 Coaxial Outer-Corridor Architectural Lattice Nodes & Connections
  type LatticeNode = { pos: Vec3; depthU: number; sector: number; tier: number }
  const latticeNodes: LatticeNode[] = []

  for (let i = 0; i < 1400; i += 1) {
    const depthU = rand()
    const z = 1.0 - depthU * zTotalSpan
    // Distribute around the rectangular 16:10 corridor shell (outside the central fly-through aperture!)
    const wallPick = Math.floor(rand() * 4)
    const depthLayer = 1.05 + Math.pow(rand(), 0.8) * 0.68
    let lx = 0
    let ly = 0
    if (wallPick === 0) {
      lx = (rand() * 2 - 1) * 3.8 * depthLayer
      ly = (2.15 + rand() * 0.85) * depthLayer
    } else if (wallPick === 1) {
      lx = (rand() * 2 - 1) * 3.8 * depthLayer
      ly = -(2.15 + rand() * 0.85) * depthLayer
    } else if (wallPick === 2) {
      lx = -(3.35 + rand() * 1.15) * depthLayer
      ly = (rand() * 2 - 1) * 2.4 * depthLayer
    } else {
      lx = (3.35 + rand() * 1.15) * depthLayer
      ly = (rand() * 2 - 1) * 2.4 * depthLayer
    }

    const pos = toCorridorWorld(z, lx, ly)
    const tier = rand() < 0.32 ? 0.0 : Math.min(0.86, Math.max(0.03, depthU * 0.68 + rand() * 0.20))
    latticeNodes.push({ pos, depthU, sector: wallPick, tier })

    pointPositions.push(pos[0], pos[1], pos[2])
    pointMetas.push(2.3 + rand() * 2.0, tier, 1.0, rand())
    pointDustDirs.push(0, 0, 0, 0)
  }

  const connectedPairs = new Set<number>()
  for (let i = 0; i < latticeNodes.length; i += 1) {
    const ni = latticeNodes[i]
    const pA = ni.pos
    const kTarget = 2 + Math.floor(ni.depthU * 2.5)
    const bestIdx: number[] = []
    const bestDistSq: number[] = []

    for (let j = 0; j < latticeNodes.length; j += 1) {
      if (i === j) continue
      const nj = latticeNodes[j]
      if (nj.sector !== ni.sector) continue
      const pB = nj.pos
      const dz = pB[2] - pA[2]
      if (Math.abs(dz) > 3.6) continue
      const dx = pB[0] - pA[0]
      const dy = pB[1] - pA[1]
      const d2 = dx * dx + dy * dy + dz * dz
      if (d2 < 0.28 || d2 > 10.5) continue

      if (bestIdx.length < kTarget) {
        bestIdx.push(j)
        bestDistSq.push(d2)
      } else {
        let worst = 0
        for (let m = 1; m < bestDistSq.length; m += 1) {
          if (bestDistSq[m] > bestDistSq[worst]) worst = m
        }
        if (d2 < bestDistSq[worst]) {
          bestIdx[worst] = j
          bestDistSq[worst] = d2
        }
      }
    }

    for (let m = 0; m < bestIdx.length; m += 1) {
      const j = bestIdx[m]
      const pairKey = i < j ? i * 2048 + j : j * 2048 + i
      if (connectedPairs.has(pairKey)) continue
      connectedPairs.add(pairKey)
      const nj = latticeNodes[j]
      pushSeg(pA, nj.pos, rand(), Math.max(ni.tier, nj.tier), 0.0)
    }
  }

  // 5. 2,200 Streaming Atmospheric Corridor Photons
  for (let i = 0; i < 2200; i += 1) {
    const depthU = rand()
    const z = 1.4 - depthU * zTotalSpan
    const theta = rand() * Math.PI * 2
    const rad = 2.35 + Math.pow(rand(), 0.75) * 4.2
    const pos = toCorridorWorld(z, Math.cos(theta) * rad * 1.32, Math.sin(theta) * rad * 0.86)
    const tier = rand() < 0.44 ? 0.0 : Math.min(0.86, depthU * 0.72 + rand() * 0.16)

    pointPositions.push(pos[0], pos[1], pos[2])
    pointMetas.push(1.3 + Math.pow(rand(), 2.2) * 2.1, tier, 0.0, rand())
    pointDustDirs.push(0, 0, 0, 0)
  }

  const gridGeometry = new Geometry(gl, {
    position: { size: 3, data: new Float32Array(linePositions) },
    aGridMeta: { size: 4, data: new Float32Array(lineMetas) },
  })

  const particlesGeometry = new Geometry(gl, {
    position: { size: 3, data: new Float32Array(pointPositions) },
    aParticleMeta: { size: 4, data: new Float32Array(pointMetas) },
    aDustDir: { size: 4, data: new Float32Array(pointDustDirs) },
  })

  return { gridGeometry, particlesGeometry }
}

/* ============================================================================
   MAIN COMPONENT — CAMERA FLY-THROUGH ARCHITECTURAL 3D WEB CORRIDOR
   ============================================================================ */

type WorkViewportStageShaderProps = {
  stageRef: RefObject<HTMLDivElement | null>
  horizonRef?: RefObject<HTMLElement | null>
  activeProject: number
  pulseTrigger?: number
}

export default function WorkViewportStageShader({
  stageRef,
  horizonRef,
  activeProject,
  pulseTrigger = 0,
}: WorkViewportStageShaderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const horizonRefLatest = useRef(horizonRef)
  horizonRefLatest.current = horizonRef
  const activeProjectRef = useRef<number>(activeProject)
  activeProjectRef.current = activeProject
  const pulseWaveRef = useRef<number>(0)
  const wakeRenderRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (pulseTrigger > 0) {
      pulseWaveRef.current = 1.0
      wakeRenderRef.current?.()
    }
  }, [pulseTrigger])

  useEffect(() => {
    wakeRenderRef.current?.()
  }, [activeProject])

  useEffect(() => {
    const container = containerRef.current
    const stage = stageRef.current
    if (!container || !stage) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const renderer = new Renderer({
      alpha: false,
      antialias: true,
      dpr,
      powerPreference: 'high-performance',
    })
    const gl = renderer.gl
    gl.getExtension('OES_element_index_uint')
    gl.clearColor(0.0196, 0.0196, 0.0275, 1) // #050507 Space Black
    container.appendChild(gl.canvas)

    const scene = new Transform()
    const camera = new Camera(gl, { fov: CAMERA_FOV, near: 0.30, far: 42 })

    const corridorRoot = new Transform()
    corridorRoot.setParent(scene)

    const pointerUniform = new Float32Array([0, 0])
    const horizonUniform = new Float32Array([600, 900, 99999, 0.001])

    const { nodes, highways } = generateWebCorridorTopology()

    // 1. 12-Column Grid Ticks & Wall UI Bays (Order 0 — drawn behind smoked semi-translucent corner brackets!)
    const { gridGeometry, particlesGeometry } = buildCorridorGridAndParticles(gl, nodes)
    const gridProgram = new Program(gl, {
      vertex: gridLatticeVertex,
      fragment: gridLatticeFragment,
      depthTest: true,
      depthWrite: false,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uComplexity: { value: 0 },
        uPulseWave: { value: 0 },
        uAlpha: { value: 1 },
        uHorizon: { value: horizonUniform },
        uDpr: { value: dpr },
      },
    })
    gridProgram.setBlendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    const gridMesh = new Mesh(gl, {
      geometry: gridGeometry,
      program: gridProgram,
      mode: gl.LINES,
    })
    gridMesh.setParent(corridorRoot)

    // 2. Swept Dual-Shell Longitudinal Data Highways & Inner 16:10 Bezels (Order 1)
    const highwaysGeo = buildHighwayTubesGeometry(gl, highways)
    const highwaysProgram = new Program(gl, {
      vertex: highwayTubeVertex,
      fragment: highwayTubeFragment,
      cullFace: gl.BACK,
      depthTest: true,
      depthWrite: false,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uComplexity: { value: 0 },
        uActiveProject: { value: activeProjectRef.current },
        uPulseWave: { value: 0 },
        uAlpha: { value: 1 },
        uHorizon: { value: horizonUniform },
        uDpr: { value: dpr },
      },
    })
    highwaysProgram.setBlendFunc(gl.ONE, gl.ONE)
    const highwaysMesh = new Mesh(gl, { geometry: highwaysGeo, program: highwaysProgram })
    highwaysMesh.setParent(corridorRoot)

    // 3. Smoked Semi-Translucent Dark-Orange CNC Corner Brackets & Micro-Couplers (Order 2)
    const hardwareGeo = buildPortalHardwareGeometry(gl, nodes)
    const hardwareProgram = new Program(gl, {
      vertex: portalHardwareVertex,
      fragment: portalHardwareFragment,
      cullFace: gl.BACK,
      depthTest: true,
      depthWrite: true,
      transparent: true,
      uniforms: {
        uPointer: { value: pointerUniform },
        uActiveProject: { value: activeProjectRef.current },
        uComplexity: { value: 0 },
        uPulseWave: { value: 0 },
        uAlpha: { value: 1 },
        uHorizon: { value: horizonUniform },
        uDpr: { value: dpr },
      },
    })
    hardwareProgram.setBlendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    const hardwareMesh = new Mesh(gl, { geometry: hardwareGeo, program: hardwareProgram })
    hardwareMesh.setParent(corridorRoot)

    // 4. Portal Corner Beacons, Streaming Corridor Photons & Horizon Ember Dust (Order 3)
    const particlesProgram = new Program(gl, {
      vertex: corridorParticlesVertex,
      fragment: corridorParticlesFragment,
      depthTest: true,
      depthWrite: false,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uDpr: { value: dpr },
        uComplexity: { value: 0 },
        uPulseWave: { value: 0 },
        uAlpha: { value: 1 },
        uHorizon: { value: horizonUniform },
      },
    })
    particlesProgram.setBlendFunc(gl.ONE, gl.ONE)
    const particlesMesh = new Mesh(gl, {
      geometry: particlesGeometry,
      program: particlesProgram,
      mode: gl.POINTS,
    })
    particlesMesh.setParent(corridorRoot)

    // Pre-allocated scratch vectors for zero GC pressure during 120fps scroll
    const scratchCamAxis: Vec3 = [0, 0, 0]
    const scratchLookAxis: Vec3 = [0, 0, 0]
    const scratchLookTarget: Vec3 = [0, 0, 0]

    const pointer = { x: 0, y: 0 }
    const targetPointer = { x: 0, y: 0 }
    let diveProgress = 0
    let targetDiveProgress = 0
    let complexity = 0
    let targetComplexity = 0
    let tailFade = 1
    let targetTailFade = 1
    let activeProjSmooth = activeProjectRef.current
    let stageOffsetTop = 0
    let stageHeight = 4200
    let horizonOffsetTop = -1
    let horizonHeight = 820
    let viewportWidth = window.innerWidth || 1200
    let viewportHeight = window.innerHeight || 900
    let latestScrollY = window.scrollY
    let lastRenderedScrollY = -1
    let lastNow = performance.now()
    let visible = true
    let raf = 0
    let lastWidth = 0
    let lastHeight = 0

    const measureStageLayout = () => {
      const sy = window.scrollY
      const rect = stage.getBoundingClientRect()
      stageOffsetTop = rect.top + sy
      stageHeight = Math.max(1, rect.height)
      viewportWidth = Math.max(1, container.clientWidth || window.innerWidth)
      viewportHeight = Math.max(1, container.clientHeight || window.innerHeight)

      const horizonEl = horizonRefLatest.current?.current
      if (horizonEl) {
        const hRect = horizonEl.getBoundingClientRect()
        horizonOffsetTop = hRect.top + sy
        horizonHeight = Math.max(1, hRect.height)
      } else {
        horizonOffsetTop = -1
      }
    }

    const computeScrollTargets = () => {
      const vh = viewportHeight
      const sy = window.scrollY
      latestScrollY = sy
      const scrolledInStage = Math.max(0, sy - stageOffsetTop)
      const totalScrollable = Math.max(1, stageHeight - vh)

      targetDiveProgress = Math.max(0, Math.min(1, scrolledInStage / totalScrollable))
      targetComplexity = Math.max(0, Math.min(1, scrolledInStage / (totalScrollable * 0.70)))

      if (horizonOffsetTop >= 0) {
        targetTailFade = 1
      } else {
        const stageBottomInView = stageOffsetTop + stageHeight - sy
        targetTailFade = Math.max(0, Math.min(1, (stageBottomInView - vh * 1.02) / (vh * 0.36)))
      }
    }

    const resize = () => {
      const w = Math.max(1, container.clientWidth)
      const h = Math.max(1, container.clientHeight)
      measureStageLayout()
      computeScrollTargets()
      if (w === lastWidth && h === lastHeight) return
      lastWidth = w
      lastHeight = h
      const aspect = w / h
      renderer.setSize(w, h)
      const adaptiveFov = aspect < 1.0 ? Math.min(56, CAMERA_FOV + (1.0 - aspect) * 18) : CAMERA_FOV
      camera.perspective({ aspect, fov: adaptiveFov })
    }

    const onScroll = () => {
      computeScrollTargets()
      if (visible && !raf) {
        lastNow = performance.now()
        raf = window.requestAnimationFrame(render)
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      targetPointer.x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      targetPointer.y = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1
      if (visible && !raf && reducedMotion) render(performance.now())
    }

    function render(now: number) {
      raf = 0
      if (!visible) return

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001))
      lastNow = now

      const kPointer = reducedMotion ? 1 : 1 - Math.exp(-4.2 * dt)
      const kDive = reducedMotion ? 1 : 1 - Math.exp(-5.4 * dt)
      const kComp = reducedMotion ? 1 : 1 - Math.exp(-3.8 * dt)
      const kTail = reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt)
      const kProj = reducedMotion ? 1 : 1 - Math.exp(-5.0 * dt)

      pointer.x += (targetPointer.x - pointer.x) * kPointer
      pointer.y += (targetPointer.y - pointer.y) * kPointer
      diveProgress += (targetDiveProgress - diveProgress) * kDive
      complexity += (targetComplexity - complexity) * kComp
      tailFade += (targetTailFade - tailFade) * kTail
      activeProjSmooth += (activeProjectRef.current - activeProjSmooth) * kProj
      pulseWaveRef.current *= reducedMotion ? 0 : Math.exp(-3.4 * dt)
      if (pulseWaveRef.current < 0.002) pulseWaveRef.current = 0

      const timeSec = reducedMotion ? 1.8 : now * 0.001
      const pulse = pulseWaveRef.current

      pointerUniform[0] = pointer.x
      pointerUniform[1] = pointer.y

      horizonUniform[0] = viewportWidth * 0.5
      horizonUniform[1] = viewportHeight
      horizonUniform[2] =
        horizonOffsetTop >= 0
          ? horizonOffsetTop - latestScrollY + horizonHeight * 0.5
          : 99999.0
      horizonUniform[3] = 1.0 / Math.max(1.0, horizonHeight)
      lastRenderedScrollY = latestScrollY

      const camZ =
        CORRIDOR_START_CAM_Z + (CORRIDOR_END_CAM_Z - CORRIDOR_START_CAM_Z) * diveProgress
      writeCorridorAxis(scratchCamAxis, camZ)
      writeCorridorAxis(scratchLookAxis, camZ - 7.4)

      const breatheX = Math.sin(timeSec * 0.22) * 0.065
      const breatheY = Math.cos(timeSec * 0.18) * 0.048
      const bank = Math.sin(camZ * 0.096) * 0.048 + pointer.x * 0.022

      camera.up.set(Math.sin(bank), Math.cos(bank), 0)
      camera.position.set(
        scratchCamAxis[0] + pointer.x * 0.34 + breatheX,
        scratchCamAxis[1] - pointer.y * 0.22 + breatheY,
        scratchCamAxis[2],
      )
      scratchLookTarget[0] = scratchLookAxis[0] + pointer.x * 0.48
      scratchLookTarget[1] = scratchLookAxis[1] - pointer.y * 0.32
      scratchLookTarget[2] = scratchLookAxis[2]
      camera.lookAt(scratchLookTarget)

      hardwareProgram.uniforms.uActiveProject.value = activeProjSmooth
      hardwareProgram.uniforms.uComplexity.value = complexity
      hardwareProgram.uniforms.uPulseWave.value = pulse
      hardwareProgram.uniforms.uAlpha.value = tailFade

      gridProgram.uniforms.uTime.value = timeSec
      gridProgram.uniforms.uComplexity.value = complexity
      gridProgram.uniforms.uPulseWave.value = pulse
      gridProgram.uniforms.uAlpha.value = tailFade

      highwaysProgram.uniforms.uTime.value = timeSec
      highwaysProgram.uniforms.uComplexity.value = complexity
      highwaysProgram.uniforms.uActiveProject.value = activeProjSmooth
      highwaysProgram.uniforms.uPulseWave.value = pulse
      highwaysProgram.uniforms.uAlpha.value = tailFade

      particlesProgram.uniforms.uTime.value = timeSec
      particlesProgram.uniforms.uComplexity.value = complexity
      particlesProgram.uniforms.uPulseWave.value = pulse
      particlesProgram.uniforms.uAlpha.value = tailFade

      renderer.render({ scene, camera, sort: false, frustumCull: false })

      if (
        !reducedMotion ||
        Math.abs(latestScrollY - lastRenderedScrollY) > 0.25 ||
        Math.abs(targetDiveProgress - diveProgress) > 0.0006 ||
        Math.abs(targetComplexity - complexity) > 0.001 ||
        Math.abs(activeProjectRef.current - activeProjSmooth) > 0.002 ||
        pulseWaveRef.current > 0.002
      ) {
        raf = window.requestAnimationFrame(render)
      }
    }

    wakeRenderRef.current = () => {
      if (visible && !raf) {
        lastNow = performance.now()
        raf = window.requestAnimationFrame(render)
      }
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible && !raf) {
          resize()
          lastNow = performance.now()
          raf = window.requestAnimationFrame(render)
        } else if (!visible && raf) {
          window.cancelAnimationFrame(raf)
          raf = 0
        }
      },
      { rootMargin: '200px 0px' },
    )

    const ro = new ResizeObserver(() => {
      resize()
      if (visible && reducedMotion) render(performance.now())
    })

    resize()
    io.observe(stage)
    ro.observe(container)
    ro.observe(stage)
    if (horizonRefLatest.current?.current) {
      ro.observe(horizonRefLatest.current.current)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    lastNow = performance.now()
    raf = window.requestAnimationFrame(render)

    return () => {
      wakeRenderRef.current = null
      visible = false
      if (raf) window.cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      if (gl.canvas.parentElement === container) container.removeChild(gl.canvas)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [stageRef])

  return (
    <div className="work-stage-sticky" aria-hidden="true">
      <div className="work-stage-shader" ref={containerRef} />
      <div className="work-stage-veil" />
    </div>
  )
}
