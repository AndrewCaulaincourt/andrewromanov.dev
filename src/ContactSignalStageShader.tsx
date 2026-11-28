import {
  Camera,
  Geometry,
  GLTFLoader,
  Mat4,
  Mesh,
  Program,
  Renderer,
  Sphere,
  Transform,
  Triangle,
  type GLTF,
  type OGLRenderingContext,
} from 'ogl'
import { useEffect, useRef, type RefObject } from 'react'
import { getFibonacciEarthData } from './worldMaskData'

const GLOBE_RADIUS = 1.90
const CAMERA_FOV = 34
const CAMERA_Z = 8.15

// Saint Petersburg Hub: 59.93° N, 30.33° E
const SPB_GEO: [number, number] = [59.93, 30.33]

// [latDeg, lonDeg, archLift, phaseOffset] — calibrated so every northern apex clears navbar cleanly
const WORLD_ROUTES: Array<[number, number, number, number]> = [
  [51.51, -0.13, 0.18, 0.04],   // London
  [52.52, 13.40, 0.13, 0.28],   // Berlin
  [38.72, -9.14, 0.24, 0.52],   // Lisbon
  [25.20, 55.27, 0.27, 0.16],   // Dubai
  [43.24, 76.89, 0.21, 0.63],   // Almaty
  [19.08, 72.88, 0.32, 0.39],   // Mumbai
  [1.35, 103.82, 0.38, 0.74],   // Singapore
  [35.68, 139.69, 0.31, 0.88],  // Tokyo
  [40.71, -74.01, 0.31, 0.21],  // New York
  [37.77, -122.42, 0.33, 0.95], // San Francisco
]

function geoToUnitVec(latDeg: number, lonDeg: number): [number, number, number] {
  const lat = (latDeg * Math.PI) / 180
  const lon = (lonDeg * Math.PI) / 180
  const cl = Math.cos(lat)
  return [cl * Math.sin(lon), Math.sin(lat), cl * Math.cos(lon)]
}

function normalize3(v: [number, number, number]): [number, number, number] {
  const len = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / len, v[1] / len, v[2] / len]
}

function cross3(
  a: [number, number, number],
  b: [number, number, number],
): [number, number, number] {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

function slerpUnit(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  const dot = Math.max(-0.9999, Math.min(0.9999, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
  const omega = Math.acos(dot)
  if (omega < 0.0005) return a
  const sinO = Math.sin(omega)
  const wA = Math.sin((1 - t) * omega) / sinO
  const wB = Math.sin(t * omega) / sinO
  return [a[0] * wA + b[0] * wB, a[1] * wA + b[1] * wB, a[2] * wA + b[2] * wB]
}

// Apply Euler YXZ rotation (matching OGL's default Transform.rotation order: Ry * Rx * Rz)
function rotateEulerYXZ(
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  rz: number,
): [number, number, number] {
  // 1. Rz
  const cz = Math.cos(rz)
  const sz = Math.sin(rz)
  const x1 = x * cz - y * sz
  const y1 = x * sz + y * cz
  const z1 = z
  // 2. Rx
  const cx = Math.cos(rx)
  const sx = Math.sin(rx)
  const x2 = x1
  const y2 = y1 * cx - z1 * sx
  const z2 = y1 * sx + z1 * cx
  // 3. Ry
  const cy = Math.cos(ry)
  const sy = Math.sin(ry)
  const x3 = x2 * cy + z2 * sy
  const y3 = y2
  const z3 = -x2 * sy + z2 * cy
  return [x3, y3, z3]
}

/* ============================================================================
   SHADERS 1–6: UNTOUCHED PLANET & SAINT PETERSBURG ROUTES
   ============================================================================ */

const coronaVertex = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
uniform mat3 normalMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec3 vNormal;
varying vec3 vViewPos;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vViewPos = mv.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}
`

const coronaFragment = `
precision highp float;
uniform float uAlpha;
uniform float uSignalLevel;
uniform float uTransmitPulse;
varying vec3 vNormal;
varying vec3 vViewPos;

void main() {
  vec3 N = normalize(-vNormal);
  vec3 V = normalize(-vViewPos);
  float rim = clamp(dot(N, V), 0.0, 1.0);
  float glow = pow(rim, 3.8) * 0.48 + pow(rim, 8.0) * 0.32;

  vec3 coolSlate = vec3(0.36, 0.46, 0.68);
  vec3 flagOrange = vec3(1.0, 0.333, 0.102);

  float warmBias = clamp(vViewPos.x * 0.25 - vViewPos.y * 0.22 + 0.44, 0.0, 1.0);
  vec3 col = mix(coolSlate, flagOrange, warmBias * (0.56 + uSignalLevel * 0.25 + uTransmitPulse * 0.30));

  gl_FragColor = vec4(col * glow * uAlpha, 1.0);
}
`

const planetVertex = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
uniform mat3 normalMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec3 vNormal;
varying vec3 vViewPos;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vViewPos = mv.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}
`

const planetFragment = `
precision highp float;
uniform float uAlpha;
uniform vec2 uPointer;
uniform float uSignalLevel;
uniform float uTransmitPulse;
varying vec3 vNormal;
varying vec3 vViewPos;

float ign(vec2 p) {
  vec3 m = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(m.z * fract(dot(p, m.xy)));
}

void main() {
  vec3 spaceBlack = vec3(0.0196, 0.0196, 0.0275);
  vec3 N = normalize(vNormal);
  vec3 V = normalize(-vViewPos);
  float NoV = clamp(dot(N, V), 0.001, 1.0);
  float fresnel = pow(1.0 - NoV, 3.4);

  vec3 keyDir = normalize(vec3(-0.52 + uPointer.x * 0.16, 0.72, 0.68));
  vec3 fillDir = normalize(vec3(0.68, -0.52, 0.42));
  vec3 HKey = normalize(keyDir + V);

  float diffKey = max(dot(N, keyDir), 0.0);
  float diffFill = max(dot(N, fillDir), 0.0);
  float specKey = pow(max(dot(N, HKey), 0.0), 28.0);

  vec3 satinTitanium = vec3(0.50, 0.58, 0.72);
  vec3 flagOrange = vec3(1.0, 0.333, 0.102);

  vec3 body = vec3(0.012, 0.014, 0.022);
  body += vec3(0.022, 0.028, 0.044) * diffKey;
  body += satinTitanium * specKey * 0.08;
  body += satinTitanium * fresnel * (0.30 + 0.34 * diffKey);
  body += flagOrange * fresnel * (0.15 + 0.60 * diffFill + uSignalLevel * 0.22 + uTransmitPulse * 0.38);

  vec3 finalCol = mix(spaceBlack, body, uAlpha);
  finalCol += (ign(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
}
`

const graticuleVertex = `
precision highp float;
attribute vec3 position;
attribute float aAccent;
uniform mat3 normalMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec3 vNormalView;
varying vec3 vViewPos;
varying float vAccent;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vViewPos = mv.xyz;
  vNormalView = normalize(normalMatrix * normalize(position));
  vAccent = aAccent;
  gl_Position = projectionMatrix * mv;
}
`

const graticuleFragment = `
precision highp float;
uniform float uAlpha;
uniform float uSignalLevel;
varying vec3 vNormalView;
varying vec3 vViewPos;
varying float vAccent;

void main() {
  vec3 V = normalize(-vViewPos);
  float facing = clamp(dot(normalize(vNormalView), V), 0.0, 1.0);
  float horizonFade = smoothstep(0.04, 0.42, facing);

  vec3 steel = vec3(0.48, 0.56, 0.72);
  vec3 flagOrange = vec3(1.0, 0.333, 0.102);

  vec3 col = mix(steel, flagOrange, vAccent * 0.85);
  float alpha = mix(0.10, 0.28 + uSignalLevel * 0.12, vAccent) * horizonFade * uAlpha;
  gl_FragColor = vec4(col, alpha);
}
`

const continentVertex = `
precision highp float;
attribute vec3 position;
attribute float aKind;
attribute float aSeed;

uniform mat3 normalMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uGlobeRadius;
uniform float uDpr;
uniform float uTime;
uniform vec3 uSpbDir;
uniform float uSignalLevel;
uniform float uTransmitPulse;

varying float vFacing;
varying float vKeyLight;
varying float vCoast;
varying float vSpbProx;
varying float vWaveHit;
varying float vTwinkle;

void main() {
  vec3 unitN = normalize(position);
  vec3 worldLocalPos = unitN * (uGlobeRadius + 0.008);
  vec4 mv = modelViewMatrix * vec4(worldLocalPos, 1.0);

  vec3 viewN = normalize(normalMatrix * unitN);
  vec3 V = normalize(-mv.xyz);
  vFacing = clamp(dot(viewN, V), 0.0, 1.0);
  vKeyLight = max(dot(viewN, normalize(vec3(-0.45, 0.72, 0.70))), 0.0);
  vCoast = step(1.5, aKind);

  float angDist = acos(clamp(dot(unitN, uSpbDir), -1.0, 1.0));
  vSpbProx = exp(-angDist * 3.4);

  vWaveHit = 0.0;
  if (uTransmitPulse > 0.005) {
    float waveFront = (1.0 - uTransmitPulse) * 2.6;
    vWaveHit = exp(-abs(angDist - waveFront) * 6.5) * uTransmitPulse;
  }

  vTwinkle = 0.90 + 0.10 * sin(uTime * 1.4 + aSeed * 37.0);

  float baseSize = mix(2.25, 2.95, vCoast) + vSpbProx * 0.50 + vWaveHit * 1.3 + uSignalLevel * 0.20;
  float grazingScale = mix(0.65, 1.0, smoothstep(0.0, 0.42, vFacing));

  gl_Position = projectionMatrix * mv;
  gl_PointSize = baseSize * grazingScale * uDpr * (8.15 / max(3.5, -mv.z));
}
`

const continentFragment = `
precision highp float;
uniform float uAlpha;
uniform float uSignalLevel;

varying float vFacing;
varying float vKeyLight;
varying float vCoast;
varying float vSpbProx;
varying float vWaveHit;
varying float vTwinkle;

void main() {
  if (vFacing <= 0.01) discard;

  vec2 p = gl_PointCoord - 0.5;
  float r = length(p);
  if (r > 0.5) discard;

  float core = 1.0 - smoothstep(0.10, 0.38, r);
  float halo = 1.0 - smoothstep(0.15, 0.50, r);

  vec3 interiorTitanium = vec3(0.58, 0.66, 0.82);
  vec3 coastalPlatinum = vec3(0.92, 0.96, 1.0);
  vec3 flagOrange = vec3(1.0, 0.333, 0.102);
  vec3 warmWhite = vec3(1.0, 0.92, 0.84);

  float lightGain = 0.58 + 0.55 * vKeyLight;
  vec3 baseCol = mix(interiorTitanium, coastalPlatinum, vCoast * 0.90) * lightGain;

  float warmMix = clamp(vSpbProx * (0.45 + uSignalLevel * 0.32) + vWaveHit * 0.95, 0.0, 1.0);
  vec3 col = mix(baseCol, mix(flagOrange, warmWhite, 0.42), warmMix);

  float limbFade = smoothstep(0.01, 0.22, vFacing);
  float alpha = (core * mix(0.82, 0.98, vCoast) + halo * 0.30 + vWaveHit * 0.45) * limbFade * vTwinkle * uAlpha;

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
}
`

const arcTubeVertex = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute vec3 aArcMeta;

uniform mat3 normalMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec3 vArcMeta;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vViewPos = mv.xyz;
  vNormalView = normalize(normalMatrix * normal);
  vArcMeta = aArcMeta;
  gl_Position = projectionMatrix * mv;
}
`

const arcTubeFragment = `
precision highp float;
uniform float uTime;
uniform float uAlpha;
uniform float uSignalLevel;
uniform float uTransmitPulse;

varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec3 vArcMeta;

void main() {
  float u = vArcMeta.x;
  float phase = vArcMeta.y;
  float isSheath = vArcMeta.z;

  vec3 V = normalize(-vViewPos);
  float cylProfile = pow(clamp(abs(dot(normalize(vNormalView), V)), 0.0, 1.0), mix(0.85, 2.1, isSheath));

  float speed = 0.28 + uSignalLevel * 0.12;
  float headOut = fract(uTime * speed + phase);
  float dOut = u - headOut;
  float cometOut = (dOut <= 0.0 && dOut > -0.36) ? exp(dOut * 11.0) : exp(-abs(dOut) * 44.0);

  float headIn = 1.0 - fract(uTime * (speed * 0.78) + phase + 0.51);
  float dIn = headIn - u;
  float cometIn = ((dIn <= 0.0 && dIn > -0.26) ? exp(dIn * 14.0) : exp(-abs(dIn) * 46.0)) * 0.68;

  float burst = 0.0;
  if (uTransmitPulse > 0.005) {
    float bPos = 1.0 - uTransmitPulse;
    burst = exp(-abs(u - bPos) * 7.0) * uTransmitPulse * 1.65;
  }

  float energy = cometOut + cometIn + burst;
  float endSoft = smoothstep(0.0, 0.035, u) * smoothstep(1.0, 0.965, u);

  vec3 flagOrange = vec3(1.0, 0.333, 0.102);
  vec3 hotCore = vec3(1.0, 0.88, 0.78);

  vec3 col = mix(flagOrange, hotCore, clamp(energy * (1.0 - isSheath * 0.55) * 0.72, 0.0, 0.92));
  float baseIntensity = mix(0.32, 0.11, isSheath) + energy * mix(1.28, 0.44, isSheath);
  float gain = (0.86 + uSignalLevel * 0.32) * cylProfile * endSoft * uAlpha;

  gl_FragColor = vec4(col * baseIntensity * gain, 1.0);
}
`

const beaconVertex = `
precision highp float;
attribute vec3 position;
attribute vec3 aUvKind;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec3 vUvKind;

void main() {
  vUvKind = aUvKind;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const beaconFragment = `
precision highp float;
uniform float uTime;
uniform float uAlpha;
uniform float uSignalLevel;
uniform float uTransmitPulse;
varying vec3 vUvKind;

void main() {
  float r = length(vUvKind.xy);
  if (r > 1.0) discard;

  float isSpb = vUvKind.z;
  vec3 flagOrange = vec3(1.0, 0.333, 0.102);
  vec3 hotWhite = vec3(1.0, 0.94, 0.88);

  float core = exp(-r * mix(7.5, 5.8, isSpb));
  float staticRing = exp(-abs(r - mix(0.46, 0.34, isSpb)) * 28.0) * 0.78;

  float radar = 0.0;
  if (isSpb > 0.5) {
    float p1 = fract(uTime * 0.42);
    float p2 = fract(uTime * 0.42 + 0.5);
    radar += exp(-abs(r - (0.22 + p1 * 0.75)) * 24.0) * (1.0 - p1);
    radar += exp(-abs(r - (0.22 + p2 * 0.75)) * 24.0) * (1.0 - p2);
  } else {
    float p = fract(uTime * 0.35 + vUvKind.x * 0.1);
    radar += exp(-abs(r - (0.30 + p * 0.55)) * 22.0) * (1.0 - p) * 0.55;
  }

  float intensity = core * 1.35 + staticRing + radar * (0.95 + uSignalLevel * 0.35 + uTransmitPulse * 0.8);
  vec3 col = mix(flagOrange, hotWhite, clamp(core * 0.85, 0.0, 1.0));

  gl_FragColor = vec4(col * intensity * uAlpha, 1.0);
}
`

/* ============================================================================
   SHADERS 7–10: NASA SATELLITES, EXPANDING RADIO WAVES & DYNAMIC 3D WAKE
   ============================================================================ */

const nasaSatelliteVertex = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;

uniform mat3 normalMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

varying vec3 vNormal;
varying vec3 vViewPos;
varying vec3 vLocalPos;

void main() {
  vLocalPos = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vViewPos = mv.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}
`

const nasaSatelliteFragment = `
precision highp float;
uniform float uMatRole; // 0.0 = bus_titanium, 1.0 = solar_arrays, 2.0 = relay_accents
uniform float uTime;
uniform float uVisibility;
uniform float uSignalLevel;
uniform float uTransmitPulse;

varying vec3 vNormal;
varying vec3 vViewPos;
varying vec3 vLocalPos;

const float PI = 3.14159265359;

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
  return exp(-dist * sharpness) * smoothstep(0.0, 0.34, nd);
}

void main() {
  vec3 spaceBlack = vec3(0.0196, 0.0196, 0.0275);
  vec3 N = normalize(vNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(-vViewPos);
  vec3 R = reflect(-V, N);
  float NoV = clamp(dot(N, V), 0.001, 1.0);
  float fresnel = pow(1.0 - NoV, 3.0);

  vec3 keyDir = normalize(vec3(-0.46, 0.74, 0.74));
  vec3 fillDir = normalize(vec3(0.64, -0.40, 0.60));
  vec3 earthGlowDir = normalize(vec3(0.55, -0.68, 0.36));

  float NoLKey = max(dot(N, keyDir), 0.0);
  float NoLFill = max(dot(N, fillDir), 0.0);
  float NoLEarth = max(dot(N, earthGlowDir), 0.0);

  float sbKey = softbox(R, vec3(-0.42, 0.76, 0.58), vec3(0.0, 1.0, 0.0), vec2(0.82, 0.44), 2.8);
  float sbWarm = softbox(R, vec3(0.58, -0.52, 0.38), vec3(0.0, 1.0, 0.0), vec2(0.70, 0.50), 2.5);

  vec3 platinum = vec3(0.86, 0.90, 0.98);
  vec3 satinSilver = vec3(0.56, 0.62, 0.74);
  vec3 smokedSapphire = vec3(0.11, 0.18, 0.34);
  vec3 flagOrange = vec3(1.0, 0.333, 0.102);
  vec3 warmAmber = vec3(1.0, 0.64, 0.34);

  vec3 col = vec3(0.0);

  if (uMatRole < 0.5) {
    float DKey = D_GGX(max(dot(N, normalize(keyDir + V)), 0.0), 0.26);
    float DFill = D_GGX(max(dot(N, normalize(fillDir + V)), 0.0), 0.34);
    float DEarth = D_GGX(max(dot(N, normalize(earthGlowDir + V)), 0.0), 0.24);

    vec3 albedo = vec3(0.024, 0.027, 0.036);
    col = albedo * (0.42 + NoLKey * 1.35 + NoLFill * 0.55);
    col += platinum * min(DKey * 0.10, 0.68) * NoLKey;
    col += satinSilver * min(DFill * 0.055, 0.36) * NoLFill;
    col += flagOrange * min(DEarth * 0.14, 0.88) * NoLEarth * (0.82 + uSignalLevel * 0.35);
    col += platinum * sbKey * 0.17 + flagOrange * sbWarm * 0.28;
    col += mix(satinSilver * 0.85, flagOrange, 0.48) * fresnel * 0.54;
  } else if (uMatRole < 1.5) {
    float DKey = D_GGX(max(dot(N, normalize(keyDir + V)), 0.0), 0.20);
    float DEarth = D_GGX(max(dot(N, normalize(earthGlowDir + V)), 0.0), 0.24);
    float gridZ = smoothstep(0.055, 0.0, abs(fract(vLocalPos.z * 28.0) - 0.5));
    float gridY = smoothstep(0.075, 0.0, abs(fract(vLocalPos.y * 28.0) - 0.5));
    float busbars = clamp(gridZ * 0.55 + gridY * 0.55, 0.0, 1.0);

    vec3 silicon = vec3(0.010, 0.015, 0.028) + smokedSapphire * (0.28 * NoLKey + 0.12 * NoLFill);
    silicon += mix(smokedSapphire, platinum, 0.62) * (min(DKey * 0.11, 0.72) * (0.25 + 0.75 * NoLKey) + sbKey * 0.18);
    silicon += flagOrange * (min(DEarth * 0.08, 0.48) * NoLEarth + sbWarm * 0.22);

    col = mix(silicon, satinSilver * (0.22 + 0.36 * NoLKey), busbars * 0.26);
    col += mix(satinSilver * 0.6, flagOrange, 0.45) * fresnel * 0.44;
  } else {
    float DKey = D_GGX(max(dot(N, normalize(keyDir + V)), 0.0), 0.20);
    float pulse = 0.85 + 0.15 * sin(uTime * 3.2) + uSignalLevel * 0.35 + uTransmitPulse * 0.95;
    vec3 warmMetal = mix(flagOrange, warmAmber, 0.30);
    col = warmMetal * (0.38 + 0.68 * NoLKey + 0.30 * NoLFill) * pulse;
    col += vec3(1.0, 0.92, 0.84) * min(DKey * 0.12, 0.78) * NoLKey;
    col += warmMetal * fresnel * 0.62;
  }

  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.15));

  col = mix(spaceBlack, col, uVisibility);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`

const downlinkVertex = `
precision highp float;
attribute vec3 position;
attribute vec2 aBeamUv;

uniform float uTime;
uniform float uSeed;
uniform float uSignalLevel;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

varying vec2 vBeamUv;
varying float vWaveLife;

void main() {
  float slot = aBeamUv.y;
  vec3 p = position;

  float speed = 0.48 + uSignalLevel * 0.18;
  float t = fract(uTime * speed + slot * 0.3333 + uSeed);
  vWaveLife = t;
  float rScale = 0.28 + t * 1.55;
  p.x = -0.12 - t * 0.52;
  p.yz *= rScale;

  vBeamUv = aBeamUv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`

const downlinkFragment = `
precision highp float;
uniform float uAlpha;
uniform float uSignalLevel;
uniform float uTransmitPulse;

varying vec2 vBeamUv;
varying float vWaveLife;

void main() {
  vec3 flagOrange = vec3(1.0, 0.333, 0.102);
  vec3 hotCore = vec3(1.0, 0.90, 0.82);

  float ringProfile = exp(-abs(vBeamUv.x) * 3.8);
  float env = smoothstep(0.0, 0.14, vWaveLife) * pow(1.0 - vWaveLife, 1.55);
  float gain = (0.78 + uSignalLevel * 0.42 + uTransmitPulse * 0.95) * env * ringProfile * uAlpha;
  vec3 col = mix(hotCore, flagOrange, smoothstep(0.0, 0.55, vWaveLife));

  gl_FragColor = vec4(col * gain * 0.92, 1.0);
}
`

const wakeVertex = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute vec2 aWakeMeta; // x = s [0 at satellite -> 1 at tail], y = kind (0 = core, 1 = bloom, 2 = dashed guide)

uniform mat3 normalMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec2 vWakeMeta;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vViewPos = mv.xyz;
  vNormalView = normalize(normalMatrix * normal);
  vWakeMeta = aWakeMeta;
  gl_Position = projectionMatrix * mv;
}
`

const wakeFragment = `
precision highp float;
uniform float uAlpha;
uniform float uSignalLevel;
uniform float uTransmitPulse;
uniform float uHighlight;
uniform float uSiteMix;
uniform float uWakeGain;

varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec2 vWakeMeta;

void main() {
  float s = vWakeMeta.x;
  float kind = vWakeMeta.y;

  vec3 V = normalize(-vViewPos);
  vec3 flagOrange = vec3(1.0, 0.333, 0.102);
  vec3 hotTip = vec3(1.0, 0.90, 0.82);

  // Subtle 3D depth attenuation on the far back-side of the spiral so foreground copy stays 100% crisp
  float depthAtten = mix(1.0, 0.54, uSiteMix * smoothstep(-8.2, -9.4, vViewPos.z));

  float isSheath = kind;
  float cyl = pow(clamp(abs(dot(normalize(vNormalView), V)), 0.0, 1.0), mix(0.85, 2.1, isSheath));

  float tailFade = smoothstep(0.0, 0.04, s) * pow(clamp(1.0 - s, 0.0, 1.0), 2.15);
  vec3 col = mix(hotTip, flagOrange, smoothstep(0.0, 0.38, s));

  float intensity = mix(1.04, 0.35, isSheath) * (0.86 + 0.28 * uHighlight + uSignalLevel * 0.35 + uTransmitPulse * 0.75) * depthAtten * uWakeGain;
  gl_FragColor = vec4(col * intensity * tailFade * cyl * uAlpha, 1.0);
}
`

// 10. Screen-Space Hero Typography Readability Veil (ZERO center corridor mask so satellites fly freely!)
const veilVertex = `
precision highp float;
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`

const veilFragment = `
precision highp float;
uniform vec2 uResolution;
uniform float uHeroMix;
uniform float uTailFade;
varying vec2 vUv;

void main() {
  vec3 spaceBlack = vec3(0.0196, 0.0196, 0.0275);
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float portraitScale = max(1.0, 0.94 / max(aspect, 0.38));
  vec2 aspectUv = ((vUv - 0.5) * vec2(aspect, 1.0)) * portraitScale;

  // Softly dim highlights right behind H1 in Hero ONLY; once scrolling, zero veil in the scene!
  vec2 textBox = abs(aspectUv - vec2(0.0, -0.045)) / vec2(0.54, 0.155);
  float textDist = length(max(textBox - 1.0, 0.0)) + min(max(textBox.x - 1.0, textBox.y - 1.0), 0.0);
  float textDim = (1.0 - smoothstep(-0.26, 0.24, textDist)) * 0.42 * (1.0 - smoothstep(0.25, 0.70, uHeroMix));

  float edgeFade = 1.0 - smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
  float tailMask = 1.0 - uTailFade;

  float veilAlpha = clamp(max(max(textDim, edgeFade), tailMask), 0.0, 1.0);
  gl_FragColor = vec4(spaceBlack, veilAlpha);
}
`

// 11. Deep-Space Star Clusters & Cosmic Dust Across All Blocks (harmonized with Blog / JournalGraphStageShader)
const starClusterVertex = `
precision highp float;
attribute vec3 position;
// x = pointSize, y = kind (0 = background star, 1 = cluster star, 2 = bright diffraction star), z = tint, w = seed
attribute vec4 aStarMeta;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
uniform float uDpr;
uniform float uScrollTravel;
uniform vec2 uPointer;
uniform float uStarXScale;
uniform float uIsMobile;

varying float vKind;
varying float vTint;
varying float vTwinkle;
varying float vDepthFade;

void main() {
  float kind = aStarMeta.y;
  float seed = aStarMeta.w;
  vec3 pos = vec3(position.x * uStarXScale, position.y, position.z);

  float camDistBase = max(3.8, 7.45 - position.z);
  float parallax = clamp(6.8 / camDistBase, 0.26, 0.78);

  // Seamless vertical wrap across 26-unit tall volume so every section from Hero to Horizon is filled with star clusters
  const float spanY = 26.0;
  pos.y = mod(position.y + uScrollTravel * parallax + spanY * 0.5, spanY) - spanY * 0.5;

  float driftT = uTime * 0.24;
  pos.x += sin(driftT + seed * 19.0) * 0.042 + uPointer.x * 0.16 * parallax;
  pos.y += cos(driftT * 0.86 + seed * 23.0) * 0.042 - uPointer.y * 0.11 * parallax;
  pos.z += sin(driftT * 0.70 + seed * 13.0) * 0.035;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  float dist = max(2.8, -mv.z);
  float effectiveDist = max(2.8, dist - 2.4 * uIsMobile);

  vKind = kind;
  vTint = aStarMeta.z;
  vTwinkle = 0.84 + 0.16 * sin(uTime * (1.15 + fract(seed * 7.3) * 0.9) + seed * 43.0);
  vDepthFade = smoothstep(28.5, 4.5, effectiveDist);

  gl_Position = projectionMatrix * mv;
  gl_PointSize = aStarMeta.x * uDpr * (mix(8.4, 9.8, uIsMobile) / effectiveDist);
}
`

const starClusterFragment = `
precision highp float;
uniform float uAlpha;
uniform float uTransmitPulse;

varying float vKind;
varying float vTint;
varying float vTwinkle;
varying float vDepthFade;

void main() {
  if (vDepthFade <= 0.004) discard;

  vec2 p = gl_PointCoord - 0.5;
  float r = length(p);
  if (r > 0.5) discard;

  vec3 platinum = vec3(0.78, 0.85, 0.98);
  vec3 sapphire = vec3(0.52, 0.70, 0.98);
  vec3 flagOrange = vec3(1.0, 0.35, 0.12);
  vec3 hotWhite = vec3(1.0, 0.94, 0.88);

  vec3 coolStar = mix(platinum, sapphire, smoothstep(0.18, 0.62, vTint));
  vec3 warmStar = mix(flagOrange, hotWhite, 0.46);
  vec3 starCol = mix(coolStar, warmStar, smoothstep(0.68, 0.92, vTint));

  if (vKind > 1.5) {
    float core = exp(-r * 8.2);
    float halo = (1.0 - smoothstep(0.05, 0.50, r)) * 0.34;
    float spikes = (
      exp(-abs(p.x) * 34.0) * exp(-abs(p.y) * 6.4) +
      exp(-abs(p.y) * 34.0) * exp(-abs(p.x) * 6.4)
    ) * 0.52;
    vec3 brightCol = mix(starCol, hotWhite, clamp(core * 0.72, 0.0, 1.0));
    float gain = (core * 1.08 + halo + spikes) * vTwinkle * (1.0 + uTransmitPulse * 0.18) * vDepthFade * uAlpha;
    gl_FragColor = vec4(brightCol * gain, 1.0);
    return;
  }

  if (vKind > 0.5) {
    float core = 1.0 - smoothstep(0.04, 0.24, r);
    float halo = 1.0 - smoothstep(0.08, 0.50, r);
    float gain = (core * 1.08 + halo * 0.36) * vTwinkle * vDepthFade * uAlpha;
    gl_FragColor = vec4(starCol * gain, 1.0);
    return;
  }

  float core = 1.0 - smoothstep(0.05, 0.27, r);
  float halo = 1.0 - smoothstep(0.10, 0.50, r);
  float gain = (core * 0.68 + halo * 0.24) * 0.85 * vTwinkle * vDepthFade * uAlpha;
  gl_FragColor = vec4(starCol * gain, 1.0);
}
`

// 12. Pair of Graceful Deep-Space Comets (Nucleus Coma + Curved Ion Spine & Dispersing Stardust Plume)
const deepCometVertex = `
precision highp float;
attribute vec3 position;
// x = cometId (0 or 1), y = sAlongTail (-1 for nucleus head, 0..1 along tail), z = spreadSigned [-1..1], w = seed [0..1]
attribute vec4 aCometMeta;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
uniform float uDpr;
uniform float uScrollTravel;
uniform float uAspectScale;
uniform vec2 uPointer;

varying vec3 vColor;
varying float vAlpha;
varying float vIsNucleus;

vec3 evalCometArc(float cometId, float u, float aspectScale, float yScrollShift) {
  vec3 p0;
  vec3 p1;
  vec3 p2;
  if (cometId < 0.5) {
    // Comet 0: Upper-left cluster -> mid-right deep sky
    p0 = vec3(-7.8 * aspectScale, 3.35 + yScrollShift, -8.8);
    p1 = vec3(-1.8 * aspectScale, 1.85 + yScrollShift, -7.1);
    p2 = vec3(5.6 * aspectScale, -0.75 + yScrollShift, -8.9);
  } else {
    // Comet 1: Right flank -> lower-left star cluster
    p0 = vec3(8.2 * aspectScale, 1.95 + yScrollShift, -9.6);
    p1 = vec3(2.4 * aspectScale, -0.55 + yScrollShift, -7.8);
    p2 = vec3(-5.8 * aspectScale, -3.25 + yScrollShift, -9.8);
  }
  float mt = 1.0 - u;
  return mt * mt * p0 + 2.0 * mt * u * p1 + u * u * p2;
}

void main() {
  float cometId = aCometMeta.x;
  float rawS = aCometMeta.y;
  float spread = aCometMeta.z;
  float seed = aCometMeta.w;

  float period = cometId < 0.5 ? 14.5 : 17.0;
  float phaseOffset = cometId < 0.5 ? 2.6 : 11.4;
  float cycle = fract((uTime + phaseOffset) / period);

  // Active smooth traversal window [0.03 .. 0.85] with gentle cosmic fade-in & fade-out
  float visWindow = smoothstep(0.03, 0.16, cycle) * smoothstep(0.85, 0.66, cycle);
  if (visWindow <= 0.002) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vAlpha = 0.0;
    vColor = vec3(0.0);
    vIsNucleus = 0.0;
    return;
  }

  float uHead = clamp((cycle - 0.03) / 0.82, 0.0, 1.0);
  float isNucleus = step(rawS, -0.5);
  float s = max(0.0, rawS);

  // Keep comets gracefully framed inside viewport across all scroll sections with subtle parallax
  float yScrollShift = sin(uScrollTravel * 0.22 + cometId * 2.4) * 0.85;

  float tailArcSpan = cometId < 0.5 ? 0.185 : 0.175;
  float uSample = uHead - s * tailArcSpan;
  vec3 basePos = evalCometArc(cometId, uSample, uAspectScale, yScrollShift);
  vec3 aheadPos = evalCometArc(cometId, uSample + 0.015, uAspectScale, yScrollShift);
  vec3 tangent = normalize(aheadPos - basePos);
  vec3 perp = normalize(cross(tangent, vec3(0.0, 0.0, 1.0)));

  // Split tail into velvety cohesive ion core (|spread| < 0.38) and softly fanning solar-dust plume
  float isDustFan = smoothstep(0.28, 0.72, abs(spread));
  float nearHeadPinch = smoothstep(0.0, 0.22, s);
  float plumeWidth = mix(0.008 + s * 0.068, 0.016 + pow(s, 1.22) * 0.28, isDustFan) * (0.25 + 0.75 * nearHeadPinch);
  float angle = seed * 6.2831853 + uTime * 0.42 + s * 8.0;

  vec3 pos = basePos;
  if (isNucleus < 0.5) {
    // Solar-wind upward/outward gentle billow on dust tail + radial dispersion
    pos += perp * (spread * plumeWidth + isDustFan * pow(s, 1.40) * 0.13);
    pos.z += sin(angle) * plumeWidth * 0.55;
    pos += perp * cos(angle) * 0.012 * s * nearHeadPinch;
  }

  pos.x += uPointer.x * 0.11;
  pos.y -= uPointer.y * 0.08;

  vec3 hotCore = vec3(1.0, 0.96, 0.92);
  vec3 icySapphire = vec3(0.58, 0.80, 1.0);
  vec3 platinum = vec3(0.82, 0.88, 0.99);
  vec3 warmAmber = vec3(1.0, 0.62, 0.34);
  vec3 flagOrange = vec3(1.0, 0.36, 0.12);

  if (cometId < 0.5) {
    // Comet 0: Icy Platinum-Sapphire Ion & Silver Dust Comet
    vec3 tailTint = mix(icySapphire, platinum, isDustFan * 0.72 + s * 0.28);
    vColor = mix(hotCore, tailTint, smoothstep(0.0, 0.36, s) * (1.0 - isNucleus));
  } else {
    // Comet 1: Warm Solar-Platinum & Amber Dust Comet
    vec3 tailTint = mix(mix(platinum, warmAmber, 0.65), flagOrange, s * 0.58 + isDustFan * 0.25);
    vColor = mix(hotCore, tailTint, smoothstep(0.0, 0.34, s) * (1.0 - isNucleus));
  }

  float tailFade = isNucleus > 0.5
    ? 1.0
    : pow(1.0 - s, mix(1.75, 2.25, isDustFan)) * (0.24 + 0.36 * (1.0 - isDustFan));
  vAlpha = visWindow * tailFade;
  vIsNucleus = isNucleus;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  float dist = max(4.0, -mv.z);
  gl_Position = projectionMatrix * mv;

  float pSize = isNucleus > 0.5
    ? 20.5
    : (1.75 + seed * 2.15 + pow(1.0 - s, 1.3) * 3.8) * mix(1.0, 0.86, isDustFan);
  gl_PointSize = pSize * uDpr * (8.6 / dist);
}
`

const deepCometFragment = `
precision highp float;
uniform float uAlpha;

varying vec3 vColor;
varying float vAlpha;
varying float vIsNucleus;

void main() {
  if (vAlpha <= 0.003) discard;

  vec2 p = gl_PointCoord - 0.5;
  float r = length(p);
  if (r > 0.5) discard;

  if (vIsNucleus > 0.5) {
    float core = exp(-r * 9.5);
    float coma = (1.0 - smoothstep(0.02, 0.50, r)) * 0.52;
    float glint = (
      exp(-abs(p.x) * 36.0) * exp(-abs(p.y) * 5.8) +
      exp(-abs(p.y) * 36.0) * exp(-abs(p.x) * 5.8)
    ) * 0.62;
    float intensity = (core * 1.35 + coma + glint) * vAlpha * uAlpha;
    gl_FragColor = vec4(vColor * intensity, 1.0);
    return;
  }

  float core = 1.0 - smoothstep(0.03, 0.23, r);
  float halo = 1.0 - smoothstep(0.06, 0.50, r);
  float intensity = (core * 0.56 + halo * 0.28) * vAlpha * uAlpha;
  gl_FragColor = vec4(vColor * intensity, 1.0);
}
`

/* ============================================================================
   GEOMETRY BUILDERS — PLANET ROUTES (UNTOUCHED) + STAR CLUSTERS, COMETS & TRAILS
   ============================================================================ */

function buildDeepSpaceStarClustersGeometry(gl: OGLRenderingContext) {
  const positions: number[] = []
  const metas: number[] = []

  let rng = 31415926
  const rand = () => {
    rng = (rng * 1664525 + 1013904223) >>> 0
    return rng / 4294967296
  }

  // 1. 3,100 Ambient Deep-Space Stars spanning full widescreen volume (all sections)
  for (let i = 0; i < 3100; i += 1) {
    const x = (rand() - 0.5) * 34.0
    const y = (rand() - 0.5) * 26.0
    const z = -17.5 + Math.pow(rand(), 0.9) * 14.3 // [-17.5 .. -3.2]
    const isBright = rand() < 0.022
    const size = isBright ? 4.8 + rand() * 3.0 : 1.35 + Math.pow(rand(), 2.1) * 2.75
    const kind = isBright ? 2.0 : 0.0
    positions.push(x, y, z)
    metas.push(size, kind, rand(), rand())
  }

  // 2. 10 Rich Astronomical Star Clusters (`скопления звёзд`) distributed across all scroll heights & flanks
  const clusterCenters: Array<{ cx: number; cy: number; cz: number; rx: number; ry: number; count: number }> = [
    { cx: -5.4, cy: 2.2, cz: -7.8, rx: 2.8, ry: 1.8, count: 240 },
    { cx: 5.8, cy: 1.7, cz: -8.4, rx: 2.9, ry: 1.9, count: 240 },
    { cx: -6.2, cy: -3.2, cz: -6.8, rx: 2.6, ry: 1.7, count: 220 },
    { cx: 6.1, cy: -5.8, cz: -7.4, rx: 2.7, ry: 1.8, count: 220 },
    { cx: -4.8, cy: -8.6, cz: -9.2, rx: 3.1, ry: 2.0, count: 230 },
    { cx: 5.2, cy: -11.2, cz: -8.6, rx: 2.8, ry: 1.9, count: 220 },
    { cx: -5.9, cy: 7.4, cz: -8.2, rx: 2.7, ry: 1.8, count: 210 },
    { cx: 6.0, cy: 9.8, cz: -9.0, rx: 3.0, ry: 1.9, count: 210 },
    { cx: -2.6, cy: 5.2, cz: -12.6, rx: 3.4, ry: 2.1, count: 190 },
    { cx: 2.9, cy: -1.4, cz: -13.2, rx: 3.5, ry: 2.2, count: 190 },
  ]

  clusterCenters.forEach((cl, cIdx) => {
    const tilt = (cIdx * 0.68) - 1.1
    const ct = Math.cos(tilt)
    const st = Math.sin(tilt)

    for (let i = 0; i < cl.count; i += 1) {
      // Concentrated stellar core + gentle spiral-elliptical dispersion
      const radialU = Math.pow(rand(), 1.62)
      const theta = rand() * Math.PI * 2 + radialU * 1.35
      const lx = Math.cos(theta) * radialU * cl.rx
      const ly = Math.sin(theta) * radialU * cl.ry

      const x = cl.cx + lx * ct - ly * st
      const y = cl.cy + lx * st + ly * ct
      const z = cl.cz + (rand() - 0.5) * 2.4

      const isPrincipal = i < 9 || rand() < 0.028
      const size = isPrincipal
        ? 5.2 + rand() * 3.4
        : (1.7 + (1 - radialU * 0.45) * 2.4 + rand() * 1.3)
      const kind = isPrincipal ? 2.0 : 1.0

      positions.push(x, y, z)
      metas.push(size, kind, rand(), rand())
    }
  })

  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(positions) },
    aStarMeta: { size: 4, data: new Float32Array(metas) },
  })
}

function buildDeepSpaceCometsGeometry(gl: OGLRenderingContext) {
  const positions: number[] = []
  const metas: number[] = []
  const particlesPerComet = 780

  let rng = 98765431
  const rand = () => {
    rng = (rng * 1664525 + 1013904223) >>> 0
    return rng / 4294967296
  }

  for (let cometId = 0; cometId < 2; cometId += 1) {
    // Index 0: Bright Comet Nucleus + Coma
    positions.push(0, 0, 0)
    metas.push(cometId, -1.0, 0.0, rand())

    // Indices 1..419: Curved Ion Spine + Solar-Dust Plume
    for (let i = 1; i < particlesPerComet; i += 1) {
      const u = i / (particlesPerComet - 1)
      const sAlong = Math.pow(u, 1.42)
      const spreadSigned = (rand() * 2 - 1) * Math.pow(rand(), 0.55)
      positions.push(0, 0, 0)
      metas.push(cometId, sAlong, spreadSigned, rand())
    }
  }

  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(positions) },
    aCometMeta: { size: 4, data: new Float32Array(metas) },
  })
}

function buildGraticuleGeometry(gl: OGLRenderingContext, radius: number) {
  const positions: number[] = []
  const accents: number[] = []

  const addCircle = (
    sampleFn: (t: number) => [number, number, number],
    segments: number,
    accent: number,
  ) => {
    for (let i = 0; i < segments; i += 1) {
      const t0 = (i / segments) * Math.PI * 2
      const t1 = ((i + 1) / segments) * Math.PI * 2
      const p0 = sampleFn(t0)
      const p1 = sampleFn(t1)
      positions.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2])
      accents.push(accent, accent)
    }
  }

  const lats = [-60, -40, -20, 0, 20, 40, 59.93, 75]
  lats.forEach((latDeg) => {
    const lat = (latDeg * Math.PI) / 180
    const y = Math.sin(lat) * radius
    const r = Math.cos(lat) * radius
    const accent = Math.abs(latDeg - 59.93) < 1 ? 1.0 : latDeg === 0 ? 0.35 : 0.0
    addCircle((lon) => [r * Math.sin(lon), y, r * Math.cos(lon)], 112, accent)
  })

  const lons = [-160, -140, -120, -100, -80, -60, -40, -20, 0, 20, 30.33, 50, 70, 90, 110, 130, 150, 170]
  lons.forEach((lonDeg) => {
    const lon = (lonDeg * Math.PI) / 180
    const accent = Math.abs(lonDeg - 30.33) < 1 ? 1.0 : 0.0
    addCircle(
      (theta) => {
        const cl = Math.cos(theta) * radius
        return [cl * Math.sin(lon), Math.sin(theta) * radius, cl * Math.cos(lon)]
      },
      112,
      accent,
    )
  })

  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(positions) },
    aAccent: { size: 1, data: new Float32Array(accents) },
  })
}

function buildAllRoutesTubeGeometry(gl: OGLRenderingContext, baseRadius: number) {
  const dirSpb = geoToUnitVec(SPB_GEO[0], SPB_GEO[1])
  const positions: number[] = []
  const normals: number[] = []
  const metas: number[] = []
  const indices: number[] = []

  const segsAlong = 68
  const radialSides = 8
  let vertexOffset = 0

  const appendTube = (
    dirB: [number, number, number],
    lift: number,
    phase: number,
    tubeRadius: number,
    isSheath: number,
  ) => {
    const centers: Array<[number, number, number]> = []
    for (let i = 0; i <= segsAlong; i += 1) {
      const u = i / segsAlong
      const unitDir = slerpUnit(dirSpb, dirB, u)
      const r = baseRadius + 0.01 + lift * Math.sin(Math.PI * u)
      centers.push([unitDir[0] * r, unitDir[1] * r, unitDir[2] * r])
    }

    for (let i = 0; i <= segsAlong; i += 1) {
      const u = i / segsAlong
      const c = centers[i]
      const prev = centers[Math.max(0, i - 1)]
      const next = centers[Math.min(segsAlong, i + 1)]
      const tangent = normalize3([next[0] - prev[0], next[1] - prev[1], next[2] - prev[2]])
      const radialUp = normalize3(c)
      const binormal = normalize3(cross3(tangent, radialUp))
      const normalPrincipal = normalize3(cross3(binormal, tangent))

      const taper = 0.45 + 0.55 * Math.sin(Math.PI * u)
      const rad = tubeRadius * taper

      for (let j = 0; j < radialSides; j += 1) {
        const phi = (j / radialSides) * Math.PI * 2
        const cosP = Math.cos(phi)
        const sinP = Math.sin(phi)
        const nx = normalPrincipal[0] * cosP + binormal[0] * sinP
        const ny = normalPrincipal[1] * cosP + binormal[1] * sinP
        const nz = normalPrincipal[2] * cosP + binormal[2] * sinP

        positions.push(c[0] + nx * rad, c[1] + ny * rad, c[2] + nz * rad)
        normals.push(nx, ny, nz)
        metas.push(u, phase, isSheath)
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

  WORLD_ROUTES.forEach(([lat, lon, lift, phase]) => {
    const dirB = geoToUnitVec(lat, lon)
    appendTube(dirB, lift, phase, 0.0095, 0.0)
    appendTube(dirB, lift, phase, 0.028, 1.0)
  })

  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(positions) },
    normal: { size: 3, data: new Float32Array(normals) },
    aArcMeta: { size: 3, data: new Float32Array(metas) },
    index: { data: new Uint32Array(indices) },
  })
}

function buildHubBeaconsGeometry(gl: OGLRenderingContext, baseRadius: number) {
  const positions: number[] = []
  const uvKinds: number[] = []
  const indices: number[] = []
  let vOffset = 0

  const addQuad = (dir: [number, number, number], halfSize: number, isSpb: number) => {
    const upRef: [number, number, number] = Math.abs(dir[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
    const tangentU = normalize3(cross3(upRef, dir))
    const tangentV = normalize3(cross3(dir, tangentU))
    const r = baseRadius + 0.015 + isSpb * 0.004
    const cx = dir[0] * r
    const cy = dir[1] * r
    const cz = dir[2] * r

    const corners: Array<[number, number]> = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]
    corners.forEach(([sx, sy]) => {
      positions.push(
        cx + (tangentU[0] * sx + tangentV[0] * sy) * halfSize,
        cy + (tangentU[1] * sx + tangentV[1] * sy) * halfSize,
        cz + (tangentU[2] * sx + tangentV[2] * sy) * halfSize,
      )
      uvKinds.push(sx, sy, isSpb)
    })

    indices.push(vOffset, vOffset + 1, vOffset + 2, vOffset, vOffset + 2, vOffset + 3)
    vOffset += 4
  }

  addQuad(geoToUnitVec(SPB_GEO[0], SPB_GEO[1]), 0.19, 1.0)
  WORLD_ROUTES.forEach(([lat, lon]) => {
    addQuad(geoToUnitVec(lat, lon), 0.092, 0.0)
  })

  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(positions) },
    aUvKind: { size: 3, data: new Float32Array(uvKinds) },
    index: { data: new Uint16Array(indices) },
  })
}

function buildDownlinkConeGeometry(gl: OGLRenderingContext) {
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const segs = 40
  const baseR = 0.085
  const halfWidth = 0.011
  let vOff = 0

  for (let slot = 0; slot < 3; slot += 1) {
    for (let i = 0; i <= segs; i += 1) {
      const phi = (i / segs) * Math.PI * 2
      const cy = Math.cos(phi)
      const sz = Math.sin(phi)
      const rIn = baseR - halfWidth
      const rOut = baseR + halfWidth
      positions.push(0.006, rIn * cy, rIn * sz, -0.006, rOut * cy, rOut * sz)
      uvs.push(-1, slot, 1, slot)
    }
    for (let i = 0; i < segs; i += 1) {
      const a = vOff + i * 2
      indices.push(a, a + 1, a + 3, a, a + 3, a + 2)
    }
    vOff += (segs + 1) * 2
  }

  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(positions) },
    aBeamUv: { size: 2, data: new Float32Array(uvs) },
    index: { data: new Uint16Array(indices) },
  })
}

// Dynamic 3D Luminous Wake Geometry (Core + Bloom Sheath, zero dashed lines!)
const WAKE_SEGS = 64
const WAKE_SIDES = 6

type DynamicWakeBuffers = {
  geometry: Geometry
  posData: Float32Array
  normData: Float32Array
}

function createDynamicWakeBuffers(gl: OGLRenderingContext): DynamicWakeBuffers {
  const totalRings = (WAKE_SEGS + 1) * 2
  const totalVerts = totalRings * WAKE_SIDES
  const posData = new Float32Array(totalVerts * 3)
  const normData = new Float32Array(totalVerts * 3)
  const metas: number[] = []
  const indices: number[] = []

  let vOffset = 0
  const addTubeIndicesAndMeta = (segs: number, kind: number) => {
    for (let i = 0; i <= segs; i += 1) {
      const s = i / segs
      for (let j = 0; j < WAKE_SIDES; j += 1) {
        metas.push(s, kind)
      }
    }
    for (let i = 0; i < segs; i += 1) {
      const rowA = vOffset + i * WAKE_SIDES
      const rowB = vOffset + (i + 1) * WAKE_SIDES
      for (let j = 0; j < WAKE_SIDES; j += 1) {
        const jNext = (j + 1) % WAKE_SIDES
        const a = rowA + j
        const b = rowA + jNext
        const c = rowB + jNext
        const d = rowB + j
        indices.push(a, b, c, a, c, d)
      }
    }
    vOffset += (segs + 1) * WAKE_SIDES
  }

  addTubeIndicesAndMeta(WAKE_SEGS, 0.0) // Core wake
  addTubeIndicesAndMeta(WAKE_SEGS, 1.0) // Bloom sheath

  const geometry = new Geometry(gl, {
    position: { size: 3, data: posData, usage: gl.DYNAMIC_DRAW },
    normal: { size: 3, data: normData, usage: gl.DYNAMIC_DRAW },
    aWakeMeta: { size: 2, data: new Float32Array(metas) },
    index: { data: new Uint16Array(indices) },
  })

  return { geometry, posData, normData }
}

function writeSweptTubeIntoBuffer(
  posData: Float32Array,
  normData: Float32Array,
  startVert: number,
  centers: Array<[number, number, number]>,
  baseRadius: number,
  taperTail: boolean,
) {
  const segs = centers.length - 1
  let vCursor = startVert
  let prevNorm: [number, number, number] | null = null

  for (let i = 0; i <= segs; i += 1) {
    const s = i / segs
    const c = centers[i]
    const prev = centers[Math.max(0, i - 1)]
    const next = centers[Math.min(segs, i + 1)]
    const tx = next[0] - prev[0]
    const ty = next[1] - prev[1]
    const tz = next[2] - prev[2]
    const tLen = Math.hypot(tx, ty, tz)
    const tangent: [number, number, number] =
      tLen > 0.00001 ? [tx / tLen, ty / tLen, tz / tLen] : [0, 1, 0]

    let normP: [number, number, number]
    if (!prevNorm) {
      const ref: [number, number, number] =
        Math.abs(tangent[2]) < 0.88 ? [0, 0, 1] : [0, 1, 0]
      const b0 = normalize3(cross3(tangent, ref))
      normP = normalize3(cross3(b0, tangent))
    } else {
      // Twist-free Bishop parallel transport frame along 3D turnaround curves!
      const dotTN =
        prevNorm[0] * tangent[0] + prevNorm[1] * tangent[1] + prevNorm[2] * tangent[2]
      const px = prevNorm[0] - tangent[0] * dotTN
      const py = prevNorm[1] - tangent[1] * dotTN
      const pz = prevNorm[2] - tangent[2] * dotTN
      if (Math.hypot(px, py, pz) > 0.001) {
        normP = normalize3([px, py, pz])
      } else {
        const ref: [number, number, number] =
          Math.abs(tangent[2]) < 0.88 ? [0, 0, 1] : [0, 1, 0]
        normP = normalize3(cross3(normalize3(cross3(tangent, ref)), tangent))
      }
    }
    prevNorm = normP
    const binorm = normalize3(cross3(tangent, normP))

    const rad = baseRadius * (taperTail ? 1.0 - s * 0.76 : 1.0)

    for (let j = 0; j < WAKE_SIDES; j += 1) {
      const phi = (j / WAKE_SIDES) * Math.PI * 2
      const cp = Math.cos(phi)
      const sp = Math.sin(phi)
      const nx = normP[0] * cp + binorm[0] * sp
      const ny = normP[1] * cp + binorm[1] * sp
      const nz = normP[2] * cp + binorm[2] * sp

      const i3 = vCursor * 3
      posData[i3] = c[0] + nx * rad
      posData[i3 + 1] = c[1] + ny * rad
      posData[i3 + 2] = c[2] + nz * rad

      normData[i3] = nx
      normData[i3 + 1] = ny
      normData[i3 + 2] = nz
      vCursor += 1
    }
  }

  return vCursor
}

function attachNasaModelPrimitives(
  gl: OGLRenderingContext,
  model: GLTF,
  parent: Transform,
  programs: [Program, Program, Program],
) {
  const roleMap: Record<string, number> = {
    bus_titanium: 0,
    solar_arrays: 1,
    relay_accents: 2,
  }

  model.meshes.forEach((gltfMesh, fallbackIdx) => {
    const roleIdx = roleMap[gltfMesh.name] ?? Math.min(fallbackIdx, 2)
    const program = programs[roleIdx]
    gltfMesh.primitives.forEach((prim) => {
      const mesh = new Mesh(gl, {
        geometry: prim.geometry,
        program,
        mode: prim.mode,
      })
      mesh.renderOrder = 0
      mesh.setParent(parent)
    })
  })
}

type ContactSignalStageShaderProps = {
  stageRef: RefObject<HTMLDivElement | null>
  horizonRef?: RefObject<HTMLElement | null>
  activeChannel: number
  signalLevel: number
  pulseTrigger: number
}

type NasaSatelliteRig = {
  id: number
  flankSide: -1 | 1
  orbitRadius: number
  craftScale: number
  dirSign: 1 | -1
  omega: number
  theta0: number
  heroRot: [number, number, number]
  craftAttitude: [number, number, number]
  heroIdlePhase: number
  trailInitialized: boolean
  lastPhiNow: number
  lastEffectiveTurn: number
  smoothSpeed: number
  trailPsi: Float64Array
  craftAnchor: Transform
  modelHolder: Transform
  wakeMesh: Mesh
  wakeBuffers: DynamicWakeBuffers
  wakeCentersScratch: Array<[number, number, number]>
  satPrograms: [Program, Program, Program]
  beamProgram: Program
  wakeProgram: Program
}

export default function ContactSignalStageShader({
  stageRef,
  horizonRef,
  activeChannel,
  signalLevel,
  pulseTrigger,
}: ContactSignalStageShaderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const activeChannelRef = useRef<number>(activeChannel)
  const signalLevelRef = useRef<number>(signalLevel)
  const transmitPulseRef = useRef<number>(0)
  const wakeRenderRef = useRef<(() => void) | null>(null)

  activeChannelRef.current = activeChannel
  signalLevelRef.current = signalLevel

  useEffect(() => {
    if (pulseTrigger > 0) {
      transmitPulseRef.current = 1.0
      wakeRenderRef.current?.()
    }
  }, [pulseTrigger])

  useEffect(() => {
    wakeRenderRef.current?.()
  }, [activeChannel, signalLevel])

  useEffect(() => {
    const container = containerRef.current
    const stage = stageRef.current
    if (!container || !stage) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2.0)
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
    const camera = new Camera(gl, { fov: CAMERA_FOV, near: 0.2, far: 42 })
    camera.position.set(0, 0, CAMERA_Z)
    camera.lookAt([0, 0, 0])

    const pointerUniform = new Float32Array([0, 0])
    const resolutionUniform = new Float32Array([1, 1])
    const spbDirUniform = new Float32Array(geoToUnitVec(SPB_GEO[0], SPB_GEO[1]))

    // =========================================================================
    // CENTRAL 3D EARTH GLOBE & SAINT PETERSBURG ROUTES (100% UNTOUCHED)
    // =========================================================================
    const earthPitchPivot = new Transform()
    earthPitchPivot.setParent(scene)

    const earthYawPivot = new Transform()
    earthYawPivot.setParent(earthPitchPivot)

    const coronaGeo = new Sphere(gl, { radius: GLOBE_RADIUS * 1.18, widthSegments: 64, heightSegments: 48 })
    const coronaProgram = new Program(gl, {
      vertex: coronaVertex,
      fragment: coronaFragment,
      cullFace: gl.FRONT,
      depthTest: true,
      depthWrite: false,
      transparent: true,
      uniforms: {
        uAlpha: { value: 1 },
        uSignalLevel: { value: 0 },
        uTransmitPulse: { value: 0 },
      },
    })
    coronaProgram.setBlendFunc(gl.ONE, gl.ONE)
    const coronaMesh = new Mesh(gl, { geometry: coronaGeo, program: coronaProgram })
    coronaMesh.renderOrder = 1
    coronaMesh.setParent(earthPitchPivot)

    const planetGeo = new Sphere(gl, { radius: GLOBE_RADIUS, widthSegments: 96, heightSegments: 64 })
    const planetProgram = new Program(gl, {
      vertex: planetVertex,
      fragment: planetFragment,
      cullFace: gl.BACK,
      depthTest: true,
      depthWrite: true,
      transparent: false,
      uniforms: {
        uAlpha: { value: 1 },
        uPointer: { value: pointerUniform },
        uSignalLevel: { value: 0 },
        uTransmitPulse: { value: 0 },
      },
    })
    const planetMesh = new Mesh(gl, { geometry: planetGeo, program: planetProgram })
    planetMesh.renderOrder = 0
    planetMesh.setParent(earthYawPivot)

    const graticuleGeo = buildGraticuleGeometry(gl, GLOBE_RADIUS + 0.004)
    const graticuleProgram = new Program(gl, {
      vertex: graticuleVertex,
      fragment: graticuleFragment,
      depthTest: true,
      depthWrite: false,
      transparent: true,
      uniforms: {
        uAlpha: { value: 1 },
        uSignalLevel: { value: 0 },
      },
    })
    graticuleProgram.setBlendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    const graticuleMesh = new Mesh(gl, {
      geometry: graticuleGeo,
      program: graticuleProgram,
      mode: gl.LINES,
    })
    graticuleMesh.renderOrder = 2
    graticuleMesh.setParent(earthYawPivot)

    const fibData = getFibonacciEarthData()
    const continentGeo = new Geometry(gl, {
      position: { size: 3, data: fibData.positions },
      aKind: { size: 1, data: fibData.kinds },
      aSeed: { size: 1, data: fibData.seeds },
    })
    const continentProgram = new Program(gl, {
      vertex: continentVertex,
      fragment: continentFragment,
      depthTest: true,
      depthWrite: false,
      transparent: true,
      uniforms: {
        uGlobeRadius: { value: GLOBE_RADIUS },
        uDpr: { value: dpr },
        uTime: { value: 0 },
        uSpbDir: { value: spbDirUniform },
        uAlpha: { value: 1 },
        uSignalLevel: { value: 0 },
        uTransmitPulse: { value: 0 },
      },
    })
    continentProgram.setBlendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    const continentMesh = new Mesh(gl, {
      geometry: continentGeo,
      program: continentProgram,
      mode: gl.POINTS,
    })
    continentMesh.renderOrder = 3
    continentMesh.setParent(earthYawPivot)

    const beaconGeo = buildHubBeaconsGeometry(gl, GLOBE_RADIUS)
    const beaconProgram = new Program(gl, {
      vertex: beaconVertex,
      fragment: beaconFragment,
      cullFace: false,
      depthTest: true,
      depthWrite: false,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uAlpha: { value: 1 },
        uSignalLevel: { value: 0 },
        uTransmitPulse: { value: 0 },
      },
    })
    beaconProgram.setBlendFunc(gl.ONE, gl.ONE)
    const beaconMesh = new Mesh(gl, { geometry: beaconGeo, program: beaconProgram })
    beaconMesh.renderOrder = 4
    beaconMesh.setParent(earthYawPivot)

    const arcsGeo = buildAllRoutesTubeGeometry(gl, GLOBE_RADIUS)
    const arcsProgram = new Program(gl, {
      vertex: arcTubeVertex,
      fragment: arcTubeFragment,
      cullFace: false,
      depthTest: true,
      depthWrite: false,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uAlpha: { value: 1 },
        uSignalLevel: { value: 0 },
        uTransmitPulse: { value: 0 },
      },
    })
    arcsProgram.setBlendFunc(gl.ONE, gl.ONE)
    const arcsMesh = new Mesh(gl, { geometry: arcsGeo, program: arcsProgram })
    arcsMesh.renderOrder = 5
    arcsMesh.setParent(earthYawPivot)

    // =========================================================================
    // PAIR OF NASA COMMUNICATION SATELLITES — CONTINUOUS FLIGHT DOWN THE SITE!
    // =========================================================================
    let disposed = false
    const sharedBeamGeo = buildDownlinkConeGeometry(gl)

    const createSatRoleProgram = (role: number) =>
      new Program(gl, {
        vertex: nasaSatelliteVertex,
        fragment: nasaSatelliteFragment,
        cullFace: false,
        depthTest: true,
        depthWrite: true,
        transparent: false,
        uniforms: {
          uMatRole: { value: role },
          uTime: { value: 0 },
          uVisibility: { value: 1 },
          uSignalLevel: { value: 0 },
          uTransmitPulse: { value: 0 },
        },
      })

    const buildNasaSatelliteRig = (
      id: number,
      modelUrl: string,
      flankSide: -1 | 1,
      orbitRadius: number,
      craftScale: number,
      dirSign: 1 | -1,
      omega: number,
      theta0: number,
      heroRot: [number, number, number],
      craftAttitude: [number, number, number],
    ): NasaSatelliteRig => {
      const craftAnchor = new Transform()
      craftAnchor.setParent(scene)

      const modelHolder = new Transform()
      modelHolder.scale.set(craftScale, craftScale, craftScale)
      modelHolder.setParent(craftAnchor)

      const satPrograms: [Program, Program, Program] = [
        createSatRoleProgram(0.0),
        createSatRoleProgram(1.0),
        createSatRoleProgram(2.0),
      ]

      const beamProgram = new Program(gl, {
        vertex: downlinkVertex,
        fragment: downlinkFragment,
        cullFace: false,
        depthTest: true,
        depthWrite: false,
        transparent: true,
        uniforms: {
          uTime: { value: 0 },
          uAlpha: { value: 1 },
          uSeed: { value: id * 0.45 },
          uSignalLevel: { value: 0 },
          uTransmitPulse: { value: 0 },
        },
      })
      beamProgram.setBlendFunc(gl.ONE, gl.ONE)
      const beamMesh = new Mesh(gl, { geometry: sharedBeamGeo, program: beamProgram })
      beamMesh.renderOrder = 6
      beamMesh.setParent(craftAnchor)

      const wakeBuffers = createDynamicWakeBuffers(gl)
      const wakeProgram = new Program(gl, {
        vertex: wakeVertex,
        fragment: wakeFragment,
        cullFace: false,
        depthTest: true,
        depthWrite: false,
        transparent: true,
        uniforms: {
          uAlpha: { value: 1 },
          uSignalLevel: { value: 0 },
          uTransmitPulse: { value: 0 },
          uHighlight: { value: 0 },
          uSiteMix: { value: 0 },
          uWakeGain: { value: 1 },
        },
      })
      wakeProgram.setBlendFunc(gl.ONE, gl.ONE)
      const wakeMesh = new Mesh(gl, { geometry: wakeBuffers.geometry, program: wakeProgram })
      wakeMesh.renderOrder = 6
      wakeMesh.setParent(scene)

      GLTFLoader.load(gl, modelUrl)
        .then((gltfModel) => {
          if (disposed) return
          attachNasaModelPrimitives(gl, gltfModel, modelHolder, satPrograms)
          wakeRenderRef.current?.()
        })
        .catch((err) => {
          console.error(`Unable to load NASA satellite model ${modelUrl}`, err)
        })

      return {
        id,
        flankSide,
        orbitRadius,
        craftScale,
        dirSign,
        omega,
        theta0,
        heroRot,
        craftAttitude,
        heroIdlePhase: 0,
        trailInitialized: false,
        lastPhiNow: theta0,
        lastEffectiveTurn: 0,
        smoothSpeed: 0,
        trailPsi: new Float64Array(WAKE_SEGS + 1),
        craftAnchor,
        modelHolder,
        wakeMesh,
        wakeBuffers,
        wakeCentersScratch: Array.from({ length: WAKE_SEGS + 1 }, () => [0, 0, 0]),
        satPrograms,
        beamProgram,
        wakeProgram,
      }
    }

    const satellites: NasaSatelliteRig[] = [
      buildNasaSatelliteRig(
        0,
        '/models/nasa-tdrs-relay.glb',
        -1,
        2.64,
        0.86,
        -1,
        0.048,
        2.96,
        [1.16, -0.10, -0.17],
        [0.24, 0.22, -0.14],
      ),
      buildNasaSatelliteRig(
        1,
        '/models/nasa-ssl-1300.glb',
        1,
        2.84,
        0.94,
        1,
        0.042,
        0.06,
        [1.12, 0.12, 0.20],
        [0.58, -0.44, 0.24],
      ),
    ]

    // Deep-Space Star Clusters (`скопления звёзд`) & Pair of Comets (`пару комет`) Across All Blocks
    const starClustersGeo = buildDeepSpaceStarClustersGeometry(gl)
    const starClustersProgram = new Program(gl, {
      vertex: starClusterVertex,
      fragment: starClusterFragment,
      depthTest: true,
      depthWrite: false,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uDpr: { value: dpr },
        uScrollTravel: { value: 0 },
        uPointer: { value: pointerUniform },
        uStarXScale: { value: 1 },
        uIsMobile: { value: 0 },
        uAlpha: { value: 1 },
        uTransmitPulse: { value: 0 },
      },
    })
    starClustersProgram.setBlendFunc(gl.ONE, gl.ONE)
    const starClustersMesh = new Mesh(gl, {
      geometry: starClustersGeo,
      program: starClustersProgram,
      mode: gl.POINTS,
    })
    starClustersMesh.renderOrder = 1
    starClustersMesh.setParent(scene)

    const deepCometsGeo = buildDeepSpaceCometsGeometry(gl)
    const deepCometsProgram = new Program(gl, {
      vertex: deepCometVertex,
      fragment: deepCometFragment,
      depthTest: true,
      depthWrite: false,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uDpr: { value: dpr },
        uScrollTravel: { value: 0 },
        uAspectScale: { value: 1 },
        uPointer: { value: pointerUniform },
        uAlpha: { value: 1 },
      },
    })
    deepCometsProgram.setBlendFunc(gl.ONE, gl.ONE)
    const deepCometsMesh = new Mesh(gl, {
      geometry: deepCometsGeo,
      program: deepCometsProgram,
      mode: gl.POINTS,
    })
    deepCometsMesh.renderOrder = 1
    deepCometsMesh.setParent(scene)

    // Screen-Space Hero Typography Contrast Veil
    const veilGeo = new Triangle(gl)
    const veilProgram = new Program(gl, {
      vertex: veilVertex,
      fragment: veilFragment,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      uniforms: {
        uResolution: { value: resolutionUniform },
        uHeroMix: { value: 0 },
        uTailFade: { value: 1 },
      },
    })
    veilProgram.setBlendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    const veilMesh = new Mesh(gl, { geometry: veilGeo, program: veilProgram })
    veilMesh.renderOrder = 10
    veilMesh.setParent(scene)

    // =========================================================================
    // INTERACTION, CONTINUOUS ORBITAL-TO-SITE FLIGHT & RENDER LOOP
    // =========================================================================
    const basisMat4 = new Mat4()
    const pointer = { x: 0, y: 0 }
    const targetPointer = { x: 0, y: 0 }
    let rawScrolledPx = 0
    let lastTargetScrolledPx = 0
    let smoothScrolledPx = 0
    let targetScrolledPx = 0
    let smoothOverscrollLiftWorld = 0
    let targetOverscrollLiftWorld = 0
    let wantUpScroll = false
    let turnProgress = 0 // 0 = flying downward on scroll down, 1 = turned 180° flying upward on scroll up!
    let targetTurnProgress = 0
    let cachedStageHeight = 4200
    let cachedVh = 900
    let cachedCanvasHeight = 900
    let cachedHorizonOffsetTop = 3400
    let scrollInitialized = false
    let lastRenderNow = 0
    let channelSmooth = activeChannelRef.current
    let signalSmooth = signalLevelRef.current
    let visible = true
    let raf = 0
    let lastWidth = 0
    let lastHeight = 0
    let cssWidth = 1440
    let aspect = 1.6
    let halfWorldHeightCached = 2.49
    let halfWorldWidth = 3.9
    let isCompactScreen = false

    const measureStageMetrics = () => {
      const rect = stage.getBoundingClientRect()
      const canvasRect = container.getBoundingClientRect()
      cachedVh = Math.max(1, window.innerHeight)
      cachedCanvasHeight = Math.max(1, canvasRect.height)
      cachedStageHeight = Math.max(cachedVh + 1, rect.height)
      const hEl = horizonRef?.current
      if (hEl) {
        const hRect = hEl.getBoundingClientRect()
        cachedHorizonOffsetTop = Math.max(0, hRect.top - rect.top)
      } else {
        cachedHorizonOffsetTop = Math.max(0, cachedStageHeight - cachedVh * 0.9)
      }

      rawScrolledPx = Math.max(0, -rect.top)
      const maxFlightPx = Math.max(1, cachedStageHeight - cachedVh)
      // Hard lower flight boundary (`крайняя граница`): satellites never descend below the Horizon header band!
      targetScrolledPx = Math.min(rawScrolledPx, maxFlightPx)

      // When scrolling further into `<footer>` (`rawScrolledPx > maxFlightPx`), lock satellites to `<main>` in page-space!
      const overscrollPx = Math.max(0, rawScrolledPx - maxFlightPx)
      const netDomSlipPx = Math.max(0, overscrollPx + canvasRect.top)
      targetOverscrollLiftWorld =
        (netDomSlipPx / cachedCanvasHeight) * (2 * halfWorldHeightCached)

      if (!scrollInitialized) {
        lastTargetScrolledPx = targetScrolledPx
        smoothScrolledPx = targetScrolledPx
        smoothOverscrollLiftWorld = targetOverscrollLiftWorld
        scrollInitialized = true
      } else {
        const deltaTarget = targetScrolledPx - lastTargetScrolledPx
        if (deltaTarget < -1.2 && targetScrolledPx > 24) {
          wantUpScroll = true
        } else if (deltaTarget > 1.2 || targetScrolledPx <= 24) {
          wantUpScroll = false
        }
        lastTargetScrolledPx = targetScrolledPx
      }
    }

    const resize = () => {
      const w = Math.max(1, container.clientWidth)
      const h = Math.max(1, container.clientHeight)
      measureStageMetrics()
      if (w === lastWidth && h === lastHeight) return
      lastWidth = w
      lastHeight = h
      cssWidth = w
      aspect = w / h
      isCompactScreen = w < 1024 || aspect < 0.98

      renderer.setSize(w, h)
      resolutionUniform[0] = gl.drawingBufferWidth
      resolutionUniform[1] = gl.drawingBufferHeight
      camera.perspective({ aspect, fov: CAMERA_FOV })

      halfWorldHeightCached = CAMERA_Z * Math.tan((CAMERA_FOV * 0.5 * Math.PI) / 180)
      halfWorldWidth = halfWorldHeightCached * aspect
    }

    const updateScroll = () => {
      measureStageMetrics()
      if (visible && !raf) raf = window.requestAnimationFrame(render)
    }

    const onPointerMove = (event: PointerEvent) => {
      targetPointer.x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      targetPointer.y = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1
      if (visible && !raf && reducedMotion) render(1600)
    }

    const smoothstep = (edge0: number, edge1: number, x: number) => {
      const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
      return t * t * (3 - 2 * t)
    }

    // Compute exact normalized horizontal ratio where .contact-apple-page .home-bento-section content ends
    const calcContactContentEdgeRatio = (w: number) => {
      const halfW = Math.max(w * 0.5, 1)
      const pad =
        w >= 1140
          ? Math.min(146, Math.max(110, w * 0.084))
          : Math.min(84, Math.max(20, w * 0.048))
      const containerHalf = Math.min(halfW, 730)
      const contentHalf = Math.max(containerHalf - pad, 120)
      return Math.min(0.92, Math.max(0.42, contentHalf / halfW))
    }

    // Evaluate smooth, continuous 3D Helical Spiral point at `(phiBase, deltaPhi)`:
    // At siteMix = 0 (Hero): Exact 3D inclined planetary orbit around Earth!
    // At siteMix = 1 (Scroll): Full-page 3D Helical Spiral (`спираль`) coiling around the page all the way to the last block!
    const evalSpiralOrbitPos = (
      sat: NasaSatelliteRig,
      phiBase: number,
      deltaPhi: number,
      siteMix: number,
      hMix: number,
      baseSpiralRx: number,
      ySatAnchor: number,
      spiralPitch: number,
      scaleMul: number,
      px: number,
      py: number,
    ): [number, number, number] => {
      const phi = phiBase + deltaPhi
      const cosP = Math.cos(phi)
      const sinP = Math.sin(phi)

      // 1. Hero 3D planetary orbit point (exact YXZ Transform parity)
      const rH = sat.orbitRadius * scaleMul
      const hRot = rotateEulerYXZ(
        rH * cosP,
        rH * sinP,
        0,
        sat.heroRot[0] - py * 0.05,
        sat.heroRot[1] + px * 0.07,
        sat.heroRot[2],
      )
      const hx = hRot[0] + px * 0.08
      const hy = hRot[1] - 0.13 - py * 0.05
      const hz = hRot[2]

      if (siteMix <= 0.0001) return [hx, hy, hz]

      // 2. True 3D Helical Spiral (`трехмерная винтовая спираль`) coiling down to the Horizon block!
      const forwardArc = sat.dirSign * deltaPhi
      const coneTaper = Math.max(0.72, Math.min(1.18, 1 - 0.045 * hMix * forwardArc))
      const localRx = baseSpiralRx * (1 - 0.18 * hMix) * coneTaper

      const fx = localRx * cosP + px * 0.05
      const fy = ySatAnchor - spiralPitch * forwardArc - py * 0.04
      const fz = -0.22 + 1.04 * sinP

      return [
        hx + (fx - hx) * siteMix,
        hy + (fy - hy) * siteMix,
        hz + (fz - hz) * siteMix,
      ]
    }

    function render(now: number) {
      raf = 0
      if (!visible) return

      const dt =
        lastRenderNow > 0 ? Math.min(0.05, Math.max(0.001, (now - lastRenderNow) * 0.001)) : 0.016
      lastRenderNow = now

      const rate = reducedMotion ? 1 : 0.055
      pointer.x += (targetPointer.x - pointer.x) * rate
      pointer.y += (targetPointer.y - pointer.y) * rate

      // Single master smoothed scroll coordinate clamped at the lower Horizon boundary (`крайняя граница`)!
      const prevSmoothPx = smoothScrolledPx
      smoothScrolledPx += (targetScrolledPx - smoothScrolledPx) * (reducedMotion ? 1 : 0.105)
      const dSmoothPx = smoothScrolledPx - prevSmoothPx
      if (rawScrolledPx <= 24) {
        targetTurnProgress = 0
      } else if (wantUpScroll && dSmoothPx <= 0.45) {
        targetTurnProgress = 1
      } else if (!wantUpScroll && dSmoothPx >= -0.45) {
        targetTurnProgress = 0
      }

      smoothOverscrollLiftWorld +=
        (targetOverscrollLiftWorld - smoothOverscrollLiftWorld) * (reducedMotion ? 1 : 0.22)
      turnProgress += (targetTurnProgress - turnProgress) * (reducedMotion ? 1 : 0.13)
      const easedTurn = turnProgress * turnProgress * (3 - 2 * turnProgress)

      const totalScrollable = Math.max(1, cachedStageHeight - cachedVh)
      const heroMix = Math.max(0, Math.min(1, smoothScrolledPx / (cachedVh * 0.88)))
      const spineScroll = Math.max(0, Math.min(1, smoothScrolledPx / totalScrollable))
      const horizonStartPx = Math.max(0, cachedHorizonOffsetTop - cachedVh * 0.92)
      const horizonMix = Math.max(
        0,
        Math.min(1, (smoothScrolledPx - horizonStartPx) / (cachedVh * 0.72)),
      )
      const liveRectBottom = cachedStageHeight - rawScrolledPx
      const tailFade = Math.max(
        0,
        Math.min(1, (liveRectBottom - cachedVh * 0.04) / (cachedVh * 0.16)),
      )

      channelSmooth += (activeChannelRef.current - channelSmooth) * (reducedMotion ? 1 : 0.075)
      signalSmooth += (signalLevelRef.current - signalSmooth) * (reducedMotion ? 1 : 0.08)
      transmitPulseRef.current *= reducedMotion ? 0 : 0.945
      if (transmitPulseRef.current < 0.002) transmitPulseRef.current = 0

      const timeSec = reducedMotion ? 1.8 : now * 0.001
      const pulse = transmitPulseRef.current

      pointerUniform[0] = pointer.x
      pointerUniform[1] = pointer.y

      // 1. Central 3D Earth Globe & Saint Petersburg Routes (100% Untouched)
      const globeAlpha = (1 - smoothstep(0.12, 0.70, heroMix)) * tailFade
      const portraitGlobeScale = isCompactScreen ? Math.min(1, Math.max(0.68, aspect * 0.95)) : 1
      const globeScale = portraitGlobeScale * (1 - heroMix * 0.14)

      const showGlobe = globeAlpha > 0.004
      coronaMesh.visible = showGlobe
      planetMesh.visible = showGlobe
      graticuleMesh.visible = showGlobe
      continentMesh.visible = showGlobe
      beaconMesh.visible = showGlobe
      arcsMesh.visible = showGlobe

      if (showGlobe) {
        earthPitchPivot.position.set(
          pointer.x * 0.10 * (1 - heroMix),
          -0.13 - pointer.y * 0.08 * (1 - heroMix) + heroMix * 0.16,
          -heroMix * 2.0,
        )
        earthPitchPivot.scale.set(globeScale, globeScale, globeScale)
        earthPitchPivot.rotation.x = 0.46 - pointer.y * 0.13 + heroMix * 0.15
        earthPitchPivot.rotation.z = -0.06 + pointer.x * 0.03

        earthYawPivot.rotation.y = -0.454 + Math.sin(timeSec * 0.15) * 0.20 + pointer.x * 0.24

        coronaProgram.uniforms.uAlpha.value = globeAlpha
        coronaProgram.uniforms.uSignalLevel.value = signalSmooth
        coronaProgram.uniforms.uTransmitPulse.value = pulse

        planetProgram.uniforms.uAlpha.value = globeAlpha
        planetProgram.uniforms.uSignalLevel.value = signalSmooth
        planetProgram.uniforms.uTransmitPulse.value = pulse

        graticuleProgram.uniforms.uAlpha.value = globeAlpha
        graticuleProgram.uniforms.uSignalLevel.value = signalSmooth

        continentProgram.uniforms.uTime.value = timeSec
        continentProgram.uniforms.uAlpha.value = globeAlpha
        continentProgram.uniforms.uSignalLevel.value = signalSmooth
        continentProgram.uniforms.uTransmitPulse.value = pulse

        beaconProgram.uniforms.uTime.value = timeSec
        beaconProgram.uniforms.uAlpha.value = globeAlpha
        beaconProgram.uniforms.uSignalLevel.value = signalSmooth
        beaconProgram.uniforms.uTransmitPulse.value = pulse

        arcsProgram.uniforms.uTime.value = timeSec
        arcsProgram.uniforms.uAlpha.value = globeAlpha
        arcsProgram.uniforms.uSignalLevel.value = signalSmooth
        arcsProgram.uniforms.uTransmitPulse.value = pulse
      }

      // 2. Continuous & Fully Reversible 3D Helical Spiral Flight!
      const siteMix = smoothstep(0.04, 0.82, heroMix)
      const contentEdgeRatio = calcContactContentEdgeRatio(cssWidth)
      const contentEdgeX = halfWorldWidth * contentEdgeRatio
      const baseSpiralRx = isCompactScreen
        ? Math.max(1.12, halfWorldWidth - 0.30)
        : Math.min(halfWorldWidth - 0.36, Math.max(contentEdgeX + 0.36, halfWorldWidth * 0.76))
      const spiralPitch = isCompactScreen ? 0.62 : 0.56

      const satVis = tailFade
      const satScaleMul = isCompactScreen
        ? portraitGlobeScale * (1 - 0.18 * siteMix)
        : 1 - 0.14 * siteMix

      for (let i = 0; i < satellites.length; i += 1) {
        const sat = satellites[i]
        const active = satVis > 0.004
        sat.craftAnchor.visible = active
        sat.wakeMesh.visible = active
        if (!active) continue

        // Calm planetary drift in Hero ONLY; on scroll (`siteMix -> 1`), flight is 100% scroll-driven (`при скролле`)
        // so satellites stop cleanly at the lower boundary (`крайняя граница`) and hold heading when paused!
        if (!reducedMotion) {
          sat.heroIdlePhase += dt * sat.omega * (1 - siteMix)
        }
        const quadratureShift = sat.id === 1 ? 1.18 * siteMix : 0
        const scrollTurnsRad = spineScroll * 18.8 * sat.dirSign
        const phiNow =
          sat.theta0 + quadratureShift + sat.dirSign * sat.heroIdlePhase + scrollTurnsRad

        // Upper-Horizon terminal boundary (`крайняя граница` right above the Horizon title, locked in page-space!)
        const ySectionGlide =
          (0.42 - 0.68 * spineScroll) * (1 - horizonMix) +
          0.46 * horizonMix +
          smoothOverscrollLiftWorld
        const ySatAnchor =
          ySectionGlide +
          sat.flankSide * 0.38 * (1 - 0.42 * horizonMix) +
          0.15 * Math.sin(phiNow * 0.5)

        const posNow = evalSpiralOrbitPos(
          sat,
          phiNow,
          0,
          siteMix,
          horizonMix,
          baseSpiralRx,
          ySatAnchor,
          spiralPitch,
          portraitGlobeScale,
          pointer.x,
          pointer.y,
        )
        const posPlusPhi = evalSpiralOrbitPos(
          sat,
          phiNow,
          0.04,
          siteMix,
          horizonMix,
          baseSpiralRx,
          ySatAnchor,
          spiralPitch,
          portraitGlobeScale,
          pointer.x,
          pointer.y,
        )

        sat.craftAnchor.position.set(posNow[0], posNow[1], posNow[2])

        // Orient craftAnchor so -X points radially inward toward Earth (Hero) / central helix axis (Spiral)
        const centerX = pointer.x * 0.08 * (1 - siteMix) + pointer.x * 0.05 * siteMix
        const centerY = (-0.13 - pointer.y * 0.05) * (1 - siteMix) + ySatAnchor * siteMix
        const centerZ = -0.22 * siteMix
        const axisX = normalize3([
          posNow[0] - centerX,
          (posNow[1] - centerY) * (1 - 0.75 * siteMix),
          posNow[2] - centerZ,
        ])
        const rawTanVec: [number, number, number] = [
          posPlusPhi[0] - posNow[0],
          posPlusPhi[1] - posNow[1],
          posPlusPhi[2] - posNow[2],
        ]
        const tanSpeedPerRad = Math.hypot(rawTanVec[0], rawTanVec[1], rawTanVec[2]) / 0.04
        const tangentPlusPhi = normalize3(rawTanVec)
        const baseAxisZ = normalize3(cross3(axisX, tangentPlusPhi))
        const baseAxisY = normalize3(cross3(baseAxisZ, axisX))

        // Physical 180° 3D spacecraft turnaround (`разворот` around inward radial axis `axisX`) when scrolling UP!
        const effectiveTurn = easedTurn * siteMix
        const turnAngle = sat.dirSign * effectiveTurn * Math.PI
        const cTurn = Math.cos(turnAngle)
        const sTurn = Math.sin(turnAngle)
        const turnedY: [number, number, number] = [
          baseAxisY[0] * cTurn + baseAxisZ[0] * sTurn,
          baseAxisY[1] * cTurn + baseAxisZ[1] * sTurn,
          baseAxisY[2] * cTurn + baseAxisZ[2] * sTurn,
        ]
        const turnedZ: [number, number, number] = [
          -baseAxisY[0] * sTurn + baseAxisZ[0] * cTurn,
          -baseAxisY[1] * sTurn + baseAxisZ[1] * cTurn,
          -baseAxisY[2] * sTurn + baseAxisZ[2] * cTurn,
        ]

        basisMat4.set(
          axisX[0], axisX[1], axisX[2], 0,
          turnedY[0], turnedY[1], turnedY[2], 0,
          turnedZ[0], turnedZ[1], turnedZ[2], 0,
          0, 0, 0, 1,
        )
        sat.craftAnchor.rotation.fromRotationMatrix(basisMat4)

        const cScale = sat.craftScale * satScaleMul
        sat.modelHolder.scale.set(cScale, cScale, cScale)
        sat.modelHolder.rotation.set(
          sat.craftAttitude[0] + Math.sin(timeSec * 0.42 + i) * 0.06,
          sat.craftAttitude[1] + Math.cos(timeSec * 0.35 + i) * 0.06,
          sat.craftAttitude[2],
        )

        // Sub-Stepped Traveling-Wave Angular Whip Ribbon (`trailPsi[0..WAKE_SEGS]`):
        // The satellite's exact rear thruster angle `psi = effectiveTurn * Math.PI` propagates smoothly down
        // the wake ribbon over `waveTransitSec`, bending the luminous tail in a tight, organic 3D C-whip
        // directly out of `-sat.dirSign * turnedY` with zero jump, zero self-intersection, and zero overshoot!
        const psiNow = effectiveTurn * Math.PI
        const waveTransitSec = 0.28
        const ds = 1 / WAKE_SEGS

        if (!sat.trailInitialized || reducedMotion) {
          sat.trailPsi.fill(psiNow)
          sat.smoothSpeed = 0
          sat.lastPhiNow = phiNow
          sat.lastEffectiveTurn = effectiveTurn
          sat.trailInitialized = true
        } else {
          const prevPhi = sat.lastPhiNow
          const prevTurn = sat.lastEffectiveTurn
          sat.lastPhiNow = phiNow
          sat.lastEffectiveTurn = effectiveTurn

          const instSpeed = Math.min(14, Math.abs(phiNow - prevPhi) / Math.max(dt, 0.001))
          sat.smoothSpeed += (instSpeed - sat.smoothSpeed) * Math.min(1, dt * 8.5)

          const subSteps = Math.max(2, Math.ceil(dt / waveTransitSec / (0.5 * ds)))
          const subDt = dt / subSteps
          const advAlpha = Math.min(1, subDt / (waveTransitSec * ds))

          for (let st = 1; st <= subSteps; st += 1) {
            const uSub = st / subSteps
            const psiSub = (prevTurn + (effectiveTurn - prevTurn) * uSub) * Math.PI
            for (let k = WAKE_SEGS; k >= 1; k -= 1) {
              sat.trailPsi[k] += advAlpha * (sat.trailPsi[k - 1] - sat.trailPsi[k])
            }
            sat.trailPsi[0] = psiSub
          }
        }

        const startLag = 0.052
        const turnMid = Math.sin(psiNow) * siteMix
        const spiralSpan =
          (1.20 + Math.min(0.24, sat.smoothSpeed * 0.026)) * (1 - 0.24 * turnMid)
        const wakeArcSpan = 1.55 * (1 - siteMix) + spiralSpan * siteMix
        const dArc = wakeArcSpan * ds

        // Soft downward room factor near the bottom Horizon boundary (`крайняя граница`) so ascending wake stays generous yet above Horizon copy
        const distFromBottomRad = Math.max(0, (1 - spineScroll) * 18.8)
        const downwardRoomScale =
          siteMix > 0.4
            ? 0.72 + 0.28 * Math.min(1, distFromBottomRad / 1.15)
            : 1.0

        const clampedTanMetric = Math.max(1.12, Math.min(2.60, tanSpeedPerRad * 0.88))
        const psiRoot = sat.trailPsi[0]
        let curDeltaPhi = -sat.dirSign * Math.cos(psiRoot) * startLag
        if (sat.dirSign * curDeltaPhi > 0) {
          curDeltaPhi *= downwardRoomScale
        }
        let curBinorm = -Math.sin(psiRoot) * siteMix * (startLag * clampedTanMetric)
        const effSpiralRx = baseSpiralRx * (1 - 0.18 * horizonMix)

        for (let sIdx = 0; sIdx <= WAKE_SEGS; sIdx += 1) {
          if (sIdx > 0) {
            const sNorm = sIdx * ds
            const psiSeg = 0.5 * (sat.trailPsi[sIdx - 1] + sat.trailPsi[sIdx])
            let stepPhi = -sat.dirSign * Math.cos(psiSeg) * dArc
            if (sat.dirSign * stepPhi > 0) {
              stepPhi *= downwardRoomScale
            }
            const binormTaper = 1 - 0.48 * smoothstep(0.0, 0.72, sNorm)
            const stepBinorm =
              -Math.sin(psiSeg) * siteMix * dArc * clampedTanMetric * binormTaper
            curDeltaPhi += stepPhi
            curBinorm += stepBinorm
          }

          const basePt = evalSpiralOrbitPos(
            sat,
            phiNow,
            curDeltaPhi,
            siteMix,
            horizonMix,
            baseSpiralRx,
            ySatAnchor,
            spiralPitch,
            portraitGlobeScale,
            pointer.x,
            pointer.y,
          )

          if (Math.abs(curBinorm) > 0.0001) {
            const samplePhi = phiNow + curDeltaPhi
            const cP = Math.cos(samplePhi)
            const sP = Math.sin(samplePhi)
            const cylRad: [number, number, number] = [cP, 0, sP]
            const cylTan = normalize3([
              -effSpiralRx * sP,
              -spiralPitch * sat.dirSign,
              1.04 * cP,
            ])
            const cylBinorm = normalize3(cross3(cylRad, cylTan))
            const sBlend = smoothstep(0.0, 0.35, sIdx * ds) * siteMix
            const bx = baseAxisZ[0] + (cylBinorm[0] - baseAxisZ[0]) * sBlend
            const by = baseAxisZ[1] + (cylBinorm[1] - baseAxisZ[1]) * sBlend
            const bz = baseAxisZ[2] + (cylBinorm[2] - baseAxisZ[2]) * sBlend
            sat.wakeCentersScratch[sIdx] = [
              basePt[0] + bx * curBinorm,
              basePt[1] + by * curBinorm,
              basePt[2] + bz * curBinorm,
            ]
          } else {
            sat.wakeCentersScratch[sIdx] = basePt
          }
        }

        const nextVert = writeSweptTubeIntoBuffer(
          sat.wakeBuffers.posData,
          sat.wakeBuffers.normData,
          0,
          sat.wakeCentersScratch,
          0.0080,
          true,
        )
        writeSweptTubeIntoBuffer(
          sat.wakeBuffers.posData,
          sat.wakeBuffers.normData,
          nextVert,
          sat.wakeCentersScratch,
          0.025,
          true,
        )
        sat.wakeBuffers.geometry.attributes.position.needsUpdate = true
        sat.wakeBuffers.geometry.attributes.normal.needsUpdate = true

        // Subtle 3D atmospheric depth softening on the far back-side of the spiral so centered headings stay 100% crisp
        const backDepthDim = 1 - siteMix * 0.46 * smoothstep(-0.08, -1.18, posNow[2])
        const craftVis = satVis * backDepthDim
        const hl = Math.exp(-Math.abs(channelSmooth - sat.id) * 1.4)

        for (let p = 0; p < sat.satPrograms.length; p += 1) {
          sat.satPrograms[p].uniforms.uTime.value = timeSec
          sat.satPrograms[p].uniforms.uVisibility.value = craftVis
          sat.satPrograms[p].uniforms.uSignalLevel.value = signalSmooth
          sat.satPrograms[p].uniforms.uTransmitPulse.value = pulse
        }

        sat.beamProgram.uniforms.uTime.value = timeSec
        sat.beamProgram.uniforms.uAlpha.value = craftVis
        sat.beamProgram.uniforms.uSignalLevel.value = signalSmooth
        sat.beamProgram.uniforms.uTransmitPulse.value = pulse

        sat.wakeProgram.uniforms.uAlpha.value = satVis
        sat.wakeProgram.uniforms.uSignalLevel.value = signalSmooth
        sat.wakeProgram.uniforms.uTransmitPulse.value = pulse
        sat.wakeProgram.uniforms.uHighlight.value = hl
        sat.wakeProgram.uniforms.uSiteMix.value = siteMix
        sat.wakeProgram.uniforms.uWakeGain.value = 1.0
      }

      // 3. Deep-Space Star Clusters & Comets Across All Blocks
      const cosmicScrollTravel = spineScroll * 18.5 + smoothOverscrollLiftWorld * 1.4
      const mobileStarMix = cssWidth <= 650 ? 1.0 : cssWidth <= 980 ? 0.55 : 0.0
      const starXScale = Math.min(1.0, Math.max(0.34, aspect / 1.35))
      const cometAspectScale = Math.min(1.0, Math.max(0.32, aspect / 1.45))

      starClustersProgram.uniforms.uTime.value = timeSec
      starClustersProgram.uniforms.uScrollTravel.value = cosmicScrollTravel
      starClustersProgram.uniforms.uStarXScale.value = starXScale
      starClustersProgram.uniforms.uIsMobile.value = mobileStarMix
      starClustersProgram.uniforms.uAlpha.value = tailFade
      starClustersProgram.uniforms.uTransmitPulse.value = pulse

      deepCometsProgram.uniforms.uTime.value = timeSec
      deepCometsProgram.uniforms.uScrollTravel.value = cosmicScrollTravel
      deepCometsProgram.uniforms.uAspectScale.value = cometAspectScale
      deepCometsProgram.uniforms.uAlpha.value = tailFade

      // 4. Veil
      veilProgram.uniforms.uHeroMix.value = heroMix
      veilProgram.uniforms.uTailFade.value = tailFade

      renderer.render({ scene, camera, sort: true, frustumCull: false })

      if (
        !reducedMotion ||
        Math.abs(targetScrolledPx - smoothScrolledPx) > 0.25 ||
        Math.abs(targetOverscrollLiftWorld - smoothOverscrollLiftWorld) > 0.002 ||
        Math.abs(targetTurnProgress - turnProgress) > 0.002 ||
        Math.abs(activeChannelRef.current - channelSmooth) > 0.002 ||
        Math.abs(signalLevelRef.current - signalSmooth) > 0.002 ||
        transmitPulseRef.current > 0.002
      ) {
        raf = window.requestAnimationFrame(render)
      }
    }

    wakeRenderRef.current = () => {
      if (visible && !raf) raf = window.requestAnimationFrame(render)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible && !raf) {
          resize()
          updateScroll()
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
      updateScroll()
      if (visible && reducedMotion) render(1600)
    })

    resize()
    updateScroll()
    io.observe(stage)
    ro.observe(container)
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('resize', updateScroll, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    raf = window.requestAnimationFrame(render)

    return () => {
      disposed = true
      wakeRenderRef.current = null
      visible = false
      if (raf) window.cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', updateScroll)
      window.removeEventListener('pointermove', onPointerMove)
      if (gl.canvas.parentElement === container) container.removeChild(gl.canvas)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [stageRef])

  return (
    <div className="work-stage-sticky contact-stage-sticky" aria-hidden="true">
      <div className="work-stage-shader contact-stage-shader" ref={containerRef} />
    </div>
  )
}
