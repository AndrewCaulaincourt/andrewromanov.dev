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

type HubDef = {
  pos: Vec3
  radius: number
  ringIdx: number
  slotIdx: number
  subTopic: number
  isMajor: boolean
  tier: number
}

type EdgeDef = {
  from: number
  to: number
  lift: Vec3
  phase: number
  primary: boolean
  tier: number
}

const CAMERA_FOV = 44
const TUNNEL_START_CAM_Z = 1.6
const TUNNEL_END_CAM_Z = -29.0

// Allocation-free tunnel centerline evaluation for the 60/120fps render loop
function writeTunnelAxis(out: Vec3, z: number) {
  out[0] = Math.sin(z * 0.115) * 0.86 + Math.cos(z * 0.052) * 0.26
  out[1] = Math.cos(z * 0.092) * 0.52 - 0.06
  out[2] = z
}

function tunnelAxis(z: number): Vec3 {
  const out: Vec3 = [0, 0, 0]
  writeTunnelAxis(out, z)
  return out
}

function tunnelWallPoint(z: number, theta: number, radius: number): Vec3 {
  const c = tunnelAxis(z)
  return [
    c[0] + Math.cos(theta) * radius * 1.24,
    c[1] + Math.sin(theta) * radius * 0.86,
    c[2],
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

// Build 16 Helical Rings of Faceted Titanium Hubs spiraling all the way down the tunnel (z = -1.8 down to -52.8)
function generateTunnelHubsAndMacroEdges() {
  const hubs: HubDef[] = []
  const edges: EdgeDef[] = []
  const ringHubIndices: number[][] = []

  const ringCount = 16
  for (let r = 0; r < ringCount; r += 1) {
    const z = -1.8 - r * 3.4
    const slots = r < 3 ? 4 : 5
    const twist = r * 0.58
    const ringIndices: number[] = []
    const baseTier = r <= 2 ? 0.0 : Math.min(0.76, (r - 2) * 0.058)

    for (let s = 0; s < slots; s += 1) {
      const theta = twist + (s / slots) * Math.PI * 2
      const radialWave = 2.52 + ((r + s) % 2) * 0.34
      const pos = tunnelWallPoint(z, theta, radialWave)
      const isMajor = (s % 2 === 0) || r < 2
      const radius = isMajor ? 0.184 : 0.124

      ringIndices.push(hubs.length)
      hubs.push({
        pos,
        radius,
        ringIdx: r,
        slotIdx: s,
        subTopic: s % 3,
        isMajor,
        tier: baseTier,
      })
    }
    ringHubIndices.push(ringIndices)
  }

  // 1. Full 360° Circumferential Ring Arches curving around tunnel walls on every ring down to page bottom
  for (let r = 0; r < ringCount; r += 1) {
    const ring = ringHubIndices[r]
    const n = ring.length
    for (let s = 0; s < n; s += 1) {
      const iA = ring[s]
      const iB = ring[(s + 1) % n]
      const a = hubs[iA].pos
      const b = hubs[iB].pos
      const center = tunnelAxis(a[2])
      const outDir = normalize3([
        (a[0] + b[0]) * 0.5 - center[0],
        (a[1] + b[1]) * 0.5 - center[1],
        0,
      ])

      edges.push({
        from: iA,
        to: iB,
        lift: [outDir[0] * 0.60, outDir[1] * 0.50, -0.18],
        phase: ((r * 0.23 + s * 0.17) % 1),
        primary: s % 2 === 0,
        tier: hubs[iA].tier,
      })
    }
  }

  // 2. Uninterrupted Longitudinal & Helical Axon Highways all the way to z = -52.8 (no early cutoff!)
  for (let r = 0; r < ringCount - 1; r += 1) {
    const ringA = ringHubIndices[r]
    const ringB = ringHubIndices[r + 1]
    for (let s = 0; s < ringA.length; s += 1) {
      const iA = ringA[s]
      const iB = ringB[s % ringB.length]
      const a = hubs[iA].pos
      const b = hubs[iB].pos
      const center = tunnelAxis((a[2] + b[2]) * 0.5)
      const outDir = normalize3([
        (a[0] + b[0]) * 0.5 - center[0],
        (a[1] + b[1]) * 0.5 - center[1],
        0,
      ])

      edges.push({
        from: iA,
        to: iB,
        lift: [outDir[0] * 0.34, outDir[1] * 0.28, 0.0],
        phase: ((r * 0.31 + s * 0.29) % 1),
        primary: true,
        tier: Math.max(0, hubs[iB].tier - 0.06),
      })

      // Helical cross-synapse braces in deeper sections so complexity builds all the way to the bottom
      if (r >= 3 && s % 2 === 0) {
        const iDiag = ringB[(s + 1) % ringB.length]
        const dPos = hubs[iDiag].pos
        const diagCenter = tunnelAxis((a[2] + dPos[2]) * 0.5)
        const diagOut = normalize3([
          (a[0] + dPos[0]) * 0.5 - diagCenter[0],
          (a[1] + dPos[1]) * 0.5 - diagCenter[1],
          0,
        ])
        edges.push({
          from: iA,
          to: iDiag,
          lift: [diagOut[0] * 0.44, diagOut[1] * 0.36, 0.0],
          phase: ((r * 0.19 + s * 0.41 + 0.35) % 1),
          primary: false,
          tier: hubs[iDiag].tier,
        })
      }
    }
  }

  return { hubs, edges }
}

/* ============================================================================
   SHADERS — ZERO-STALL TBDR-FRIENDLY PIPELINE (NO UNNECESSARY DISCARDS)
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

const hubVertex = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute vec3 aHubMeta;
attribute vec3 aFacetCenter;
attribute vec4 aFacetDrift;

uniform mat3 normalMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
${VERTEX_HORIZON_ARC_GLSL}

varying vec3 vNormal;
varying vec3 vViewPos;
varying vec3 vHubMeta;
varying float vShatter;

vec3 rotateAroundAxis(vec3 v, vec3 axis, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
}

void main() {
  vec4 centerClip = projectionMatrix * (modelViewMatrix * vec4(aFacetCenter, 1.0));
  float arcDist = evalClipArcDist(centerClip);

  float rawShatter = 1.0 - smoothstep(0.10, 0.44, arcDist);
  float fSeed = aFacetDrift.w;
  float s = clamp((rawShatter - fSeed * 0.20) / 0.80, 0.0, 1.0);
  float shardScale = 1.0 - smoothstep(0.20, 0.96, s);

  if (shardScale <= 0.006) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    vNormal = vec3(0.0, 0.0, 1.0);
    vViewPos = vec3(0.0, 0.0, -5.0);
    vHubMeta = aHubMeta;
    vShatter = 1.0;
    return;
  }

  vec3 localV = (position - aFacetCenter) * shardScale;
  vec3 localN = normal;

  if (s > 0.002) {
    vec3 spinAxis = normalize(vec3(aFacetDrift.y - 0.15, -aFacetDrift.x, fSeed - 0.5));
    float spinAngle = s * (2.2 + fSeed * 2.5);
    localV = rotateAroundAxis(localV, spinAxis, spinAngle);
    localN = rotateAroundAxis(localN, spinAxis, spinAngle);
  }

  vec3 worldPos = aFacetCenter + localV + aFacetDrift.xyz * (pow(s, 1.25) * 0.68);
  vec4 mv = modelViewMatrix * vec4(worldPos, 1.0);
  vViewPos = mv.xyz;
  vNormal = normalize(normalMatrix * localN);
  vHubMeta = aHubMeta;
  vShatter = s;
  gl_Position = projectionMatrix * mv;
}
`

const hubFragment = `
precision highp float;
uniform vec2 uPointer;
uniform float uActiveFolio;
uniform float uPulseWave;
uniform float uAlpha;
${HORIZON_CLEARANCE_GLSL}

varying vec3 vNormal;
varying vec3 vViewPos;
varying vec3 vHubMeta;
varying float vShatter;

float ign(vec2 p) {
  vec3 m = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(m.z * fract(dot(p, m.xy)));
}

void main() {
  vec3 spaceBlack = vec3(0.0196, 0.0196, 0.0275);
  float horizonClear = evalHorizonClearance();
  if (horizonClear <= 0.002) {
    gl_FragColor = vec4(spaceBlack, 1.0);
    return;
  }

  vec3 satinTitanium = vec3(0.56, 0.62, 0.76);
  vec3 flagOrange = vec3(1.0, 0.333, 0.102);
  vec3 emberHot = vec3(1.0, 0.86, 0.72);

  vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal);
  vec3 V = normalize(-vViewPos);
  float NoV = clamp(dot(N, V), 0.001, 1.0);
  float fresnel = pow(1.0 - NoV, 2.8);

  vec3 keyDir = normalize(vec3(-0.50 + uPointer.x * 0.16, 0.74, 0.68));
  vec3 fillDir = normalize(vec3(0.68, -0.48, 0.45));
  vec3 rimDir = normalize(vec3(0.45, -0.65, -0.35));

  float diffKey = max(dot(N, keyDir), 0.0);
  float diffFill = max(dot(N, fillDir), 0.0);
  float diffRim = max(dot(N, rimDir), 0.0);
  float specKey = pow(max(dot(N, normalize(keyDir + V)), 0.0), 26.0);

  float topicFocus = exp(-abs(vHubMeta.y - uActiveFolio) * 1.4);
  float energy = clamp(0.54 + topicFocus * 0.22 + uPulseWave * 0.30, 0.0, 1.12);

  vec3 col = vec3(0.018, 0.021, 0.032);
  col += vec3(0.055, 0.064, 0.088) * diffKey;
  col += vec3(0.028, 0.034, 0.048) * diffFill;
  col += satinTitanium * specKey * 0.36;
  col += satinTitanium * fresnel * 0.28;
  col += flagOrange * (fresnel * (0.44 + 0.60 * energy) + diffRim * 0.24 * energy);

  // Incandescent ember heat as shards fracture and crumble into dust
  float ember = smoothstep(0.06, 0.72, vShatter);
  col += mix(flagOrange, emberHot, ember * 0.55) * ember * (0.38 + fresnel * 0.65);

  float dist = length(vViewPos);
  float nearFade = smoothstep(0.9, 2.2, dist);
  float farFog = smoothstep(33.0, 4.8, dist);
  vec3 finalCol = mix(spaceBlack, col, nearFade * farFog * uAlpha * horizonClear);
  finalCol += (ign(gl_FragCoord.xy) - 0.5) / 255.0;

  gl_FragColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
}
`

const infiniteWebVertex = `
precision highp float;
attribute vec3 position;
attribute vec4 aWebMeta; // x = uAlong, y = phaseSeed, z = revealThreshold, w = kind

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uComplexity;
${VERTEX_HORIZON_ARC_GLSL}

varying float vDist;
varying vec3 vMeta; // x = uAlong, y = phase, z = kind
varying float vVis;
varying float vBreak;

void main() {
  vec4 baseClip = projectionMatrix * (modelViewMatrix * vec4(position, 1.0));
  float arcDist = evalClipArcDist(baseClip);
  float wBreak = 1.0 - smoothstep(0.08, 0.46, arcDist);

  float phase = aWebMeta.y;
  float uAlong = aWebMeta.x;
  vec3 snapDrift = vec3(
    sin(phase * 37.0 + uAlong * 5.2),
    0.42 + 0.35 * cos(phase * 19.0),
    cos(phase * 29.0 - uAlong * 4.1)
  ) * (wBreak * wBreak * 0.38);

  vec4 mv = modelViewMatrix * vec4(position + snapDrift, 1.0);
  float dist = length(mv.xyz);
  vDist = dist;
  vMeta = vec3(uAlong, phase, aWebMeta.w);
  vBreak = wBreak;

  float threshold = aWebMeta.z;
  float unfold = threshold <= 0.001
    ? 1.0
    : smoothstep(threshold - 0.18, threshold + 0.18, uComplexity);
  float envFade = smoothstep(0.85, 2.15, dist) * smoothstep(35.0, 4.2, dist);
  vVis = unfold * envFade;

  gl_Position = projectionMatrix * mv;
}
`

const infiniteWebFragment = `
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

  // Progressive snapping & fragmentation of connections as they approach the orange arc
  float cellSnap = fract(sin(floor(uAlong * 6.0 + phase * 17.0) * 78.233) * 43758.5453);
  float snapThresh = 0.12 + cellSnap * 0.62;
  float snapAlive = 1.0 - smoothstep(snapThresh, snapThresh + 0.22, vBreak);
  if (snapAlive <= 0.004) {
    gl_FragColor = vec4(0.0);
    return;
  }
  float snapSpark = smoothstep(snapThresh - 0.16, snapThresh + 0.04, vBreak) * snapAlive;

  vec3 coolSlate = vec3(0.46, 0.55, 0.74);
  vec3 deepCobalt = vec3(0.32, 0.41, 0.60);
  vec3 flagOrange = vec3(1.0, 0.333, 0.102);
  vec3 warmPlatinum = vec3(1.0, 0.86, 0.76);

  if (kind > 1.5) {
    vec3 cageCol = mix(coolSlate, mix(flagOrange, warmPlatinum, snapSpark * 0.5), 0.42 + uPulseWave * 0.24 + snapSpark * 0.55);
    gl_FragColor = vec4(cageCol, clamp((0.35 + snapSpark * 0.35) * snapAlive * vVis * uAlpha * horizonClear, 0.0, 0.90));
    return;
  }

  const float glintSpeed = 0.15;
  float head = fract(uTime * glintSpeed + phase);
  float d = uAlong - head;
  float microGlint = (d <= 0.0 && d > -0.30) ? exp(d * 12.0) : exp(-abs(d) * 38.0);

  float isDendrite = step(0.5, kind);
  float baseAlpha = mix(0.13, 0.24, isDendrite) + snapSpark * 0.28;
  float glintAlpha = microGlint * mix(0.18, 0.30, isDendrite);

  vec3 wireBase = mix(deepCobalt, coolSlate, isDendrite);
  vec3 col = mix(
    wireBase,
    mix(flagOrange, warmPlatinum, 0.28 + snapSpark * 0.35),
    clamp(microGlint * 0.84 + isDendrite * 0.18 + uPulseWave * 0.20 + snapSpark * 0.78, 0.0, 0.96)
  );

  gl_FragColor = vec4(col, clamp((baseAlpha + glintAlpha) * snapAlive * vVis * uAlpha * horizonClear, 0.0, 0.90));
}
`

const synapseVertex = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute vec4 aTubeMeta; // x = u, y = phase, z = isSheath, w = revealTier

uniform mat3 normalMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uComplexity;
${VERTEX_HORIZON_ARC_GLSL}

varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec3 vTubeMeta; // x = u, y = phase, z = isSheath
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
  vBreak = tBreak;

  float tier = aTubeMeta.w;
  float unfold = tier <= 0.001
    ? 1.0
    : smoothstep(tier - 0.18, tier + 0.18, uComplexity);
  float dist = length(mv.xyz);
  vVis = unfold * smoothstep(0.90, 2.25, dist) * smoothstep(33.0, 4.4, dist);

  gl_Position = projectionMatrix * mv;
}
`

const synapseFragment = `
precision highp float;
uniform float uTime;
uniform float uPulseWave;
uniform float uAlpha;
${HORIZON_CLEARANCE_GLSL}

varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec3 vTubeMeta;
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

  const float speed = 0.19;
  float headFwd = fract(uTime * speed + phase);
  float dFwd = u - headFwd;
  float cometFwd = (dFwd <= 0.0 && dFwd > -0.34) ? exp(dFwd * 11.5) : exp(-abs(dFwd) * 42.0);

  float headRev = 1.0 - fract(uTime * (speed * 0.76) + phase + 0.47);
  float dRev = headRev - u;
  float cometRev = ((dRev <= 0.0 && dRev > -0.26) ? exp(dRev * 14.0) : exp(-abs(dRev) * 44.0)) * 0.60;

  float surge = 0.0;
  if (uPulseWave > 0.005) {
    float sPos = 1.0 - uPulseWave;
    surge = exp(-abs(u - sPos) * 7.0) * uPulseWave * 0.72;
  }

  float energy = cometFwd + cometRev + surge + sparkRim * 1.25;
  float endCapFade = smoothstep(0.0, 0.04, u) * smoothstep(1.0, 0.96, u);

  vec3 coolWire = vec3(0.42, 0.50, 0.66);
  vec3 flagOrange = vec3(1.0, 0.333, 0.102);
  vec3 hotCore = vec3(1.0, 0.89, 0.80);

  vec3 baseWire = coolWire * mix(0.21, 0.055, isSheath) * 0.88;
  vec3 photonCol = mix(flagOrange, hotCore, clamp(energy * (1.0 - isSheath * 0.55) * 0.68, 0.0, 0.88)) *
    energy * mix(1.02, 0.32, isSheath);

  float gain = 0.90 * cyl * endCapFade * breakFade * vVis * uAlpha * horizonClear;
  gl_FragColor = vec4((baseWire + photonCol) * gain, 1.0);
}
`

const particlesVertex = `
precision highp float;
attribute vec3 position;
attribute vec4 aParticleMeta; // x = size, y = revealThreshold, z = kind, w = seed
attribute vec4 aDustDir;      // xyz = burst velocity, w = hubRadius (for kind == 3.0)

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
    // Dormant Shatter-Dust Motes: only awaken & billow outward when their parent Sphere shatters near the orange arc!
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
    // Core Hub Beacon: flares briefly as the sphere cracks, then yields to the dust cloud
    vec4 hubClip = projectionMatrix * (modelViewMatrix * vec4(position, 1.0));
    float arcDist = evalClipArcDist(hubClip);
    float shatter = 1.0 - smoothstep(0.10, 0.44, arcDist);
    shatterVis = 1.0 - smoothstep(0.18, 0.62, shatter);
    sizeScale = 1.0 + smoothstep(0.0, 0.30, shatter) * 0.28;
  } else if (kind < 0.5) {
    float driftT = uTime * 0.28;
    pos.x += sin(driftT + seed * 19.0) * 0.05;
    pos.y += cos(driftT * 0.85 + seed * 23.0) * 0.05;
    pos.z += sin(driftT * 0.72 + seed * 13.0) * 0.045;
  }

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  float dist = max(1.0, -mv.z);

  float unfold = threshold <= 0.001
    ? 1.0
    : smoothstep(threshold - 0.18, threshold + 0.18, uComplexity);
  float depthFade = smoothstep(1.1, 2.4, dist) * smoothstep(35.0, 4.2, dist);

  vKind = kind;
  vVis = unfold * depthFade * shatterVis;
  vTwinkle = 0.85 + 0.15 * sin(uTime * 1.5 + seed * 41.0);
  vSeed = seed;

  if (vVis <= 0.004) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    return;
  }

  float pulseBoost = (kind > 1.5 && kind < 2.5) ? (1.10 + uPulseWave * 0.20) : 1.0;
  gl_Position = projectionMatrix * mv;
  gl_PointSize = min(38.0, aParticleMeta.x * sizeScale * pulseBoost * uDpr * (7.2 / max(2.4, dist)));
}
`

const particlesFragment = `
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
    // Shattered Sphere Dust: incandescent ember-to-titanium fine dust cloud
    float core = exp(-r * 7.2);
    float halo = 1.0 - smoothstep(0.06, 0.48, r);
    float emberMix = fract(vSeed * 17.31);
    vec3 dustCol = mix(platinum * 0.92, mix(flagOrange, hotWhite, 0.46), smoothstep(0.22, 0.78, emberMix));
    float intensity = (core * 1.15 + halo * 0.34) * vTwinkle * circleMask * vVis * effAlpha;
    gl_FragColor = vec4(dustCol * intensity, 1.0);
    return;
  }

  if (vKind > 1.5) {
    float core = exp(-r * 6.8);
    float ring = exp(-abs(r - 0.34) * 24.0) * 0.38;
    vec3 col = mix(flagOrange, hotWhite, clamp(core * 0.85, 0.0, 1.0));
    float intensity = (core * 1.02 + ring) * (0.94 + 0.20 * uPulseWave) * circleMask * vVis * effAlpha;
    gl_FragColor = vec4(col * intensity, 1.0);
    return;
  }

  if (vKind > 0.5) {
    float core = 1.0 - smoothstep(0.04, 0.24, r);
    float halo = 1.0 - smoothstep(0.08, 0.48, r);
    float warmMix = step(0.54, fract(vSeed * 11.73));
    vec3 nodeCol = mix(platinum * 0.88, mix(flagOrange, hotWhite, 0.42), warmMix);
    float intensity = (core * 0.90 + halo * 0.28) * vTwinkle * circleMask * vVis * effAlpha;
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
   PROCEDURAL 3D SYNAPTIC TUNNEL GEOMETRY BUILDERS
   ============================================================================ */

function createSubdividedIcosahedronTemplate() {
  const t = (1 + Math.sqrt(5)) / 2
  const rawVerts: Vec3[] = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map((v) => normalize3(v as Vec3))

  const baseFaces: Array<[number, number, number]> = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ]

  const midPoint = (a: Vec3, b: Vec3): Vec3 =>
    normalize3([(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5])

  const faces: Array<[Vec3, Vec3, Vec3]> = []
  baseFaces.forEach(([ia, ib, ic]) => {
    const a = rawVerts[ia]
    const b = rawVerts[ib]
    const c = rawVerts[ic]
    const ab = midPoint(a, b)
    const bc = midPoint(b, c)
    const ca = midPoint(c, a)
    faces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca])
  })

  const edgeSet = new Set<string>()
  const wireEdges: Array<[Vec3, Vec3]> = []
  baseFaces.forEach(([ia, ib, ic]) => {
    const pairs: Array<[number, number]> = [
      [ia, ib],
      [ib, ic],
      [ic, ia],
    ]
    pairs.forEach(([u, v]) => {
      const key = u < v ? `${u}_${v}` : `${v}_${u}`
      if (!edgeSet.has(key)) {
        edgeSet.add(key)
        wireEdges.push([rawVerts[u], rawVerts[v]])
      }
    })
  })

  return { faces, wireEdges }
}

function rotateSample(v: Vec3, seed: number): Vec3 {
  const ay = seed * 2.17
  const ax = seed * 1.31
  const cy = Math.cos(ay)
  const sy = Math.sin(ay)
  const cx = Math.cos(ax)
  const sx = Math.sin(ax)

  const x1 = v[0] * cy - v[2] * sy
  const z1 = v[0] * sy + v[2] * cy
  const y2 = v[1] * cx - z1 * sx
  const z2 = v[1] * sx + z1 * cx
  return [x1, y2, z2]
}

function buildBatchedHubsGeometry(gl: OGLRenderingContext, hubs: HubDef[]) {
  const { faces } = createSubdividedIcosahedronTemplate()
  const positions: number[] = []
  const normals: number[] = []
  const metas: number[] = []
  const facetCenters: number[] = []
  const facetDrifts: number[] = []

  let shardRng = 27182818
  const nextRand = () => {
    shardRng = (shardRng * 1664525 + 1013904223) >>> 0
    return shardRng / 4294967296
  }

  hubs.forEach((hub, hIdx) => {
    const r = hub.radius
    const axisC = tunnelAxis(hub.pos[2])
    const radialFromTunnel = normalize3([
      hub.pos[0] - axisC[0],
      hub.pos[1] - axisC[1],
      0,
    ])

    faces.forEach(([va, vb, vc]) => {
      const a = rotateSample(va, hIdx + 1)
      const b = rotateSample(vb, hIdx + 1)
      const c = rotateSample(vc, hIdx + 1)

      const ab: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
      const ac: Vec3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
      const fn = normalize3(cross3(ab, ac))

      const fcx = hub.pos[0] + ((a[0] + b[0] + c[0]) / 3) * r
      const fcy = hub.pos[1] + ((a[1] + b[1] + c[1]) / 3) * r
      const fcz = hub.pos[2] + ((a[2] + b[2] + c[2]) / 3) * r

      const fSeed = nextRand()
      const spread = 0.42 + nextRand() * 0.55
      const dx = (fn[0] * 0.78 + radialFromTunnel[0] * 0.26 + (nextRand() - 0.5) * 0.35) * spread
      const dy = (fn[1] * 0.72 + 0.28 + nextRand() * 0.26) * spread
      const dz = (fn[2] * 0.75 + (nextRand() - 0.5) * 0.30) * spread

      const verts = [a, b, c]
      verts.forEach((v) => {
        positions.push(hub.pos[0] + v[0] * r, hub.pos[1] + v[1] * r, hub.pos[2] + v[2] * r)
        normals.push(fn[0], fn[1], fn[2])
        metas.push(hub.tier, hub.subTopic, hub.isMajor ? 1.0 : 0.0)
        facetCenters.push(fcx, fcy, fcz)
        facetDrifts.push(dx, dy, dz, fSeed)
      })
    })
  })

  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(positions) },
    normal: { size: 3, data: new Float32Array(normals) },
    aHubMeta: { size: 3, data: new Float32Array(metas) },
    aFacetCenter: { size: 3, data: new Float32Array(facetCenters) },
    aFacetDrift: { size: 4, data: new Float32Array(facetDrifts) },
  })
}

function buildSynapseTubesGeometry(gl: OGLRenderingContext, hubs: HubDef[], edges: EdgeDef[]) {
  const positions: number[] = []
  const normals: number[] = []
  const metas: number[] = []
  const indices: number[] = []

  const segsAlong = 20
  const radialSides = 5
  let vertexOffset = 0

  const appendBezierTube = (
    p0: Vec3,
    p1: Vec3,
    p2: Vec3,
    tubeRadius: number,
    phase: number,
    isSheath: number,
    tier: number,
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

      const taper = 0.55 + 0.45 * Math.sin(Math.PI * u)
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

  edges.forEach((edge) => {
    const a = hubs[edge.from].pos
    const b = hubs[edge.to].pos
    const ctrl: Vec3 = [
      (a[0] + b[0]) * 0.5 + edge.lift[0],
      (a[1] + b[1]) * 0.5 + edge.lift[1],
      (a[2] + b[2]) * 0.5 + edge.lift[2],
    ]
    const coreR = edge.primary ? 0.011 : 0.0075
    const sheathR = edge.primary ? 0.030 : 0.019
    appendBezierTube(a, ctrl, b, coreR, edge.phase, 0.0, edge.tier)
    appendBezierTube(a, ctrl, b, sheathR, edge.phase, 1.0, edge.tier)
  })

  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(positions) },
    normal: { size: 3, data: new Float32Array(normals) },
    aTubeMeta: { size: 4, data: new Float32Array(metas) },
    index: { data: vertexOffset > 65535 ? new Uint32Array(indices) : new Uint16Array(indices) },
  })
}

function buildTunnelWebAndParticles(gl: OGLRenderingContext, hubs: HubDef[]) {
  const { wireEdges } = createSubdividedIcosahedronTemplate()

  const linePositions: number[] = []
  const lineMetas: number[] = []

  const pointPositions: number[] = []
  const pointMetas: number[] = []
  const pointDustDirs: number[] = []

  let rngState = 31415926
  const rand = () => {
    rngState = (rngState * 1664525 + 1013904223) >>> 0
    return rngState / 4294967296
  }

  // 1. Geodesic outer cages, core beacons & 46 Shatter-Dust Motes per Hub
  hubs.forEach((hub, hIdx) => {
    pointPositions.push(hub.pos[0], hub.pos[1], hub.pos[2])
    pointMetas.push(hub.isMajor ? 18.0 : 12.0, hub.tier, 2.0, hIdx * 0.37)
    pointDustDirs.push(0, 0, 0, 0)

    const dustCount = hub.isMajor ? 48 : 34
    for (let d = 0; d < dustCount; d += 1) {
      const u = rand() * 2 - 1
      const phi = rand() * Math.PI * 2
      const sinT = Math.sqrt(Math.max(0, 1 - u * u))
      const speed = 0.38 + Math.pow(rand(), 0.7) * 0.92
      const vx = Math.cos(phi) * sinT * speed
      const vy = (u * 0.72 + 0.34 + rand() * 0.28) * speed
      const vz = Math.sin(phi) * sinT * speed

      pointPositions.push(hub.pos[0], hub.pos[1], hub.pos[2])
      pointMetas.push(1.8 + Math.pow(rand(), 1.6) * 3.4, hub.tier, 3.0, rand())
      pointDustDirs.push(vx, vy, vz, hub.radius)
    }

    if (!hub.isMajor) return
    const cageR = hub.radius * 1.38
    wireEdges.forEach(([va, vb], eIdx) => {
      const a = rotateSample(va, hIdx * 1.7 + 0.5)
      const b = rotateSample(vb, hIdx * 1.7 + 0.5)
      linePositions.push(
        hub.pos[0] + a[0] * cageR,
        hub.pos[1] + a[1] * cageR,
        hub.pos[2] + a[2] * cageR,
        hub.pos[0] + b[0] * cageR,
        hub.pos[1] + b[1] * cageR,
        hub.pos[2] + b[2] * cageR,
      )
      const ph = ((eIdx * 0.13 + hIdx * 0.21) % 1)
      lineMetas.push(0.0, ph, hub.tier, 2.0, 1.0, ph, hub.tier, 2.0)
    })
  })

  // 2. 1,650 Uniformly Distributed Coaxial Tunnel-Wall Relay Nodes spanning z in [+1.0 .. -55.0]
  type TunnelRelay = {
    pos: Vec3
    depthU: number
    theta: number
    revealTier: number
  }
  const relays: TunnelRelay[] = []

  for (let i = 0; i < 1650; i += 1) {
    const depthU = rand()
    const z = 1.0 - depthU * 56.0
    const theta = rand() * Math.PI * 2

    const shellPick = rand()
    let rad: number
    if (shellPick < 0.46) {
      rad = 2.25 + rand() * 0.68
    } else if (shellPick < 0.82) {
      rad = 3.00 + rand() * 1.15
    } else {
      rad = 4.20 + rand() * 1.65
    }

    const pos = tunnelWallPoint(z, theta, rad)
    const baseSkeleton = rand() < 0.30
    const revealTier = baseSkeleton
      ? 0.0
      : Math.min(0.86, Math.max(0.03, depthU * 0.68 + rand() * 0.22 - 0.04))

    relays.push({ pos, depthU, theta, revealTier })

    pointPositions.push(pos[0], pos[1], pos[2])
    pointMetas.push(2.5 + rand() * 2.1, revealTier, 1.0, rand())
    pointDustDirs.push(0, 0, 0, 0)
  }

  // 3. Curved Helical & Circumferential Dendritic Ribs around EVERY Hub all the way to z = -52.8
  const ribSegs = 7

  hubs.forEach((hub, hIdx) => {
    const targetBranches = 5 + Math.min(2, Math.floor(hub.ringIdx * 0.25))
    const candidates: Array<{ idx: number; dist: number }> = []

    for (let r = 0; r < relays.length; r += 1) {
      const rp = relays[r].pos
      if (Math.abs(rp[2] - hub.pos[2]) > 3.4) continue
      const d = Math.hypot(rp[0] - hub.pos[0], rp[1] - hub.pos[1], rp[2] - hub.pos[2])
      if (d > 0.65 && d < 3.55) {
        candidates.push({ idx: r, dist: d })
      }
    }
    candidates.sort((a, b) => a.dist - b.dist)

    const limit = Math.min(targetBranches, candidates.length)
    for (let k = 0; k < limit; k += 1) {
      const rel = relays[candidates[k].idx]
      const a = hub.pos
      const b = rel.pos
      const midZ = (a[2] + b[2]) * 0.5
      const axisC = tunnelAxis(midZ)
      const radialOut = normalize3([
        (a[0] + b[0]) * 0.5 - axisC[0],
        (a[1] + b[1]) * 0.5 - axisC[1],
        0,
      ])

      const ctrl: Vec3 = [
        (a[0] + b[0]) * 0.5 + radialOut[0] * (0.35 + rand() * 0.45),
        (a[1] + b[1]) * 0.5 + radialOut[1] * (0.30 + rand() * 0.40),
        midZ + (rand() - 0.5) * 0.55,
      ]
      const phase = ((hIdx * 0.19 + k * 0.31 + rand() * 0.2) % 1)
      const tier = Math.max(rel.revealTier, hub.tier)

      let prevPt = a
      for (let s = 1; s <= ribSegs; s += 1) {
        const u0 = (s - 1) / ribSegs
        const u1 = s / ribSegs
        const nextPt = evalQuadBezier(a, ctrl, b, u1)
        linePositions.push(prevPt[0], prevPt[1], prevPt[2], nextPt[0], nextPt[1], nextPt[2])
        lineMetas.push(u0, phase, tier, 1.0, u1, phase, tier, 1.0)
        prevPt = nextPt
      }
    }
  })

  // 4. Dense k-Nearest-Neighbor 360° Tunnel-Wall Triangulation (~3,800 synaptic filaments!)
  const connectedPairs = new Set<number>()

  for (let i = 0; i < relays.length; i += 1) {
    const ni = relays[i]
    const pA = ni.pos
    const kTarget = 3 + Math.floor(ni.depthU * 3.5)

    const bestIdx: number[] = []
    const bestDistSq: number[] = []

    for (let j = 0; j < relays.length; j += 1) {
      if (i === j) continue
      const nj = relays[j]
      const pB = nj.pos
      const dz = pB[2] - pA[2]
      if (Math.abs(dz) > 3.6) continue

      let dTheta = Math.abs(nj.theta - ni.theta)
      if (dTheta > Math.PI) dTheta = Math.PI * 2 - dTheta
      if (dTheta > 1.32) continue

      const dx = pB[0] - pA[0]
      const dy = pB[1] - pA[1]
      const d2 = dx * dx + dy * dy + dz * dz
      if (d2 < 0.24 || d2 > 11.8) continue

      if (bestIdx.length < kTarget) {
        bestIdx.push(j)
        bestDistSq.push(d2)
      } else {
        let worstSlot = 0
        for (let m = 1; m < bestDistSq.length; m += 1) {
          if (bestDistSq[m] > bestDistSq[worstSlot]) worstSlot = m
        }
        if (d2 < bestDistSq[worstSlot]) {
          bestIdx[worstSlot] = j
          bestDistSq[worstSlot] = d2
        }
      }
    }

    for (let m = 0; m < bestIdx.length; m += 1) {
      const j = bestIdx[m]
      const pairKey = i < j ? i * 2048 + j : j * 2048 + i
      if (connectedPairs.has(pairKey)) continue
      connectedPairs.add(pairKey)

      const nj = relays[j]
      const pB = nj.pos
      const tier = Math.max(ni.revealTier, nj.revealTier)
      const phase = rand()

      linePositions.push(pA[0], pA[1], pA[2], pB[0], pB[1], pB[2])
      lineMetas.push(0.0, phase, tier, 0.0, 1.0, phase, tier, 0.0)
    }
  }

  // 5. 2,100 Subtle Atmospheric Tunnel Micro-Particles
  for (let i = 0; i < 2100; i += 1) {
    const depthU = rand()
    const z = 1.2 - depthU * 56.0
    const theta = rand() * Math.PI * 2
    const rad = 2.15 + Math.pow(rand(), 0.75) * 4.4
    const pos = tunnelWallPoint(z, theta, rad)

    const tier = rand() < 0.42 ? 0.0 : Math.min(0.86, depthU * 0.72 + rand() * 0.16)
    pointPositions.push(pos[0], pos[1], pos[2])
    pointMetas.push(1.25 + Math.pow(rand(), 2.2) * 2.0, tier, 0.0, rand())
    pointDustDirs.push(0, 0, 0, 0)
  }

  const webGeometry = new Geometry(gl, {
    position: { size: 3, data: new Float32Array(linePositions) },
    aWebMeta: { size: 4, data: new Float32Array(lineMetas) },
  })

  const particlesGeometry = new Geometry(gl, {
    position: { size: 3, data: new Float32Array(pointPositions) },
    aParticleMeta: { size: 4, data: new Float32Array(pointMetas) },
    aDustDir: { size: 4, data: new Float32Array(pointDustDirs) },
  })

  return { webGeometry, particlesGeometry }
}

type JournalGraphStageShaderProps = {
  stageRef: RefObject<HTMLDivElement | null>
  horizonRef?: RefObject<HTMLElement | null>
  activeFolio: number
  pulseTrigger: number
}

export default function JournalGraphStageShader({
  stageRef,
  horizonRef,
  activeFolio,
  pulseTrigger,
}: JournalGraphStageShaderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const horizonRefLatest = useRef(horizonRef)
  horizonRefLatest.current = horizonRef
  const activeFolioRef = useRef<number>(activeFolio)
  const pulseWaveRef = useRef<number>(0)
  const wakeRenderRef = useRef<(() => void) | null>(null)

  activeFolioRef.current = activeFolio

  useEffect(() => {
    if (pulseTrigger > 0) {
      pulseWaveRef.current = 1.0
      wakeRenderRef.current?.()
    }
  }, [pulseTrigger])

  useEffect(() => {
    wakeRenderRef.current?.()
  }, [activeFolio])

  useEffect(() => {
    const container = containerRef.current
    const stage = stageRef.current
    if (!container || !stage) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Balanced 1.5x Retina DPR keeps 1px lines razor-sharp while cutting GPU fill-rate load by >2.2x!
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const renderer = new Renderer({
      alpha: false,
      antialias: true,
      dpr,
      powerPreference: 'high-performance',
    })
    const gl = renderer.gl
    gl.clearColor(0.0196, 0.0196, 0.0275, 1) // #050507 Space Black
    container.appendChild(gl.canvas)

    const scene = new Transform()
    const camera = new Camera(gl, { fov: CAMERA_FOV, near: 0.30, far: 40 })

    const tunnelRoot = new Transform()
    tunnelRoot.setParent(scene)

    const pointerUniform = new Float32Array([0, 0])
    const horizonUniform = new Float32Array([600, 900, 99999, 0.001])

    const { hubs, edges } = generateTunnelHubsAndMacroEdges()

    // 1. Opaque Depth-Writing Polyhedral Hubs (Order 0 — double-sided when tumbling shards fracture!)
    const hubsGeo = buildBatchedHubsGeometry(gl, hubs)
    const hubsProgram = new Program(gl, {
      vertex: hubVertex,
      fragment: hubFragment,
      cullFace: false,
      depthTest: true,
      depthWrite: true,
      transparent: false,
      uniforms: {
        uPointer: { value: pointerUniform },
        uActiveFolio: { value: activeFolioRef.current },
        uPulseWave: { value: 0 },
        uAlpha: { value: 1 },
        uHorizon: { value: horizonUniform },
        uDpr: { value: dpr },
      },
    })
    const hubsMesh = new Mesh(gl, { geometry: hubsGeo, program: hubsProgram })
    hubsMesh.setParent(tunnelRoot)

    // 2. 360° Coaxial Tunnel Web & Ribs (Order 1)
    const { webGeometry, particlesGeometry } = buildTunnelWebAndParticles(gl, hubs)

    const webProgram = new Program(gl, {
      vertex: infiniteWebVertex,
      fragment: infiniteWebFragment,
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
    webProgram.setBlendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    const webMesh = new Mesh(gl, {
      geometry: webGeometry,
      program: webProgram,
      mode: gl.LINES,
    })
    webMesh.setParent(tunnelRoot)

    // 3. Swept 3D Quadratic-Bezier Tunnel Tubes (Order 2)
    const synapseGeo = buildSynapseTubesGeometry(gl, hubs, edges)
    const synapseProgram = new Program(gl, {
      vertex: synapseVertex,
      fragment: synapseFragment,
      cullFace: gl.BACK,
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
    synapseProgram.setBlendFunc(gl.ONE, gl.ONE)
    const synapseMesh = new Mesh(gl, { geometry: synapseGeo, program: synapseProgram })
    synapseMesh.setParent(tunnelRoot)

    // 4. Hub Beacons, Tunnel Lattice Nodes & Dust (Order 3)
    const particlesProgram = new Program(gl, {
      vertex: particlesVertex,
      fragment: particlesFragment,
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
    particlesMesh.setParent(tunnelRoot)

    // Pre-allocated scratch vectors -> ZERO heap allocations / GC pauses during scroll!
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
    let activeFolioSmooth = activeFolioRef.current
    let stageOffsetTop = 0
    let stageHeight = 3200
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

    // Measure DOM layout ONLY on resize — NEVER inside the 120Hz scroll listener!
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

    // Ultra-lightweight O(1) scroll update (reads only window.scrollY, zero forced layout!)
    const computeScrollTargets = () => {
      const vh = viewportHeight
      const sy = window.scrollY
      latestScrollY = sy
      const scrolledInStage = Math.max(0, sy - stageOffsetTop)
      const totalScrollable = Math.max(1, stageHeight - vh)

      targetDiveProgress = Math.max(0, Math.min(1, scrolledInStage / totalScrollable))
      targetComplexity = Math.max(0, Math.min(1, scrolledInStage / (totalScrollable * 0.72)))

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

      // Frame-rate-independent dt exponential smoothing (eliminates 60Hz/120Hz frame-jitter hiccups!)
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001))
      lastNow = now

      const kPointer = reducedMotion ? 1 : 1 - Math.exp(-4.2 * dt)
      const kDive = reducedMotion ? 1 : 1 - Math.exp(-5.4 * dt)
      const kComp = reducedMotion ? 1 : 1 - Math.exp(-3.8 * dt)
      const kTail = reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt)
      const kFolio = reducedMotion ? 1 : 1 - Math.exp(-5.0 * dt)

      pointer.x += (targetPointer.x - pointer.x) * kPointer
      pointer.y += (targetPointer.y - pointer.y) * kPointer
      diveProgress += (targetDiveProgress - diveProgress) * kDive
      complexity += (targetComplexity - complexity) * kComp
      tailFade += (targetTailFade - tailFade) * kTail
      activeFolioSmooth += (activeFolioRef.current - activeFolioSmooth) * kFolio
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
        TUNNEL_START_CAM_Z + (TUNNEL_END_CAM_Z - TUNNEL_START_CAM_Z) * diveProgress
      writeTunnelAxis(scratchCamAxis, camZ)
      writeTunnelAxis(scratchLookAxis, camZ - 7.2)

      const breatheX = Math.sin(timeSec * 0.22) * 0.07
      const breatheY = Math.cos(timeSec * 0.18) * 0.05
      const bank = Math.sin(camZ * 0.115) * 0.052 + pointer.x * 0.022

      camera.up.set(Math.sin(bank), Math.cos(bank), 0)
      camera.position.set(
        scratchCamAxis[0] + pointer.x * 0.32 + breatheX,
        scratchCamAxis[1] - pointer.y * 0.22 + breatheY,
        scratchCamAxis[2],
      )
      scratchLookTarget[0] = scratchLookAxis[0] + pointer.x * 0.45
      scratchLookTarget[1] = scratchLookAxis[1] - pointer.y * 0.32
      scratchLookTarget[2] = scratchLookAxis[2]
      camera.lookAt(scratchLookTarget)

      hubsProgram.uniforms.uActiveFolio.value = activeFolioSmooth
      hubsProgram.uniforms.uPulseWave.value = pulse
      hubsProgram.uniforms.uAlpha.value = tailFade

      webProgram.uniforms.uTime.value = timeSec
      webProgram.uniforms.uComplexity.value = complexity
      webProgram.uniforms.uPulseWave.value = pulse
      webProgram.uniforms.uAlpha.value = tailFade

      synapseProgram.uniforms.uTime.value = timeSec
      synapseProgram.uniforms.uComplexity.value = complexity
      synapseProgram.uniforms.uPulseWave.value = pulse
      synapseProgram.uniforms.uAlpha.value = tailFade

      particlesProgram.uniforms.uTime.value = timeSec
      particlesProgram.uniforms.uComplexity.value = complexity
      particlesProgram.uniforms.uPulseWave.value = pulse
      particlesProgram.uniforms.uAlpha.value = tailFade

      // sort: false + explicit insertion order eliminates per-frame scene sorting allocations!
      renderer.render({ scene, camera, sort: false, frustumCull: false })

      if (
        !reducedMotion ||
        Math.abs(latestScrollY - lastRenderedScrollY) > 0.25 ||
        Math.abs(targetDiveProgress - diveProgress) > 0.0006 ||
        Math.abs(targetComplexity - complexity) > 0.001 ||
        Math.abs(activeFolioRef.current - activeFolioSmooth) > 0.002 ||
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

    // Observe both container & stage so stageHeight stays 100% accurate if filters/accordions resize content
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
    <div className="work-stage-sticky journal-stage-sticky" aria-hidden="true">
      <div className="work-stage-shader journal-stage-shader" ref={containerRef} />
      <div className="journal-stage-veil" />
    </div>
  )
}
