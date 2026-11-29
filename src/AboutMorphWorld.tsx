import {
  Camera,
  Geometry,
  Mesh,
  Plane,
  Program,
  Renderer,
  Texture,
  Transform,
  type OGLRenderingContext,
} from 'ogl'
import { useEffect, useRef, type RefObject } from 'react'
import {
  buildDeepSpaceCometsGeometry,
  buildDeepSpaceStarClustersGeometry,
} from './AboutStarfieldStageShader'
import type { Locale } from './content'

type AboutMorphWorldProps = {
  locale: Locale
  onStageChange: (stage: number) => void
  storyOpen: boolean
  sequenceRef?: RefObject<HTMLElement | null>
  unifiedStageRef?: RefObject<HTMLElement | null>
  horizonRef?: RefObject<HTMLElement | null>
}

const PARTICLE_COUNT = 32000
const CARD_W = 3.46
const CARD_H = 4.78
const CARD_DEPTH = 0.135
const CARD_RADIUS = 0.24
const CARD_BEVEL = 0.032
const FACE_W = 3.30
const FACE_H = 4.62
const SLOT_Y = 2.09
const SLOT_HALF_W = 0.25
const SLOT_HALF_H = 0.056
const CARD_TOP_PIVOT = 2.52
const ROPE_NODES = 14
const RIBBON_SEGMENTS = 36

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
  vec3 pos = vec3(position.xy * vec2(uStarXScale, mix(1.28, 1.05, uIsMobile)), position.z);

  float camDistBase = max(4.2, 11.2 - pos.z);
  float parallax = clamp(9.4 / camDistBase, 0.26, 0.78);

  const float spanY = 33.28;
  pos.y = mod(pos.y + uScrollTravel * parallax + spanY * 0.5, spanY) - spanY * 0.5;

  float driftT = uTime * 0.24;
  pos.x += sin(driftT + seed * 19.0) * 0.054 + uPointer.x * 0.20 * parallax;
  pos.y += cos(driftT * 0.86 + seed * 23.0) * 0.054 - uPointer.y * 0.14 * parallax;
  pos.z += sin(driftT * 0.70 + seed * 13.0) * 0.042;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  float dist = max(3.6, -mv.z);
  float effectiveDist = max(3.6, dist - 1.8 * uIsMobile);

  vKind = kind;
  vTint = aStarMeta.z;
  vTwinkle = 0.84 + 0.16 * sin(uTime * (1.15 + fract(seed * 7.3) * 0.9) + seed * 43.0);
  vDepthFade = smoothstep(32.5, 5.5, effectiveDist);

  gl_Position = projectionMatrix * mv;
  gl_PointSize = aStarMeta.x * uDpr * (11.2 / effectiveDist);
}
`

const HORIZON_CLEARANCE_GLSL = `
uniform vec4 uHorizon;
uniform float uFragDpr;

float evalHorizonClearance() {
  if (uHorizon.z > 9000.0) return 1.0;
  float cssX = gl_FragCoord.x / uFragDpr - uHorizon.x;
  float cssYFromTop = uHorizon.y - gl_FragCoord.y / uFragDpr;
  vec2 hUv = vec2(cssX, uHorizon.z - cssYFromTop) * uHorizon.w;
  if (hUv.y < -0.52) return 0.0;
  float dist = length(hUv - vec2(0.0, -4.16)) - 3.84;
  return smoothstep(0.008, 0.10, dist);
}
`

const starClusterFragment = `
precision highp float;
uniform float uAlpha;
${HORIZON_CLEARANCE_GLSL}

varying float vKind;
varying float vTint;
varying float vTwinkle;
varying float vDepthFade;

void main() {
  float hClear = evalHorizonClearance();
  float effAlpha = uAlpha * hClear;
  if (vDepthFade <= 0.004 || effAlpha <= 0.003) discard;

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
    float gain = (core * 1.08 + halo + spikes) * vTwinkle * vDepthFade * effAlpha;
    gl_FragColor = vec4(brightCol * gain, 1.0);
    return;
  }

  if (vKind > 0.5) {
    float core = 1.0 - smoothstep(0.04, 0.24, r);
    float halo = 1.0 - smoothstep(0.08, 0.50, r);
    float gain = (core * 1.08 + halo * 0.36) * vTwinkle * vDepthFade * effAlpha;
    gl_FragColor = vec4(starCol * gain, 1.0);
    return;
  }

  float core = 1.0 - smoothstep(0.05, 0.27, r);
  float halo = 1.0 - smoothstep(0.10, 0.50, r);
  float gain = (core * 0.68 + halo * 0.24) * 0.85 * vTwinkle * vDepthFade * effAlpha;
  gl_FragColor = vec4(starCol * gain, 1.0);
}
`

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
    p0 = vec3(-10.4 * aspectScale, 4.45 + yScrollShift, -8.8);
    p1 = vec3(-2.4 * aspectScale, 2.45 + yScrollShift, -7.1);
    p2 = vec3(7.4 * aspectScale, -1.00 + yScrollShift, -8.9);
  } else {
    p0 = vec3(10.8 * aspectScale, 2.60 + yScrollShift, -9.6);
    p1 = vec3(3.2 * aspectScale, -0.72 + yScrollShift, -7.8);
    p2 = vec3(-7.6 * aspectScale, -4.30 + yScrollShift, -9.8);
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

  float yScrollShift = sin(uScrollTravel * 0.22 + cometId * 2.4) * 1.1;

  float tailArcSpan = cometId < 0.5 ? 0.185 : 0.175;
  float uSample = uHead - s * tailArcSpan;
  vec3 basePos = evalCometArc(cometId, uSample, uAspectScale, yScrollShift);
  vec3 aheadPos = evalCometArc(cometId, uSample + 0.015, uAspectScale, yScrollShift);
  vec3 tangent = normalize(aheadPos - basePos);
  vec3 perp = normalize(cross(tangent, vec3(0.0, 0.0, 1.0)));

  float isDustFan = smoothstep(0.28, 0.72, abs(spread));
  float nearHeadPinch = smoothstep(0.0, 0.22, s);
  float plumeWidth = mix(0.011 + s * 0.09, 0.022 + pow(s, 1.22) * 0.37, isDustFan) * (0.25 + 0.75 * nearHeadPinch);
  float angle = seed * 6.2831853 + uTime * 0.42 + s * 8.0;

  vec3 pos = basePos;
  if (isNucleus < 0.5) {
    pos += perp * (spread * plumeWidth + isDustFan * pow(s, 1.40) * 0.17);
    pos.z += sin(angle) * plumeWidth * 0.55;
    pos += perp * cos(angle) * 0.016 * s * nearHeadPinch;
  }

  pos.x += uPointer.x * 0.14;
  pos.y -= uPointer.y * 0.10;

  vec3 hotCore = vec3(1.0, 0.96, 0.92);
  vec3 icySapphire = vec3(0.58, 0.80, 1.0);
  vec3 platinum = vec3(0.82, 0.88, 0.99);
  vec3 warmAmber = vec3(1.0, 0.62, 0.34);
  vec3 flagOrange = vec3(1.0, 0.36, 0.12);

  if (cometId < 0.5) {
    vec3 tailTint = mix(icySapphire, platinum, isDustFan * 0.72 + s * 0.28);
    vColor = mix(hotCore, tailTint, smoothstep(0.0, 0.36, s) * (1.0 - isNucleus));
  } else {
    vec3 tailTint = mix(mix(platinum, warmAmber, 0.65), flagOrange, s * 0.58 + isDustFan * 0.25);
    vColor = mix(hotCore, tailTint, smoothstep(0.0, 0.34, s) * (1.0 - isNucleus));
  }

  float tailFade = isNucleus > 0.5
    ? 1.0
    : pow(1.0 - s, mix(1.75, 2.25, isDustFan)) * (0.24 + 0.36 * (1.0 - isDustFan));
  vAlpha = visWindow * tailFade;
  vIsNucleus = isNucleus;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  float dist = max(5.0, -mv.z);
  gl_Position = projectionMatrix * mv;

  float pSize = isNucleus > 0.5
    ? 20.5
    : (1.75 + seed * 2.15 + pow(1.0 - s, 1.3) * 3.8) * mix(1.0, 0.86, isDustFan);
  gl_PointSize = pSize * uDpr * (11.4 / dist);
}
`

const deepCometFragment = `
precision highp float;
uniform float uAlpha;
${HORIZON_CLEARANCE_GLSL}

varying vec3 vColor;
varying float vAlpha;
varying float vIsNucleus;

void main() {
  float hClear = evalHorizonClearance();
  float effAlpha = vAlpha * uAlpha * hClear;
  if (effAlpha <= 0.003) discard;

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
    float intensity = (core * 1.35 + coma + glint) * effAlpha;
    gl_FragColor = vec4(vColor * intensity, 1.0);
    return;
  }

  float core = 1.0 - smoothstep(0.03, 0.23, r);
  float halo = 1.0 - smoothstep(0.06, 0.50, r);
  float intensity = (core * 0.56 + halo * 0.28) * effAlpha;
  gl_FragColor = vec4(vColor * intensity, 1.0);
}
`

const auraVertex = `
precision highp float;
attribute vec3 position;
attribute vec2 uv;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const auraFragment = `
precision highp float;
uniform vec3 uPrimary;
uniform vec3 uSecondary;
uniform float uAlpha;
varying vec2 vUv;
void main() {
  vec2 p = vUv - 0.5;
  float r = length(p);
  float glow = exp(-r * 5.8) * 0.22 + exp(-r * 3.0) * 0.075;
  vec3 col = mix(uPrimary, uSecondary, clamp(vUv.x * 0.6 + vUv.y * 0.4, 0.0, 1.0)) * glow;
  gl_FragColor = vec4(col, clamp(glow * uAlpha, 0.0, 0.52));
}
`

const cardBodyVertex = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute vec2 uv;
uniform mat3 normalMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec3 vNormal;
varying vec3 vViewPos;
varying vec3 vLocalPos;
varying vec2 vUv;
void main() {
  vUv = uv;
  vLocalPos = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vViewPos = mv.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}
`

const cardBodyFragment = `
precision highp float;
uniform float uTime;
uniform float uDissolve;
uniform vec2 uGlarePos;
uniform float uHover;
varying vec3 vNormal;
varying vec3 vViewPos;
varying vec3 vLocalPos;
varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  // Punch-slot cutout through the top center of the badge slab
  float slotDist = sdRoundBox(
    vLocalPos.xy - vec2(0.0, ${SLOT_Y.toFixed(3)}),
    vec2(${SLOT_HALF_W.toFixed(3)}, ${SLOT_HALF_H.toFixed(3)}),
    ${SLOT_HALF_H.toFixed(3)}
  );
  if (slotDist < 0.0 && abs(vNormal.z) > 0.35) discard;

  float grain = hash21(floor(vUv * vec2(420.0, 580.0)));
  float scanCoord = (1.0 - vUv.y) * 0.78 + (1.0 - vUv.x) * 0.22 + (grain - 0.5) * 0.05;
  float front = uDissolve * 1.28 - 0.04;
  if (scanCoord < front) discard;

  float edgeDist = scanCoord - front;
  float ionEdge = (1.0 - smoothstep(0.0, 0.052, edgeDist)) * step(0.005, uDissolve);

  vec3 N = normalize(vNormal);
  vec3 V = normalize(-vViewPos);
  float fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.4);
  float rimFactor = clamp(1.0 - abs(N.z), 0.0, 1.0);

  vec3 lightKey = normalize(vec3(-0.45 + uGlarePos.x * 0.55, 0.72 + uGlarePos.y * 0.35, 0.88));
  vec3 lightRim = normalize(vec3(0.68, -0.35, 0.52));
  float specKey = pow(max(dot(reflect(-lightKey, N), V), 0.0), 22.0);
  float diffKey = max(dot(N, lightKey), 0.0);
  float diffRim = max(dot(N, lightRim), 0.0);

  // Matte obsidian front/back + precision brushed titanium & warm #FF551A anodized bevel edge
  vec3 obsidian = vec3(0.038, 0.040, 0.052);
  vec3 titanium = vec3(0.24, 0.245, 0.275) * (0.45 + diffKey * 0.85);
  vec3 col = mix(obsidian, titanium, rimFactor * 0.72);

  // Subtle back-face architectural pattern if swung steeply
  if (N.z < -0.5) {
    float stripe = smoothstep(0.46, 0.5, abs(fract((vLocalPos.x + vLocalPos.y) * 5.5) - 0.5));
    col += vec3(0.025, 0.026, 0.032) * stripe;
  }

  // Warm #FF551A border-glow catchlight around the beveled perimeter
  vec2 glareWorld = vec2(uGlarePos.x * ${(CARD_W * 0.5).toFixed(3)}, uGlarePos.y * ${(CARD_H * 0.5).toFixed(3)});
  float glareProx = exp(-length(vLocalPos.xy - glareWorld) * 0.62);
  vec3 emberGlow = mix(vec3(1.0, 0.34, 0.10), vec3(1.0, 0.72, 0.48), specKey);
  col += emberGlow * (rimFactor * (0.16 + 0.38 * glareProx + 0.14 * uHover) + fresnel * 0.22 * glareProx);
  col += vec3(0.95, 0.94, 0.98) * specKey * (0.18 + rimFactor * 0.48);
  col += vec3(1.0, 0.42, 0.16) * diffRim * rimFactor * 0.12;

  // Metallic bevel ring right around punch-slot
  float slotRing = (1.0 - smoothstep(0.0, 0.026, slotDist)) * step(0.0, slotDist);
  col = mix(col, vec3(0.56, 0.57, 0.62) + vec3(0.35) * diffKey, slotRing * 0.75);

  // Incandescent #FF551A -> white-hot ionization plasma front
  vec3 plasma = mix(vec3(1.0, 0.33, 0.09), vec3(1.0, 0.94, 0.86), smoothstep(0.035, 0.0, edgeDist));
  col = mix(col, plasma, ionEdge * 0.94);

  gl_FragColor = vec4(col, 1.0);
}
`

const profileCardVertex = `
precision highp float;
attribute vec3 position;
attribute vec2 uv;
uniform mat3 normalMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec2 vUv;
varying vec3 vLocalPos;
varying vec3 vNormal;
varying vec3 vViewPos;
void main() {
  vUv = uv;
  vLocalPos = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vViewPos = mv.xyz;
  vNormal = normalize(normalMatrix * vec3(0.0, 0.0, 1.0));
  gl_Position = projectionMatrix * mv;
}
`

const profileCardFragment = `
precision highp float;
uniform sampler2D tPortrait;
uniform sampler2D tOverlay;
uniform float uHasTexture;
uniform float uDissolve;
uniform float uTime;
uniform vec2 uTiltVec;
uniform vec2 uGlarePos;
uniform float uHover;
varying vec2 vUv;
varying vec3 vLocalPos;
varying vec3 vNormal;
varying vec3 vViewPos;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec3 holoSpectrum(float t) {
  // Warm editorial anodized spectrum (#FF551A ember -> champagne gold -> soft rose-platinum -> ice)
  vec3 c1 = vec3(1.00, 0.34, 0.11);
  vec3 c2 = vec3(1.00, 0.74, 0.45);
  vec3 c3 = vec3(0.96, 0.92, 0.98);
  vec3 c4 = vec3(0.58, 0.76, 1.00);
  float f = fract(t);
  if (f < 0.33) return mix(c1, c2, f / 0.33);
  if (f < 0.66) return mix(c2, c3, (f - 0.33) / 0.33);
  return mix(c3, c4, (f - 0.66) / 0.34);
}

void main() {
  // 1. Crisp rounded inner card viewport SDF
  float cardSdf = sdRoundBox(
    vLocalPos.xy,
    vec2(${(FACE_W * 0.5).toFixed(3)}, ${(FACE_H * 0.5).toFixed(3)}),
    0.188
  );
  if (cardSdf > 0.0) discard;

  // 2. Top lanyard punch-slot cutout
  float slotSdf = sdRoundBox(
    vLocalPos.xy - vec2(0.0, ${SLOT_Y.toFixed(3)}),
    vec2(${SLOT_HALF_W.toFixed(3)}, ${SLOT_HALF_H.toFixed(3)}),
    ${SLOT_HALF_H.toFixed(3)}
  );
  if (slotSdf < 0.0) discard;

  // 3. Synchronized particle dematerialization front (mapped in outer card UVs)
  vec2 cardUv = vec2(vLocalPos.x / ${CARD_W.toFixed(3)} + 0.5, vLocalPos.y / ${CARD_H.toFixed(3)} + 0.5);
  float grain = hash21(floor(cardUv * vec2(400.0, 550.0)));
  float scanCoord = (1.0 - cardUv.y) * 0.78 + (1.0 - cardUv.x) * 0.22 + (grain - 0.5) * 0.052;
  float front = uDissolve * 1.28 - 0.04;
  if (scanCoord < front) discard;

  // 4. Multi-plane optical parallax (Profile Card parallax = 6)
  vec2 parallaxBase = uTiltVec * 0.0058 * 6.0;
  vec2 centered = vUv - 0.5;

  // Plane 0: Deep architectural micro-grid foil behind sky/courtyard
  vec2 bgFoilUv = vUv + parallaxBase * 0.55;
  vec2 gridCell = abs(fract(bgFoilUv * vec2(26.0, 36.0)) - 0.5);
  float microGrid = (1.0 - smoothstep(0.46, 0.50, max(gridCell.x, gridCell.y))) * 0.045;

  // Plane 1: Portrait subject relief (separating foreground portrait from St. Petersburg courtyard)
  vec4 rawProbe = texture2D(tPortrait, vUv);
  float probeLuma = dot(rawProbe.rgb, vec3(0.299, 0.587, 0.114));
  vec2 faceDelta = (vUv - vec2(0.49, 0.62)) * vec2(1.55, 1.15);
  vec2 coatDelta = (vUv - vec2(0.51, 0.26)) * vec2(1.15, 0.95);
  float subjectMask = clamp(
    exp(-dot(faceDelta, faceDelta) * 5.2) * 0.95 +
    exp(-dot(coatDelta, coatDelta) * 2.8) * 0.85,
    0.0,
    1.0
  );
  float reliefDepth = mix(-0.36, 0.52, subjectMask) + (probeLuma - 0.45) * 0.16;
  vec2 portraitUv = clamp(vUv - parallaxBase * reliefDepth, 0.004, 0.996);

  vec3 texRgb = texture2D(tPortrait, portraitUv).rgb;
  vec3 baseSample = mix(vec3(0.08, 0.08, 0.10), texRgb, uHasTexture);
  float luma = dot(baseSample, vec3(0.299, 0.587, 0.114));

  // Natural warm-editorial studio contrast (authentic film silver + warm ivory/amber highlights)
  float toned = smoothstep(0.03, 0.96, luma);
  vec3 deepObsidian = vec3(0.028, 0.026, 0.032);
  vec3 warmMid = vec3(0.48, 0.455, 0.435);
  vec3 warmIvory = vec3(0.975, 0.952, 0.922);
  vec3 filmCol = toned < 0.5
    ? mix(deepObsidian, warmMid, toned * 2.0)
    : mix(warmMid, warmIvory, (toned - 0.5) * 2.0);
  // Blend back natural RGB nuances in case of color nuances + warm directional studio key
  vec3 col = mix(filmCol, baseSample * vec3(1.03, 0.99, 0.95), 0.35);

  // Subtle warm #FF551A studio rim wash from top-left sky (where subject gazes)
  float sunKey = exp(-length((vUv - vec2(0.18, 0.78)) * vec2(0.95, 1.1)) * 2.1);
  col += vec3(1.0, 0.42, 0.15) * sunKey * (0.075 + 0.045 * uHover);
  col += vec3(0.95, 0.65, 0.45) * microGrid * (1.0 - subjectMask * 0.72);

  // Editorial vignette & top/bottom contrast framing
  float vignette = smoothstep(0.95, 0.28, length(centered * vec2(1.12, 0.94)));
  col *= mix(0.58, 1.05, vignette);
  col *= mix(0.72, 1.0, smoothstep(1.0, 0.87, vUv.y));

  // Plane 2: Floating high-DPI frosted identity dock & HUD reticles (parallax depth = +0.62)
  vec2 hudShift = -parallaxBase * 0.56;
  vec2 hudUv = clamp(vUv + hudShift, 0.0, 1.0);
  // Soft physical drop-shadow cast by solid HUD pills/platter onto the portrait
  vec2 shadowUv = clamp(vUv + hudShift * 0.45 + vec2(0.0, 0.011), 0.0, 1.0);
  float hudShadow = smoothstep(0.55, 0.92, texture2D(tOverlay, shadowUv).a);
  col *= 1.0 - hudShadow * 0.34;

  vec4 overlay = texture2D(tOverlay, hudUv);
  col = mix(col, overlay.rgb, overlay.a);

  // Punch-slot metallic bevel collar anchored to physical slab (zero parallax drift)
  float slotBevel = (1.0 - smoothstep(0.0, 0.022, slotSdf)) * step(0.0, slotSdf);
  float slotInnerShadow = 1.0 - smoothstep(0.0, 0.048, slotSdf);
  col *= 1.0 - slotInnerShadow * 0.45;
  col = mix(col, vec3(0.72, 0.70, 0.74), slotBevel * 0.72);

  // 5. React Bits Profile Card Glare (glare = 0.45) + subtle warm holographic foil sheen
  vec2 glareUv = uGlarePos * 0.5 + 0.5;
  float glareDist = length((vUv - glareUv) * vec2(1.0, 1.32));
  float softSpot = exp(-glareDist * glareDist * 3.2);
  float diagSweep = exp(-pow(((vUv.x - glareUv.x) * 0.76 + (vUv.y - glareUv.y) * 0.65) * 3.8, 2.0));

  vec3 N = normalize(vNormal);
  vec3 V = normalize(-vViewPos);
  float fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.2);

  float holoPhase = vUv.x * 1.65 + vUv.y * 1.15 - uGlarePos.x * 0.85 - uGlarePos.y * 0.55;
  vec3 foilTint = holoSpectrum(holoPhase);
  float glareMask = (softSpot * 0.68 + diagSweep * 0.36 + fresnel * 0.35) * 0.45;
  // Keep glare natural and luminous over face, richer foil along perimeter & HUD glass
  float faceProtect = 1.0 - exp(-dot(faceDelta, faceDelta) * 6.5) * 0.42;
  vec3 glareColor = mix(vec3(1.0, 0.96, 0.92), foilTint, 0.36 + overlay.a * 0.22);
  col += glareColor * glareMask * faceProtect * (0.72 + 0.28 * uHover);

  // Crisp inner glowing hairline border (React Bits Border Glow + Profile Card rim)
  float innerRim = 1.0 - smoothstep(-0.022, 0.0, cardSdf);
  float rimHotspot = exp(-length(vUv - glareUv) * 1.55);
  vec3 rimTint = mix(vec3(1.0, 1.0, 1.0) * 0.16, vec3(1.0, 0.42, 0.16), rimHotspot * 0.82);
  col += rimTint * (1.0 - innerRim) * (0.55 + 0.45 * rimHotspot);

  // 6. Incandescent #FF551A -> white-gold ionization plasma front
  float edgeDist = scanCoord - front;
  float ionLine = (1.0 - smoothstep(0.0, 0.044, edgeDist)) * step(0.005, uDissolve);
  vec3 plasma = mix(vec3(1.0, 0.35, 0.10), vec3(1.0, 0.95, 0.88), smoothstep(0.032, 0.0, edgeDist));
  col = mix(col, plasma, ionLine * 0.92);

  float antiAlias = smoothstep(0.0, -0.009, cardSdf) * smoothstep(0.0, 0.008, slotSdf);
  gl_FragColor = vec4(col, antiAlias);
}
`

const lanyardVertex = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute vec2 uv;
uniform mat3 normalMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewPos;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vViewPos = mv.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}
`

const lanyardFragment = `
precision highp float;
uniform sampler2D tStrap;
uniform float uAlpha;
uniform float uDissolve;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewPos;

void main() {
  if (uAlpha < 0.005) discard;
  // Dissolve from bottom clasp end (vUv.y near 1.0 -> vUvRepeats) upward as lanyard unhooks
  float strapProgress = clamp(vUv.y / 4.2, 0.0, 1.0);
  float detachFront = 1.0 - smoothstep(0.08, 0.72, uDissolve) * 0.45;
  if (strapProgress > detachFront + 0.04 && uDissolve > 0.12) discard;

  vec4 tex = texture2D(tStrap, vec2(vUv.x, fract(vUv.y)));
  vec3 N = normalize(vNormal);
  vec3 V = normalize(-vViewPos);
  if (!gl_FrontFacing) N = -N;

  vec3 L = normalize(vec3(-0.38, 0.62, 0.85));
  float diff = max(dot(N, L), 0.0);
  // Satin nylon anisotropic sheen across the woven webbing
  float sheen = pow(max(dot(reflect(-L, N), V), 0.0), 10.0);
  float edgeSelvedge = smoothstep(0.38, 0.50, abs(vUv.x - 0.5));

  vec3 col = tex.rgb * (0.46 + diff * 0.72);
  col += vec3(0.85, 0.84, 0.90) * sheen * 0.18;
  col += vec3(1.0, 0.36, 0.12) * edgeSelvedge * sheen * 0.25;

  // Top viewport vignette fade so strap emerges naturally from dark top margin
  float topFade = smoothstep(0.0, 0.12, strapProgress);
  col *= mix(0.28, 1.0, topFade);

  // Subtle warm spark at bottom crimp tip during detach
  float tipSpark = smoothstep(detachFront - 0.08, detachFront + 0.02, strapProgress) * step(0.08, uDissolve);
  col = mix(col, vec3(1.0, 0.46, 0.18), tipSpark * 0.78);

  gl_FragColor = vec4(col, uAlpha);
}
`

const claspVertex = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute float aTone;
uniform mat3 normalMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec3 vNormal;
varying vec3 vViewPos;
varying float vTone;
void main() {
  vTone = aTone;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vViewPos = mv.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}
`

const claspFragment = `
precision highp float;
uniform float uDissolve;
uniform float uAlpha;
varying vec3 vNormal;
varying vec3 vViewPos;
varying float vTone;
void main() {
  if (uAlpha < 0.01 || uDissolve > 0.26) discard;
  vec3 N = normalize(vNormal);
  vec3 V = normalize(-vViewPos);
  vec3 L1 = normalize(vec3(-0.48, 0.78, 0.88));
  vec3 L2 = normalize(vec3(0.65, -0.25, 0.55));
  float diff1 = max(dot(N, L1), 0.0);
  float spec1 = pow(max(dot(reflect(-L1, N), V), 0.0), 28.0);
  float spec2 = pow(max(dot(reflect(-L2, N), V), 0.0), 14.0);
  float fres = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.5);

  // vTone = 0: brushed gunmetal collar; vTone = 1: polished titanium swivel ring
  vec3 baseMetal = mix(vec3(0.14, 0.145, 0.17), vec3(0.52, 0.53, 0.58), vTone);
  vec3 col = baseMetal * (0.38 + diff1 * 0.88);
  col += vec3(0.98, 0.96, 0.95) * spec1 * (0.45 + vTone * 0.45);
  col += vec3(1.0, 0.42, 0.16) * (spec2 * 0.28 + fres * 0.18);

  float ion = smoothstep(0.10, 0.25, uDissolve);
  col = mix(col, vec3(1.0, 0.55, 0.24), ion * 0.88);
  gl_FragColor = vec4(col, uAlpha * (1.0 - smoothstep(0.18, 0.26, uDissolve)));
}
`

const cloudVertex = `
precision highp float;
attribute vec3 aPos0;
attribute vec3 aPos1;
attribute vec3 aPos2;
attribute vec3 aPos3;
attribute vec3 aPos4;
attribute vec4 aMeta;
attribute vec4 aRole;
attribute vec4 aPart;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uTime;
uniform float uStage;
uniform float uDissolve;
uniform float uDpr;
uniform vec2 uPointer;
uniform vec3 uPrimary;
uniform vec3 uSecondary;
uniform vec3 uBadgePos;
uniform vec3 uBadgeRight;
uniform vec3 uBadgeUp;
uniform vec3 uBadgeFwd;
uniform float uCloudAlpha;

varying vec3 vColor;
varying float vAlpha;

vec3 rotateY(vec3 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
}

vec3 rotateX(vec3 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c);
}

vec3 rotateZ(vec3 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(v.x * c - v.y * s, v.x * s + v.y * c, v.z);
}

float smooth01(float x) {
  float c = clamp(x, 0.0, 1.0);
  return c * c * (3.0 - 2.0 * c);
}

vec3 getStatePos(int idx) {
  if (idx == 0) return aPos0;
  if (idx == 1) return aPos1;
  if (idx == 2) return aPos2;
  if (idx == 3) return aPos3;
  return aPos4;
}

float getStateRole(int idx) {
  if (idx == 0) return aMeta.z;
  if (idx == 1) return aRole.x;
  if (idx == 2) return aRole.y;
  if (idx == 3) return aRole.z;
  return aRole.w;
}

float getStatePart(int idx) {
  if (idx == 0) return 0.0;
  if (idx == 1) return aPart.x;
  if (idx == 2) return aPart.y;
  if (idx == 3) return aPart.z;
  return aPart.w;
}

vec3 evalAnimatedState(int stateIdx, vec3 basePos, float seed, float part, out float waveSignal) {
  vec3 p = basePos;
  waveSignal = 0.0;

  if (stateIdx == 0) {
    p.z += sin(uTime * 0.9 + seed * 18.0) * 0.022;
    // Transform Stage 0 portrait cloud into exact 3D pose of the swinging/tilting Lanyard badge
    return uBadgePos + uBadgeRight * p.x + uBadgeUp * p.y + uBadgeFwd * p.z;
  } else if (stateIdx == 1) {
    // Stage 1: Evrotekhnika: 3D Heavy Tracked Hydraulic Excavator & Laser-Graded Roadbed
    float liftA = sin(uTime * 1.12) * 0.085;
    float curlA = sin(uTime * 1.12 - 0.85) * 0.145;
    vec3 boomPivot = vec3(0.18, -0.22, -0.10);
    vec3 stickPivot = vec3(-0.98, 1.06, -0.10);

    if (part > 3.25 && part < 3.75) {
      // Dipper stick + toothed excavator bucket: curl at stick nose, then lift with main boom
      p = stickPivot + rotateZ(p - stickPivot, curlA);
      p = boomPivot + rotateZ(p - boomPivot, liftA);
      waveSignal = 0.35;
    } else if (part > 2.75 && part <= 3.25) {
      // Curved gooseneck boom & hydraulic rams
      p = boomPivot + rotateZ(p - boomPivot, liftA);
      waveSignal = 0.22;
    } else if (part > 1.75 && part < 2.25) {
      // Caterpillar track cleats subtle mechanical vibration & tread phase
      waveSignal = 0.5 + 0.5 * sin(basePos.x * 14.0 - uTime * 4.2);
    } else if (part > 3.75) {
      // Sweeping LiDAR grade-control laser across roadbed
      float scanX = sin(uTime * 0.78) * 2.15;
      waveSignal = exp(-abs(basePos.x - scanX) * 3.6);
      p.y += waveSignal * 0.035;
    }

    float yaw = 0.58 + sin(uTime * 0.34) * 0.15;
    float pitch = 0.24 + sin(uTime * 0.27) * 0.035;
    p = rotateY(rotateX(p, pitch), yaw);
  } else if (stateIdx == 2) {
    // Stage 2: Black Mesa IT: 3D Isometric Kanban Board, Gantt Timeline & Sprint Pipeline
    if (part > 1.75 && part < 2.25) {
      // Active Sprint task cards elevated in 3D depth
      p.z += 0.055 * sin(uTime * 1.55 + basePos.y * 2.4);
      waveSignal = 0.45;
    } else if (part > 2.75 && part < 3.25) {
      // Live Sprint Timeline Cursor sweeping across Gantt chart
      p.x += sin(uTime * 0.68) * 1.68;
      waveSignal = 0.92;
    } else if (part > 3.75) {
      // Task handoff arcs & dependency flow packets (Backlog -> Sprint -> QA -> Release)
      waveSignal = pow(max(0.0, 0.5 + 0.5 * sin(basePos.x * 3.4 - uTime * 3.6)), 3.0);
    }

    float yaw = -0.26 + sin(uTime * 0.32) * 0.15;
    float pitch = 0.21 + sin(uTime * 0.25) * 0.035;
    p = rotateY(rotateX(p, pitch), yaw);
  } else if (stateIdx == 3) {
    // Stage 3: Herzen University CS (09.03.01): 3D Analytical Coordinate Frame & Live Wave Manifold
    if (part > 2.75 && part < 3.25) {
      // Live multivariable calculus wave surface y = f(x, z, t)
      float r = length(basePos.xz);
      float disp = 0.76 * cos(r * 2.55 - uTime * 2.15) * exp(-r * r * 0.22);
      p.y += disp;
      waveSignal = clamp(disp * 0.85 + 0.5, 0.0, 1.0);
    } else if (part > 3.25 && part < 3.75) {
      // Vertical analytical projection plumb-lines stretching to live surface
      float r = length(basePos.xz);
      float disp = 0.76 * cos(r * 2.55 - uTime * 2.15) * exp(-r * r * 0.22);
      float hNorm = clamp((basePos.y + 1.52) / 1.52, 0.0, 1.0);
      p.y += disp * hNorm;
      waveSignal = 0.35 * hNorm;
    } else if (part > 1.75 && part < 2.25) {
      // Parametric (2,3) torus-knot trajectory phase shimmer
      float ang = atan(basePos.z, basePos.x);
      waveSignal = pow(max(0.0, 0.5 + 0.5 * sin(ang * 3.0 - uTime * 2.8)), 2.5);
    } else if (part > 3.75) {
      // Topological base contour rings synchronized with wave phase
      float r = length(basePos.xz);
      waveSignal = 0.5 + 0.5 * cos(r * 2.55 - uTime * 2.15);
    }

    float yaw = -0.54 + sin(uTime * 0.30) * 0.19;
    float pitch = 0.35 + sin(uTime * 0.24) * 0.04;
    p = rotateY(rotateX(p, pitch), yaw);
  } else {
    // Stage 4: Software Engineering: 3D IDE Laptop + Extruded </> + Mobile App + Go Backend
    if (part > 1.75 && part < 2.25) {
      // Floating 3D </> Code Emblem levitation & gentle micro-yaw
      vec3 emblemCenter = vec3(0.24, 1.34, 0.44);
      p = emblemCenter + rotateY(p - emblemCenter, sin(uTime * 0.85) * 0.14);
      p.y += sin(uTime * 1.65) * 0.065;
      waveSignal = 0.72;
    } else if (part > 2.25 && part < 2.75) {
      // Exploded Smartphone Flutter UI layers breathing in +Z
      p.z += 0.045 * sin(uTime * 1.75 + basePos.y * 2.8);
      waveSignal = 0.48;
    } else if (part > 2.75 && part < 3.25) {
      // IDE source code lines live execution / compiler scan
      waveSignal = pow(max(0.0, 0.5 + 0.5 * sin(basePos.y * 5.2 + uTime * 2.9 - basePos.x * 1.4)), 3.0);
    } else if (part > 3.75) {
      // Bidirectional API & WebSocket packets streaming across Backend <-> Web <-> Mobile
      waveSignal = pow(max(0.0, 0.5 + 0.5 * sin(basePos.x * 3.8 - uTime * 4.2 + seed * 1.2)), 4.0);
    }

    float yaw = -0.25 + sin(uTime * 0.32) * 0.16;
    float pitch = 0.22 + sin(uTime * 0.26) * 0.035;
    p = rotateY(rotateX(p, pitch), yaw);
  }
  return p;
}

vec3 evalStageTint(int stateIdx, float role, float part, float waveSignal, float seed) {
  vec3 platinum = vec3(0.93, 0.95, 1.00);
  vec3 flagship = vec3(1.00, 0.43, 0.15);
  vec3 amberGold = vec3(1.00, 0.76, 0.42);
  vec3 cyanLaser = vec3(0.38, 0.84, 1.00);
  vec3 emerald = vec3(0.32, 0.92, 0.62);

  vec3 structColor = mix(uPrimary, platinum, 0.52 + role * 0.38);
  vec3 fieldColor = mix(uSecondary, uPrimary, seed);
  vec3 col = mix(fieldColor, structColor, smoothstep(0.28, 0.82, role));

  if (stateIdx == 0) return col;

  // Part 1.0 (or articulated Stage 1 rams 3.1 / bucket teeth 3.6): Signature flagship orange-amber highlights
  bool isStage1MovingAccent = stateIdx == 1 && ((part > 3.05 && part < 3.18) || (part > 3.55 && part < 3.70));
  if ((part > 0.75 && part < 1.25) || isStage1MovingAccent) {
    col = mix(flagship, amberGold, 0.35 + 0.45 * role);
  } else if (stateIdx == 1 && part > 3.75) {
    // Stage 1 roadbed LiDAR scanbeam
    col = mix(col * 0.78, mix(cyanLaser, amberGold, 0.35), waveSignal * 0.92);
  } else if (stateIdx == 2 && part > 2.75 && part < 3.25) {
    // Stage 2 sprint timeline cursor
    col = mix(flagship, vec3(1.0, 0.92, 0.82), 0.55);
  } else if (stateIdx == 2 && part > 3.75) {
    // Stage 2 workflow handoff pulses
    col = mix(col, mix(emerald, platinum, 0.35), waveSignal * 0.85);
  } else if (stateIdx == 3 && part > 2.75 && part < 3.25) {
    // Stage 3 height-mapped multivariable mathematical manifold (sapphire -> cyan -> gold-orange crest)
    vec3 troughCol = vec3(0.28, 0.54, 0.98);
    vec3 midCol = vec3(0.46, 0.92, 0.88);
    vec3 peakCol = vec3(1.00, 0.64, 0.28);
    col = waveSignal < 0.5
      ? mix(troughCol, midCol, waveSignal * 2.0)
      : mix(midCol, peakCol, (waveSignal - 0.5) * 2.0);
    col = mix(col, platinum, 0.22);
  } else if (stateIdx == 3 && part > 3.75) {
    // Stage 3 base contour isolines
    col = mix(col * 0.76, cyanLaser, waveSignal * 0.65);
  } else if (stateIdx == 4 && part > 1.75 && part < 2.25) {
    // Stage 4 floating 3D </> code brackets
    col = mix(flagship, vec3(1.0, 0.86, 0.72), 0.42 + 0.25 * sin(uTime * 1.8));
  } else if (stateIdx == 4 && part > 2.75 && part < 3.25) {
    // Stage 4 live IDE syntax tokens
    col = mix(col, mix(cyanLaser, amberGold, step(0.55, seed)), 0.35 + waveSignal * 0.55);
  } else if (stateIdx == 4 && part > 3.75) {
    // Stage 4 live API & WebSocket stream packets
    col = mix(col * 0.75, mix(emerald, cyanLaser, 0.45), waveSignal * 0.95);
  }

  return col;
}

void main() {
  float portraitTone = aMeta.x;
  float seed = aMeta.y;

  int fromIdx = int(min(3.0, floor(uStage)));
  int toIdx = fromIdx + 1;
  float rawT = clamp(uStage - float(fromIdx), 0.0, 1.0);

  float u0 = clamp(aPos0.x / ${CARD_W.toFixed(3)} + 0.5, 0.0, 1.0);
  float v0 = clamp(aPos0.y / ${CARD_H.toFixed(3)} + 0.5, 0.0, 1.0);
  float scanCoord = (1.0 - v0) * 0.78 + (1.0 - u0) * 0.22;

  // Synchronize peel-off with badge ionization front on Stage 0 -> 1, laminar stagger on Stages 1 -> 4
  float localT = fromIdx == 0
    ? smooth01((rawT - scanCoord * 0.46) / 0.54)
    : smooth01((rawT - seed * 0.14) / 0.86);

  float roleA = getStateRole(fromIdx);
  float roleB = getStateRole(toIdx);
  float role = mix(roleA, roleB, localT);

  float partA = getStatePart(fromIdx);
  float partB = getStatePart(toIdx);

  float waveA = 0.0;
  float waveB = 0.0;
  vec3 pA = evalAnimatedState(fromIdx, getStatePos(fromIdx), seed, partA, waveA);
  vec3 pB = evalAnimatedState(toIdx, getStatePos(toIdx), seed, partB, waveB);
  float waveSignal = mix(waveA, waveB, localT);

  // Smooth 3D laminar curl arc during transitions (never collapses through center)
  float arc = sin(localT * 3.14159265);
  vec3 mid = mix(pA, pB, localT);
  vec3 swirlAxis = normalize(vec3(-mid.z, mid.y * 0.35 + (seed - 0.5) * 0.6, mid.x) + vec3(0.001));
  float travelDist = length(pB - pA);
  vec3 pos = mid + swirlAxis * arc * min(0.85, travelDist * 0.22) * (0.65 + seed * 0.7);

  // Subtle interactive 3D cursor repulsion & ripple once particles detach
  float detachMask = uStage < 0.65 ? smooth01(uDissolve * 1.4) : 1.0;
  vec3 cursorCenter = vec3(uPointer.x * 2.2, -uPointer.y * 2.2, 0.4);
  vec3 diff = pos - cursorCenter;
  float dist = length(diff);
  if (dist < 1.65 && dist > 0.001) {
    float push = pow(1.0 - dist / 1.65, 2.0) * 0.24 * detachMask;
    pos += (diff / dist) * push;
  }

  // Stage 0 badge integration: particles remain dormant until scanline crosses each portrait point
  float front = uDissolve * 1.28 - 0.04;
  float released = smoothstep(front - 0.05, front + 0.02, scanCoord);
  float idleContour = step(0.90, seed) * step(0.62, role) * 0.14;
  float stage0Visibility = uStage < 0.98
    ? mix(1.0 - released + idleContour * released, 1.0, smoothstep(0.54, 0.92, uStage))
    : 1.0;
  float ionFlash = (1.0 - smoothstep(0.0, 0.078, abs(scanCoord - front))) * step(0.005, uDissolve) * (1.0 - step(0.95, uStage));

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  // Depth-of-field & crisp CAD micro-point sizing
  float viewDepth = -mvPosition.z;
  float focalFade = clamp(1.24 - abs(pos.z) * 0.12, 0.52, 1.15);
  float scanPulse = 0.88 + 0.12 * sin(uTime * 1.9 + pos.x * 1.7 + pos.y * 1.5 + seed * 9.0);

  vec3 colA = evalStageTint(fromIdx, roleA, partA, waveA, seed);
  vec3 colB = evalStageTint(toIdx, roleB, partB, waveB, seed);
  vec3 targetColor = mix(colA, colB, localT);

  // Warm studio silver-ivory & #FF551A ember portrait tone morphing into engineering palette
  vec3 portraitCol = mix(vec3(0.46, 0.38, 0.34), vec3(0.98, 0.95, 0.90), portraitTone);
  float portraitMix = clamp(1.0 - uStage * 1.35, 0.0, 1.0);
  float cadClarity = 1.0 - portraitMix;

  vColor = mix(targetColor, portraitCol, portraitMix);
  vec3 plasmaFlash = mix(vec3(1.0, 0.36, 0.11), vec3(1.0, 0.93, 0.85), 0.48);
  vColor = mix(vColor, plasmaFlash, ionFlash * 0.90);

  // Boost structural CAD edge crispness on Stages 1..4 while keeping Stage 0 100% untouched
  float stage0Alpha = (0.11 + role * 0.19 + portraitTone * 0.08 * portraitMix) * scanPulse * focalFade;
  float cadEdgeAlpha = (0.10 + pow(max(0.0, role), 1.45) * 0.44 + waveSignal * 0.18) * scanPulse * focalFade;
  float baseAlpha = mix(stage0Alpha, cadEdgeAlpha, cadClarity);
  vAlpha = clamp((baseAlpha + ionFlash * 0.46) * stage0Visibility, 0.0, 0.92) * uCloudAlpha;

  float sizeWeight = mix(aMeta.w, 0.25 + role * 0.72 + waveSignal * 0.22, cadClarity);
  float ptSize = (1.05 + sizeWeight * 1.48 + ionFlash * 1.45) * (0.86 + arc * 0.16);
  gl_PointSize = ptSize * uDpr * (11.8 / max(5.5, viewDepth));
}
`

const cloudFragment = `
precision highp float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  if (vAlpha < 0.006) discard;
  vec2 p = gl_PointCoord - 0.5;
  float r = length(p);
  if (r > 0.5) discard;
  float pin = 1.0 - smoothstep(0.0, 0.24, r);
  float soft = 1.0 - smoothstep(0.10, 0.5, r);
  float intensity = pin * 0.88 + soft * 0.22;
  gl_FragColor = vec4(vColor * (0.88 + pin * 0.46), intensity * vAlpha);
}
`

type PointRecord = {
  x: number
  y: number
  z: number
  role: number
  tone: number
  size: number
  part?: number
}

function hash1(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return s - Math.floor(s)
}

function rot3(
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  rz = 0,
): [number, number, number] {
  const cx = Math.cos(rx)
  const sx = Math.sin(rx)
  const y1 = y * cx - z * sx
  const z1 = y * sx + z * cx

  const cy = Math.cos(ry)
  const sy = Math.sin(ry)
  const x2 = x * cy + z1 * sy
  const z2 = -x * sy + z1 * cy

  if (rz === 0) return [x2, y1, z2]
  const cz = Math.cos(rz)
  const sz = Math.sin(rz)
  return [x2 * cz - y1 * sz, x2 * sz + y1 * cz, z2]
}

function spatialKey(p: { x: number; y: number; z: number }) {
  return -p.y * 2.4 - p.x * 0.85 + p.z * 0.2
}

function finalizeCloud(points: PointRecord[], targetCount = PARTICLE_COUNT): PointRecord[] {
  const out = points.slice(0, targetCount)
  let seed = 1
  while (out.length < targetCount) {
    const src = points[seed % Math.max(1, points.length)] ?? { x: 0, y: 0, z: 0, role: 0.4, tone: 0.5, size: 0.5 }
    const jx = (hash1(seed * 1.13) - 0.5) * 0.03
    const jy = (hash1(seed * 2.29) - 0.5) * 0.03
    const jz = (hash1(seed * 3.47) - 0.5) * 0.03
    out.push({ ...src, x: src.x + jx, y: src.y + jy, z: src.z + jz })
    seed += 1
  }
  out.sort((a, b) => spatialKey(a) - spatialKey(b))
  return out
}

function finalizeStageCloud(
  points: PointRecord[],
  viewPitch: number,
  viewYaw: number,
  targetCount = PARTICLE_COUNT,
): PointRecord[] {
  const out: PointRecord[] = []
  const srcLen = Math.max(1, points.length)

  if (points.length >= targetCount) {
    // Uniform stride subsampling so every structural part is preserved proportionally
    for (let i = 0; i < targetCount; i += 1) {
      const idx = Math.min(srcLen - 1, Math.floor((i * srcLen) / targetCount))
      out.push(points[idx])
    }
  } else {
    for (let i = 0; i < points.length; i += 1) {
      out.push(points[i])
    }
    let seed = 1
    while (out.length < targetCount) {
      const src = points[(seed * 7919) % srcLen]
      const spread = src.role > 0.75 ? 0.008 : 0.016
      const jx = (hash1(seed * 1.13) - 0.5) * spread
      const jy = (hash1(seed * 2.29) - 0.5) * spread
      const jz = (hash1(seed * 3.47) - 0.5) * spread
      out.push({ ...src, x: src.x + jx, y: src.y + jy, z: src.z + jz })
      seed += 1
    }
  }

  // Sort by screen-projected spatial order so laminar morphs never criss-cross
  out.sort((a, b) => {
    const [ax, ay, az] = rot3(a.x, a.y, a.z, viewPitch, viewYaw)
    const [bx, by, bz] = rot3(b.x, b.y, b.z, viewPitch, viewYaw)
    return (-ay * 2.4 - ax * 0.85 + az * 0.2) - (-by * 2.4 - bx * 0.85 + bz * 0.2)
  })
  return out
}

function addLine(
  list: PointRecord[],
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  count: number,
  role = 0.92,
  jitter = 0.004,
  part = 0,
) {
  const base = list.length
  const n = Math.max(2, count)
  for (let i = 0; i < n; i += 1) {
    const t = i / (n - 1)
    const h = base + i
    list.push({
      x: ax + (bx - ax) * t + (hash1(h * 1.7) - 0.5) * jitter,
      y: ay + (by - ay) * t + (hash1(h * 2.9) - 0.5) * jitter,
      z: az + (bz - az) * t + (hash1(h * 4.3) - 0.5) * jitter,
      role,
      tone: 0.78,
      size: role > 0.85 ? 0.72 : 0.45,
      part,
    })
  }
}

function addBezier3(
  list: PointRecord[],
  p0: readonly [number, number, number],
  p1: readonly [number, number, number],
  p2: readonly [number, number, number],
  count: number,
  role = 0.92,
  jitter = 0.004,
  part = 0,
) {
  const base = list.length
  const n = Math.max(3, count)
  for (let i = 0; i < n; i += 1) {
    const t = i / (n - 1)
    const u = 1 - t
    const h = base + i
    list.push({
      x: u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0] + (hash1(h * 1.9) - 0.5) * jitter,
      y: u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1] + (hash1(h * 3.1) - 0.5) * jitter,
      z: u * u * p0[2] + 2 * u * t * p1[2] + t * t * p2[2] + (hash1(h * 4.7) - 0.5) * jitter,
      role,
      tone: 0.78,
      size: role > 0.85 ? 0.72 : 0.45,
      part,
    })
  }
}

function addRectZ(
  list: PointRecord[],
  cx: number,
  cy: number,
  z: number,
  w: number,
  h: number,
  density: number,
  role = 0.9,
  part = 0,
) {
  const hw = w * 0.5
  const hh = h * 0.5
  const nx = Math.max(4, Math.round(w * density))
  const ny = Math.max(4, Math.round(h * density))
  addLine(list, cx - hw, cy - hh, z, cx + hw, cy - hh, z, nx, role, 0.003, part)
  addLine(list, cx + hw, cy - hh, z, cx + hw, cy + hh, z, ny, role, 0.003, part)
  addLine(list, cx + hw, cy + hh, z, cx - hw, cy + hh, z, nx, role, 0.003, part)
  addLine(list, cx - hw, cy + hh, z, cx - hw, cy - hh, z, ny, role, 0.003, part)
}

function addRectY(
  list: PointRecord[],
  cx: number,
  y: number,
  cz: number,
  w: number,
  d: number,
  density: number,
  role = 0.9,
  part = 0,
) {
  const hw = w * 0.5
  const hd = d * 0.5
  const nx = Math.max(4, Math.round(w * density))
  const nz = Math.max(4, Math.round(d * density))
  addLine(list, cx - hw, y, cz - hd, cx + hw, y, cz - hd, nx, role, 0.003, part)
  addLine(list, cx + hw, y, cz - hd, cx + hw, y, cz + hd, nz, role, 0.003, part)
  addLine(list, cx + hw, y, cz + hd, cx - hw, y, cz + hd, nx, role, 0.003, part)
  addLine(list, cx - hw, y, cz + hd, cx - hw, y, cz - hd, nz, role, 0.003, part)
}

function addBoxWire(
  list: PointRecord[],
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  d: number,
  density: number,
  role = 0.92,
  part = 0,
) {
  const hw = w * 0.5
  const hh = h * 0.5
  const hd = d * 0.5
  const nx = Math.max(3, Math.round(w * density))
  const ny = Math.max(3, Math.round(h * density))
  const nz = Math.max(3, Math.round(d * density))

  addRectZ(list, cx, cy, cz - hd, w, h, density, role, part)
  addRectZ(list, cx, cy, cz + hd, w, h, density, role, part)
  addLine(list, cx - hw, cy - hh, cz - hd, cx - hw, cy - hh, cz + hd, nz, role, 0.003, part)
  addLine(list, cx + hw, cy - hh, cz - hd, cx + hw, cy - hh, cz + hd, nz, role, 0.003, part)
  addLine(list, cx + hw, cy + hh, cz - hd, cx + hw, cy + hh, cz + hd, nz, role, 0.003, part)
  addLine(list, cx - hw, cy + hh, cz - hd, cx - hw, cy + hh, cz + hd, nz, role, 0.003, part)
  void nx
  void ny
}

function addCircle3D(
  list: PointRecord[],
  cx: number,
  cy: number,
  cz: number,
  uVec: readonly [number, number, number],
  vVec: readonly [number, number, number],
  r: number,
  count: number,
  role = 0.9,
  part = 0,
  aStart = 0,
  aEnd = Math.PI * 2,
) {
  const base = list.length
  const closed = Math.abs(aEnd - aStart - Math.PI * 2) < 0.001
  const n = Math.max(4, count)
  for (let i = 0; i < n; i += 1) {
    const frac = closed ? i / n : i / (n - 1)
    const a = aStart + (aEnd - aStart) * frac
    const ca = Math.cos(a) * r
    const sa = Math.sin(a) * r
    const h = base + i
    list.push({
      x: cx + uVec[0] * ca + vVec[0] * sa + (hash1(h * 2.1) - 0.5) * 0.003,
      y: cy + uVec[1] * ca + vVec[1] * sa + (hash1(h * 3.3) - 0.5) * 0.003,
      z: cz + uVec[2] * ca + vVec[2] * sa + (hash1(h * 5.1) - 0.5) * 0.003,
      role,
      tone: 0.8,
      size: role > 0.85 ? 0.72 : 0.45,
      part,
    })
  }
}

function buildInitialPortraitGrid(): PointRecord[] {
  const pts: PointRecord[] = []
  const cols = 150
  const rows = 213
  for (let r = 0; r < rows && pts.length < PARTICLE_COUNT; r += 1) {
    for (let c = 0; c < cols && pts.length < PARTICLE_COUNT; c += 1) {
      const u = (c + 0.5) / cols
      const v = (r + 0.5) / rows
      pts.push({
        x: (u - 0.5) * FACE_W,
        y: (v - 0.5) * FACE_H,
        z: 0.072,
        role: 0.65,
        tone: 0.6,
        size: 0.5,
      })
    }
  }
  return finalizeCloud(pts)
}

function samplePortraitImageToCloud(img: HTMLImageElement): PointRecord[] {
  const w = 236
  const h = 326
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return buildInitialPortraitGrid()

  ctx.drawImage(img, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h).data
  const totalPixels = w * h
  const luma = new Float32Array(totalPixels)

  for (let i = 0; i < totalPixels; i += 1) {
    const idx = i * 4
    luma[i] = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255
  }

  const cdf = new Float32Array(totalPixels)
  const edges = new Float32Array(totalPixels)
  let running = 0

  for (let y = 0; y < h; y += 1) {
    const ny = 1 - (y + 0.5) / h
    for (let x = 0; x < w; x += 1) {
      const nx = (x + 0.5) / w
      const i = y * w + x
      const xm = Math.max(0, x - 1)
      const xp = Math.min(w - 1, x + 1)
      const ym = Math.max(0, y - 1)
      const yp = Math.min(h - 1, y + 1)

      const gx = luma[y * w + xp] - luma[y * w + xm]
      const gy = luma[yp * w + x] - luma[ym * w + x]
      const edge = Math.min(1, Math.hypot(gx, gy) * 2.8)
      edges[i] = edge

      // Emphasize facial region, coat edges, and architectural contours
      const dx = (nx - 0.48) * 1.45
      const dy = (ny - 0.52) * 1.05
      const subjectMask = Math.exp(-(dx * dx + dy * dy) * 2.6)
      const weight = 0.12 + edge * 3.6 + subjectMask * 0.72 + (1 - Math.abs(luma[i] - 0.42)) * 0.42
      running += weight
      cdf[i] = running
    }
  }

  const pts: PointRecord[] = []
  for (let k = 0; k < PARTICLE_COUNT; k += 1) {
    const target = ((k + hash1(k * 3.17)) / PARTICLE_COUNT) * running
    let lo = 0
    let hi = totalPixels - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (cdf[mid] < target) lo = mid + 1
      else hi = mid
    }
    const py = Math.floor(lo / w)
    const px = lo - py * w
    const jx = hash1(k * 5.31) - 0.5
    const jy = hash1(k * 7.73) - 0.5
    const u = (px + 0.5 + jx) / w
    const v = 1 - (py + 0.5 + jy) / h
    const L = luma[lo]
    const E = edges[lo]

    pts.push({
      x: (u - 0.5) * FACE_W,
      y: (v - 0.5) * FACE_H,
      z: 0.068 + (L - 0.42) * 0.22 + E * 0.10,
      role: Math.min(1, 0.35 + E * 0.9),
      tone: Math.min(1, Math.max(0.08, L * 0.92 + E * 0.28)),
      size: Math.min(1, 0.28 + E * 0.65 + L * 0.2),
    })
  }

  return finalizeCloud(pts)
}

// ============================================================================
// STAGE 01: EVROTEKHNIKA: 3D HEAVY TRACKED ROAD EXCAVATOR, DOZER BLADE & ROADBED
// ============================================================================
function buildStage1RoadMachinery(): PointRecord[] {
  const raw: PointRecord[] = []

  // 1. Graded Highway Roadbed Deck & Sub-base Strata (y = -1.32)
  const roadW = 4.68
  const roadD = 2.42
  const yRoad = -1.32
  const ySub = -1.45
  addRectY(raw, -0.04, yRoad, 0, roadW, roadD, 58, 0.88, 0)
  addRectY(raw, -0.04, ySub, 0, roadW, roadD, 40, 0.56, 0)
  // Roadbed cross-section vertical corner & station posts
  for (let s = -3; s <= 3; s += 1) {
    const sx = -0.04 + (s / 3) * (roadW * 0.5)
    addLine(raw, sx, ySub, -roadD * 0.5, sx, yRoad, -roadD * 0.5, 9, 0.68, 0.002, 0)
    addLine(raw, sx, ySub, roadD * 0.5, sx, yRoad, roadD * 0.5, 9, 0.68, 0.002, 0)
  }
  // Highway dashed centerline markings along z = 0 (part = 1.0 warm road-marking highlight)
  for (let d = 0; d < 7; d += 1) {
    const dx0 = -2.14 + d * 0.68
    addRectY(raw, dx0 + 0.19, yRoad + 0.006, 0, 0.38, 0.085, 95, 0.96, 1)
    addLine(raw, dx0, yRoad + 0.006, 0, dx0 + 0.38, yRoad + 0.006, 0, 34, 0.92, 0.002, 1)
  }
  // Longitudinal & transverse LiDAR grade-control scan grid (part = 4.0)
  for (let gz = -4; gz <= 4; gz += 1) {
    if (gz === 0) continue
    const zLine = (gz / 4.4) * (roadD * 0.5)
    addLine(raw, -2.36, yRoad, zLine, 2.28, yRoad, zLine, 145, 0.44, 0.003, 4)
  }
  for (let gx = -8; gx <= 8; gx += 1) {
    const xLine = -0.04 + (gx / 8) * (roadW * 0.49)
    addLine(raw, xLine, yRoad, -roadD * 0.49, xLine, yRoad, roadD * 0.49, 78, 0.42, 0.003, 4)
  }

  // 2. Dual Heavy Caterpillar Track Assemblies (left z = -0.68, right z = +0.68)
  const xFront = -0.32
  const xRear = 1.04
  const yTrack = -1.05
  const rTrack = 0.255
  const trackHalfW = 0.155
  const trackSpan = xRear - xFront

  ;[-0.68, 0.68].forEach((tz) => {
    // Inner & outer stadium track perimeter loops
    ;[-trackHalfW, trackHalfW].forEach((zOff) => {
      const zSide = tz + zOff
      addLine(raw, xFront, yTrack + rTrack, zSide, xRear, yTrack + rTrack, zSide, 78, 0.94, 0.002, 0)
      addLine(raw, xFront, yTrack - rTrack, zSide, xRear, yTrack - rTrack, zSide, 78, 0.94, 0.002, 0)
      addCircle3D(raw, xFront, yTrack, zSide, [1, 0, 0], [0, 1, 0], rTrack, 42, 0.94, 0, Math.PI * 0.5, Math.PI * 1.5)
      addCircle3D(raw, xRear, yTrack, zSide, [1, 0, 0], [0, 1, 0], rTrack, 42, 0.94, 0, -Math.PI * 0.5, Math.PI * 0.5)
    })

    // 26 3D Grouser track cleats (траки гусениц, part = 2.0) wrapping stadium perimeter
    const perim = 2 * trackSpan + 2 * Math.PI * rTrack
    const shoeCount = 26
    for (let s = 0; s < shoeCount; s += 1) {
      const dist = (s / shoeCount) * perim
      let sx = 0
      let sy = 0
      if (dist < trackSpan) {
        sx = xFront + dist
        sy = yTrack + rTrack + 0.014
      } else if (dist < trackSpan + Math.PI * rTrack) {
        const a = Math.PI * 0.5 - (dist - trackSpan) / rTrack
        sx = xRear + Math.cos(a) * (rTrack + 0.014)
        sy = yTrack + Math.sin(a) * (rTrack + 0.014)
      } else if (dist < 2 * trackSpan + Math.PI * rTrack) {
        const d2 = dist - (trackSpan + Math.PI * rTrack)
        sx = xRear - d2
        sy = yTrack - rTrack - 0.014
      } else {
        const a = Math.PI * 1.5 - (dist - (2 * trackSpan + Math.PI * rTrack)) / rTrack
        sx = xFront + Math.cos(a) * (rTrack + 0.014)
        sy = yTrack + Math.sin(a) * (rTrack + 0.014)
      }
      addLine(raw, sx, sy, tz - trackHalfW - 0.015, sx, sy, tz + trackHalfW + 0.015, 22, 0.88, 0.002, 2)
    }

    // Rear drive sprocket (with spokes & hub), front idler wheel & 4 bottom road rollers
    addCircle3D(raw, xRear, yTrack, tz + trackHalfW * 0.75, [1, 0, 0], [0, 1, 0], rTrack * 0.78, 44, 0.9, 1)
    addCircle3D(raw, xRear, yTrack, tz + trackHalfW * 0.75, [1, 0, 0], [0, 1, 0], rTrack * 0.34, 24, 0.92, 1)
    for (let sp = 0; sp < 6; sp += 1) {
      const sa = (sp / 6) * Math.PI * 2
      addLine(
        raw,
        xRear + Math.cos(sa) * 0.06,
        yTrack + Math.sin(sa) * 0.06,
        tz + trackHalfW * 0.75,
        xRear + Math.cos(sa) * (rTrack * 0.76),
        yTrack + Math.sin(sa) * (rTrack * 0.76),
        tz + trackHalfW * 0.75,
        10,
        0.82,
        0.002,
        1,
      )
    }
    addCircle3D(raw, xFront, yTrack, tz + trackHalfW * 0.75, [1, 0, 0], [0, 1, 0], rTrack * 0.74, 38, 0.86, 0)
    for (let rw = 0; rw < 4; rw += 1) {
      const rx = xFront + 0.28 + rw * 0.27
      addCircle3D(raw, rx, yTrack - 0.09, tz + trackHalfW * 0.7, [1, 0, 0], [0, 1, 0], 0.11, 24, 0.8, 0)
    }
    // Side track frame beam
    addBoxWire(raw, (xFront + xRear) * 0.5, yTrack, tz, trackSpan * 0.92, 0.18, trackHalfW * 1.4, 38, 0.76, 0)
  })

  // Central H-frame undercarriage & heavy slewing ring turntable
  addBoxWire(raw, 0.36, -0.94, 0, 0.72, 0.18, 1.08, 42, 0.84, 0)
  addCircle3D(raw, 0.38, -0.74, 0, [1, 0, 0], [0, 0, 1], 0.52, 95, 0.94, 1)
  addCircle3D(raw, 0.38, -0.69, 0, [1, 0, 0], [0, 0, 1], 0.52, 95, 0.88, 0)

  // 3. Front Hydraulic Road-Grading Dozer Blade (Дорожный отвал)
  const bladeX = -1.04
  for (let bzIdx = 0; bzIdx <= 14; bzIdx += 1) {
    const bz = -0.88 + (bzIdx / 14) * 1.76
    addBezier3(
      raw,
      [bladeX - 0.06, -1.29, bz],
      [bladeX + 0.10, -1.08, bz],
      [bladeX - 0.03, -0.86, bz],
      24,
      bzIdx === 0 || bzIdx === 14 ? 0.96 : 0.72,
      0.002,
      bzIdx === 0 || bzIdx === 14 ? 1 : 0,
    )
  }
  addLine(raw, bladeX - 0.06, -1.29, -0.88, bladeX - 0.06, -1.29, 0.88, 130, 0.98, 0.002, 1)
  addLine(raw, bladeX - 0.03, -0.86, -0.88, bladeX - 0.03, -0.86, 0.88, 120, 0.94, 0.002, 0)
  addLine(raw, bladeX + 0.08, -1.08, -0.88, bladeX + 0.08, -1.08, 0.88, 95, 0.75, 0.002, 0)
  // Blade push arms & hydraulic lift cylinders
  ;[-0.42, 0.42].forEach((az) => {
    addLine(raw, -0.18, -1.02, az, bladeX + 0.06, -1.16, az, 46, 0.88, 0.003, 0)
    addLine(raw, -0.24, -0.84, az * 0.75, bladeX + 0.02, -0.94, az * 0.75, 42, 0.94, 0.003, 1)
  })

  // 4. Upper Rotating House, Engine Deck, Counterweight & Panoramic Operator Cab
  // Lower upper-deck platform
  addBoxWire(raw, 0.56, -0.56, 0, 1.96, 0.22, 1.44, 46, 0.92, 0)
  // Engine compartment & curved rear counterweight (mx = +0.36..+1.62)
  addBoxWire(raw, 0.98, -0.16, -0.06, 1.24, 0.58, 1.32, 44, 0.90, 0)
  // Rear curved counterweight ribs & warning stripes (part = 1.0)
  for (let cw = 0; cw <= 6; cw += 1) {
    const cy = -0.44 + (cw / 6) * 0.54
    addBezier3(
      raw,
      [1.48, cy, -0.68],
      [1.76, cy, 0],
      [1.48, cy, 0.68],
      56,
      cw === 0 || cw === 6 ? 0.96 : 0.76,
      0.002,
      cw === 2 || cw === 4 ? 1 : 0,
    )
  }
  // Side engine cooling louvers
  for (let lv = 0; lv < 5; lv += 1) {
    const ly = -0.32 + lv * 0.09
    addLine(raw, 0.58, ly, 0.60, 1.28, ly, 0.60, 42, 0.74, 0.002, 0)
    addLine(raw, 0.58, ly, -0.72, 1.28, ly, -0.72, 42, 0.68, 0.002, 0)
  }
  // Exhaust stack cylinder & top safety handrail
  for (let ex = 0; ex < 6; ex += 1) {
    const ea = (ex / 6) * Math.PI * 2
    addLine(
      raw,
      1.08 + Math.cos(ea) * 0.055,
      0.13,
      -0.36 + Math.sin(ea) * 0.055,
      1.08 + Math.cos(ea) * 0.055,
      0.66,
      -0.36 + Math.sin(ea) * 0.055,
      26,
      0.9,
      0.002,
      0,
    )
  }
  addLine(raw, 1.08, 0.66, -0.36, 1.20, 0.74, -0.36, 14, 0.92, 0.002, 1)
  addLine(raw, 0.45, 0.30, -0.68, 1.24, 0.30, -0.68, 44, 0.84, 0.002, 0)
  addLine(raw, 0.45, 0.13, -0.68, 0.45, 0.30, -0.68, 14, 0.84, 0.002, 0)
  addLine(raw, 1.24, 0.13, -0.68, 1.24, 0.30, -0.68, 14, 0.84, 0.002, 0)

  // Panoramic Operator Cab on viewer-facing side (+Z, front -X)
  const cabZ0 = 0.08
  const cabZ1 = 0.72
  const cabY0 = -0.45
  const cabY1 = 0.62
  const cabXBack = 0.38
  const cabXBot = -0.40
  const cabXTop = -0.20
  ;[cabZ0, cabZ1].forEach((cz) => {
    // Raked front A-pillar, roof, rear B-pillar, sill, door mullion
    addLine(raw, cabXBot, cabY0, cz, cabXTop, cabY1, cz, 68, 0.98, 0.002, 0)
    addLine(raw, cabXTop, cabY1, cz, cabXBack, cabY1, cz, 48, 0.98, 0.002, 0)
    addLine(raw, cabXBack, cabY1, cz, cabXBack, cabY0, cz, 64, 0.96, 0.002, 0)
    addLine(raw, cabXBot, cabY0, cz, cabXBack, cabY0, cz, 52, 0.94, 0.002, 0)
    addLine(raw, 0.04, cabY0, cz, 0.10, cabY1, cz, 56, 0.82, 0.002, 0)
  })
  // Transverse cab crossbars, windshield frame & roof beacon
  addLine(raw, cabXBot, cabY0, cabZ0, cabXBot, cabY0, cabZ1, 42, 0.94, 0.002, 0)
  addLine(raw, cabXTop, cabY1, cabZ0, cabXTop, cabY1, cabZ1, 46, 0.98, 0.002, 0)
  addLine(raw, cabXBack, cabY1, cabZ0, cabXBack, cabY1, cabZ1, 42, 0.94, 0.002, 0)
  addLine(raw, -0.32, -0.02, cabZ0, -0.32, -0.02, cabZ1, 36, 0.78, 0.002, 0)
  // Roof amber safety beacon (part = 1.0)
  addCircle3D(raw, 0.24, cabY1 + 0.07, (cabZ0 + cabZ1) * 0.5, [1, 0, 0], [0, 0, 1], 0.065, 28, 1.0, 1)
  addCircle3D(raw, 0.24, cabY1 + 0.12, (cabZ0 + cabZ1) * 0.5, [1, 0, 0], [0, 0, 1], 0.05, 24, 1.0, 1)
  // Operator seat & dual hydraulic control joysticks inside cab
  addBoxWire(raw, 0.08, -0.22, 0.40, 0.24, 0.22, 0.24, 34, 0.68, 0)
  addBoxWire(raw, 0.17, 0.06, 0.40, 0.08, 0.34, 0.22, 34, 0.72, 0)
  addLine(raw, -0.10, -0.28, 0.28, -0.16, -0.04, 0.28, 16, 0.86, 0.002, 1)
  addLine(raw, -0.10, -0.28, 0.52, -0.16, -0.04, 0.52, 16, 0.86, 0.002, 1)

  // 5. Articulated Curved Gooseneck Boom (part = 3.0, hinged at (0.18, -0.22, -0.10))
  const bzCenter = -0.12
  const bHalfW = 0.115
  const boomFoot: [number, number, number] = [0.18, -0.22, bzCenter]
  const boomApexTop: [number, number, number] = [-0.34, 1.44, bzCenter]
  const boomApexBot: [number, number, number] = [-0.26, 1.04, bzCenter]
  const boomNose: [number, number, number] = [-0.98, 1.06, bzCenter]

  ;[-bHalfW, bHalfW].forEach((zOff) => {
    const zSide = bzCenter + zOff
    // Top & bottom curved boom chords
    addBezier3(raw, [boomFoot[0] - 0.06, boomFoot[1] + 0.16, zSide], [boomApexTop[0], boomApexTop[1], zSide], [boomNose[0], boomNose[1] + 0.09, zSide], 135, 0.98, 0.002, 3)
    addBezier3(raw, [boomFoot[0] + 0.06, boomFoot[1] - 0.08, zSide], [boomApexBot[0], boomApexBot[1], zSide], [boomNose[0], boomNose[1] - 0.09, zSide], 135, 0.98, 0.002, 3)
  })
  // Boom cross-bulkheads & internal truss diagonals
  for (let s = 0; s <= 12; s += 1) {
    const t = s / 12
    const u = 1 - t
    const tx = u * u * (boomFoot[0] - 0.06) + 2 * u * t * boomApexTop[0] + t * t * boomNose[0]
    const ty = u * u * (boomFoot[1] + 0.16) + 2 * u * t * boomApexTop[1] + t * t * (boomNose[1] + 0.09)
    const bx = u * u * (boomFoot[0] + 0.06) + 2 * u * t * boomApexBot[0] + t * t * boomNose[0]
    const by = u * u * (boomFoot[1] - 0.08) + 2 * u * t * boomApexBot[1] + t * t * (boomNose[1] - 0.09)
    addLine(raw, tx, ty, bzCenter - bHalfW, tx, ty, bzCenter + bHalfW, 14, 0.86, 0.002, 3)
    addLine(raw, bx, by, bzCenter - bHalfW, bx, by, bzCenter + bHalfW, 14, 0.86, 0.002, 3)
    addLine(raw, tx, ty, bzCenter - bHalfW, bx, by, bzCenter - bHalfW, 16, 0.82, 0.002, 3)
    addLine(raw, tx, ty, bzCenter + bHalfW, bx, by, bzCenter + bHalfW, 16, 0.82, 0.002, 3)
  }
  // Twin Boom Hydraulic Lift Cylinders (part = 3.0 & 1.0) + Top Stick Hydraulic Ram
  ;[-0.17, 0.17].forEach((czOff) => {
    const cz = bzCenter + czOff
    addLine(raw, 0.02, -0.44, cz, -0.14, 0.24, cz, 48, 0.96, 0.004, 1)
    addLine(raw, -0.14, 0.24, cz, -0.28, 0.86, cz, 44, 0.98, 0.002, 3)
  })
  // Stick hydraulic cylinder atop boom (part = 3.1 -> moves with boom + amber highlight)
  addLine(raw, -0.26, 1.28, bzCenter, -0.68, 1.34, bzCenter, 52, 0.96, 0.004, 3.1)
  addLine(raw, -0.68, 1.34, bzCenter, -1.08, 1.32, bzCenter, 44, 0.98, 0.002, 3)

  // 6. Tapered Dipper Stick & Curved Toothed Excavator Bucket (part = 3.5, hinged at (-0.98, 1.06, -0.10))
  const wristX = -1.66
  const wristY = -0.32
  const sHalfW = 0.09
  ;[-sHalfW, sHalfW].forEach((zOff) => {
    const zs = bzCenter + zOff
    // Stick horn above pivot -> stick nose -> wrist
    addLine(raw, -1.08, 1.32, zs, -0.90, 1.04, zs, 28, 0.96, 0.002, 3.5)
    addLine(raw, -1.08, 1.32, zs, wristX - 0.06, wristY + 0.04, zs, 96, 0.98, 0.002, 3.5)
    addLine(raw, -0.90, 1.04, zs, wristX + 0.07, wristY - 0.04, zs, 92, 0.98, 0.002, 3.5)
  })
  for (let st = 0; st <= 7; st += 1) {
    const f = st / 7
    const sx1 = mix(-1.06, wristX - 0.05, f)
    const sy1 = mix(1.26, wristY + 0.04, f)
    const sx2 = mix(-0.90, wristX + 0.06, f)
    const sy2 = mix(1.04, wristY - 0.04, f)
    addLine(raw, sx1, sy1, bzCenter - sHalfW, sx1, sy1, bzCenter + sHalfW, 12, 0.84, 0.002, 3.5)
    addLine(raw, sx1, sy1, bzCenter + sHalfW, sx2, sy2, bzCenter + sHalfW, 14, 0.82, 0.002, 3.5)
  }
  // Bucket hydraulic cylinder along stick spine & H-link wrist linkage
  addLine(raw, -1.12, 1.18, bzCenter, -1.44, 0.50, bzCenter, 46, 0.94, 0.004, 3.5)
  addLine(raw, -1.44, 0.50, bzCenter, -1.78, -0.06, bzCenter, 42, 0.96, 0.002, 3.5)
  addLine(raw, -1.78, -0.06, bzCenter, -1.80, -0.36, bzCenter, 24, 0.92, 0.002, 3.5)

  // Curved C-shell Excavator Bucket (`width = 0.58` centered at bzCenter)
  const bktHalfW = 0.29
  for (let rib = 0; rib <= 10; rib += 1) {
    const rz = bzCenter - bktHalfW + (rib / 10) * (bktHalfW * 2)
    const isEdge = rib === 0 || rib === 10
    // Upper bucket ear -> curved back shell -> bottom cutting lip
    addBezier3(
      raw,
      [wristX, wristY, rz],
      [-2.08, -0.44, rz],
      [-1.92, -0.88, rz],
      isEdge ? 54 : 32,
      isEdge ? 0.99 : 0.78,
      0.002,
      3.5,
    )
    addBezier3(
      raw,
      [-1.92, -0.88, rz],
      [-1.68, -1.04, rz],
      [-1.36, -0.94, rz],
      isEdge ? 44 : 26,
      isEdge ? 0.99 : 0.78,
      0.002,
      3.5,
    )
    if (isEdge) {
      // Side cheek cutting edge closing lip back to wrist
      addLine(raw, -1.36, -0.94, rz, wristX + 0.04, wristY - 0.04, rz, 46, 0.98, 0.002, 3.5)
    }
  }
  // Bucket top torque tube & cutting lip bar (part = 3.6 -> curls with bucket + amber highlight)
  addLine(raw, wristX, wristY, bzCenter - bktHalfW, wristX, wristY, bzCenter + bktHalfW, 44, 0.96, 0.002, 3.5)
  addLine(raw, -1.36, -0.94, bzCenter - bktHalfW, -1.36, -0.94, bzCenter + bktHalfW, 52, 0.99, 0.002, 3.6)
  // 5 Forged Digging Teeth projecting forward-right from cutting lip
  for (let tooth = 0; tooth < 5; tooth += 1) {
    const tz = bzCenter - bktHalfW * 0.82 + (tooth / 4) * (bktHalfW * 1.64)
    addLine(raw, -1.36, -0.94, tz - 0.02, -1.16, -0.98, tz, 18, 1.0, 0.002, 3.6)
    addLine(raw, -1.36, -0.94, tz + 0.02, -1.16, -0.98, tz, 18, 1.0, 0.002, 3.6)
    addLine(raw, -1.36, -0.89, tz, -1.16, -0.98, tz, 18, 1.0, 0.002, 3.6)
  }

  return finalizeStageCloud(raw, 0.24, 0.58)
}

// ============================================================================
// STAGE 02: BLACK MESA IT: 3D KANBAN COMMAND BOARD, GANTT ROADMAP & SPRINT DAG
// ============================================================================
function buildStage2ProjectManagement(): PointRecord[] {
  const raw: PointRecord[] = []

  // 1. Upper/Back 3D Architectural Kanban & Sprint Command Board
  const bw = 4.32
  const bh = 2.24
  const bcy = 0.58
  const bz = -0.36
  addBoxWire(raw, 0, bcy, bz, bw, bh, 0.11, 52, 0.94, 0)
  // Top window header bar + 3 window dots + live Sprint Velocity bar (part = 1.0)
  const topBarY = bcy + bh * 0.5 - 0.24
  addLine(raw, -bw * 0.5, topBarY, bz + 0.056, bw * 0.5, topBarY, bz + 0.056, 210, 0.90, 0.002, 0)
  ;[-1.94, -1.80, -1.66].forEach((dx, idx) => {
    addCircle3D(raw, dx, topBarY + 0.12, bz + 0.06, [1, 0, 0], [0, 1, 0], 0.036, 18, 0.95, idx === 0 ? 1 : 0)
  })
  // Sprint progress gauge in top-right header
  addRectZ(raw, 1.42, topBarY + 0.12, bz + 0.06, 1.08, 0.08, 65, 0.85, 0)
  addLine(raw, 0.90, topBarY + 0.12, bz + 0.065, 1.72, topBarY + 0.12, bz + 0.065, 68, 0.98, 0.003, 1)

  // 3 Vertical Kanban column dividers -> 4 Columns: BACKLOG | IN SPRINT | QA | RELEASE
  const colDividers = [-1.08, 0.0, 1.08]
  colDividers.forEach((cx) => {
    addLine(raw, cx, bcy - bh * 0.5, bz + 0.055, cx, topBarY, bz + 0.055, 115, 0.78, 0.002, 0)
  })

  const colCenters = [-1.62, -0.54, 0.54, 1.62]
  colCenters.forEach((cx, cIdx) => {
    // Column title capsule
    addRectZ(raw, cx, topBarY - 0.14, bz + 0.06, 0.84, 0.12, 55, 0.88, cIdx === 1 ? 1 : 0)
    addLine(raw, cx - 0.30, topBarY - 0.14, bz + 0.065, cx + 0.18, topBarY - 0.14, bz + 0.065, 32, 0.92, 0.002, cIdx === 1 ? 1 : 0)
  })

  // Helper for extruded 3D Kanban task cards
  const addKanbanCard = (cx: number, cy: number, zLift: number, progress: number, cardPart: number, accentPart: number) => {
    const cw = 0.86
    const ch = 0.36
    const cz = bz + zLift
    addBoxWire(raw, cx, cy, cz, cw, ch, 0.06, 56, 0.94, cardPart)
    // Task title line & subtitle line
    addLine(raw, cx - 0.34, cy + 0.08, cz + 0.035, cx + 0.24, cy + 0.08, cz + 0.035, 38, 0.88, 0.002, cardPart)
    addLine(raw, cx - 0.34, cy - 0.02, cz + 0.035, cx + 0.08, cy - 0.02, cz + 0.035, 28, 0.68, 0.002, cardPart)
    // Bottom task progress bar
    addLine(raw, cx - 0.34, cy - 0.11, cz + 0.035, cx - 0.34 + 0.66 * progress, cy - 0.11, cz + 0.035, Math.max(12, Math.round(44 * progress)), 0.98, 0.002, accentPart)
    // Priority / assignee dot
    addCircle3D(raw, cx + 0.31, cy + 0.08, cz + 0.036, [1, 0, 0], [0, 1, 0], 0.032, 16, 0.95, accentPart)
  }

  // Col 0 (BACKLOG): 3 queued requirement specs
  addKanbanCard(-1.62, 0.82, 0.09, 0.28, 0, 0)
  addKanbanCard(-1.62, 0.36, 0.09, 0.22, 0, 0)
  addKanbanCard(-1.62, -0.10, 0.09, 0.18, 0, 0)

  // Col 1 (ACTIVE SPRINT: elevated forward in +Z, part = 2.0 floating & 1.0 orange highlight!)
  addKanbanCard(-0.54, 0.82, 0.24, 0.78, 2, 1)
  addKanbanCard(-0.54, 0.34, 0.28, 0.64, 2, 1)
  addKanbanCard(-0.54, -0.14, 0.20, 0.52, 2, 1)

  // Col 2 (QA / CODE REVIEW): 2 verification cards
  addKanbanCard(0.54, 0.82, 0.14, 0.92, 0, 1)
  addKanbanCard(0.54, 0.34, 0.14, 0.88, 0, 0)

  // Col 3 (RELEASE / PRODUCTION): Shipped card + Bold 3D Checkmark Seal (✓)
  addKanbanCard(1.62, 0.82, 0.14, 1.0, 0, 1)
  const sealX = 1.62
  const sealY = 0.12
  const sealZ = bz + 0.22
  addCircle3D(raw, sealX, sealY, sealZ, [1, 0, 0], [0, 1, 0], 0.34, 92, 0.98, 1)
  addCircle3D(raw, sealX, sealY, sealZ - 0.04, [1, 0, 0], [0, 1, 0], 0.34, 72, 0.82, 0)
  addCircle3D(raw, sealX, sealY, sealZ, [1, 0, 0], [0, 1, 0], 0.27, 68, 0.84, 0)
  // Thick 3D Checkmark ✓ inside Release Seal
  for (let th = -2; th <= 2; th += 1) {
    const off = th * 0.014
    addLine(raw, sealX - 0.14, sealY + 0.01 + off, sealZ + 0.02, sealX - 0.03, sealY - 0.11 + off, sealZ + 0.02, 28, 1.0, 0.001, 1)
    addLine(raw, sealX - 0.03, sealY - 0.11 + off, sealZ + 0.02, sealX + 0.16, sealY + 0.13 + off, sealZ + 0.02, 38, 1.0, 0.001, 1)
  }

  // Parabolic 3D Task Handoff Arcs arching forward across Kanban columns (part = 4.0)
  addBezier3(raw, [-1.52, 0.88, bz + 0.14], [-1.08, 1.26, bz + 0.56], [-0.62, 0.88, bz + 0.30], 95, 0.9, 0.003, 4)
  addBezier3(raw, [-0.44, 0.88, bz + 0.30], [0.0, 1.28, bz + 0.62], [0.46, 0.88, bz + 0.20], 95, 0.9, 0.003, 4)
  addBezier3(raw, [0.62, 0.40, bz + 0.20], [1.10, 0.68, bz + 0.58], [1.48, 0.26, bz + 0.26], 95, 0.92, 0.003, 4)

  // 2. Foreground 3D Stepped Gantt Roadmap & Milestone Deck (z = +0.58, y = -1.52..-0.62)
  const gz = 0.58
  const gyTop = -0.62
  const gyBot = -1.54
  const gw = 4.16
  addBoxWire(raw, 0, (gyTop + gyBot) * 0.5, gz, gw, gyTop - gyBot, 0.08, 48, 0.90, 0)
  // Vertical sprint week gridlines across Gantt timeline
  for (let w = -4; w <= 4; w += 1) {
    const wx = (w / 4) * (gw * 0.46)
    addLine(raw, wx, gyBot + 0.04, gz, wx, gyTop - 0.04, gz, 46, 0.48, 0.002, 0)
  }

  // 4 Cascading 3D Gantt Milestone Bars + Dependency Connectors + Diamond Checkpoints
  const ganttBars: Array<[number, number, number, number]> = [
    [-1.84, -0.92, -0.76, 0],
    [-1.02, 0.06, -0.98, 1],
    [-0.08, 1.04, -1.20, 1],
    [0.88, 1.84, -1.40, 0],
  ]
  ganttBars.forEach(([x0, x1, by, bPart], idx) => {
    const barCx = (x0 + x1) * 0.5
    const barW = x1 - x0
    addBoxWire(raw, barCx, by, gz + 0.09, barW, 0.12, 0.11, 68, 0.96, bPart)
    addLine(raw, x0 + 0.04, by, gz + 0.15, x1 - 0.04, by, gz + 0.15, 58, 0.92, 0.002, bPart)

    // 3D Milestone Diamond at end of bar
    const dx = x1 + 0.08
    const dr = 0.065
    addLine(raw, dx - dr, by, gz + 0.12, dx, by + dr, gz + 0.12, 12, 1.0, 0.001, 1)
    addLine(raw, dx, by + dr, gz + 0.12, dx + dr, by, gz + 0.12, 12, 1.0, 0.001, 1)
    addLine(raw, dx + dr, by, gz + 0.12, dx, by - dr, gz + 0.12, 12, 1.0, 0.001, 1)
    addLine(raw, dx, by - dr, gz + 0.12, dx - dr, by, gz + 0.12, 12, 1.0, 0.001, 1)

    // Orthogonal dependency link to next Gantt bar
    if (idx < ganttBars.length - 1) {
      const nextBar = ganttBars[idx + 1]
      addLine(raw, x1, by - 0.06, gz + 0.11, x1, nextBar[2], gz + 0.11, 22, 0.88, 0.002, 4)
      addLine(raw, x1, nextBar[2], gz + 0.11, nextBar[0], nextBar[2], gz + 0.11, 18, 0.88, 0.002, 4)
    }
  })

  // Live Sweeping Vertical Sprint Timeline Scanner Bar (part = 3.0)
  addLine(raw, 0, gyBot - 0.06, gz + 0.20, 0, gyTop + 0.06, gz + 0.20, 110, 1.0, 0.002, 3)
  addLine(raw, -0.06, gyTop + 0.06, gz + 0.20, 0.06, gyTop + 0.06, gz + 0.20, 16, 1.0, 0.001, 3)
  addLine(raw, -0.06, gyBot - 0.06, gz + 0.20, 0.06, gyBot - 0.06, gz + 0.20, 16, 1.0, 0.001, 3)

  // 3. Team & Client Stakeholder Satellite Nodes feeding Sprint Board
  const satellites: Array<[number, number, number, number, number, number]> = [
    [-2.42, 1.38, 0.22, -1.96, 0.92, bz + 0.08],
    [-0.54, 2.08, 0.18, -0.54, 1.70, bz + 0.06],
    [2.42, 0.12, 0.22, 1.98, 0.12, bz + 0.18],
  ]
  const octV: Array<[number, number, number]> = [
    [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
  ]
  const octE: Array<[number, number]> = [
    [0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [4, 3], [3, 5], [5, 2],
  ]
  satellites.forEach(([sx, sy, sz, tx, ty, tz]) => {
    const r = 0.16
    octE.forEach(([i, j]) => {
      addLine(raw, sx + octV[i][0] * r, sy + octV[i][1] * r, sz + octV[i][2] * r, sx + octV[j][0] * r, sy + octV[j][1] * r, sz + octV[j][2] * r, 18, 0.94, 0.002, 1)
    })
    addLine(raw, sx, sy, sz, tx, ty, tz, 65, 0.84, 0.003, 4)
  })

  // Depth sync struts linking Kanban board to foreground Gantt roadmap
  ;[-1.62, -0.54, 0.54, 1.62].forEach((cx) => {
    addLine(raw, cx, bcy - bh * 0.5, bz, cx, gyTop, gz, 52, 0.62, 0.003, 4)
  })

  return finalizeStageCloud(raw, 0.21, -0.26)
}

// ============================================================================
// STAGE 03: HERZEN UNIVERSITY CS (09.03.01): ANALYTICAL MATH & WAVE MANIFOLD
// ============================================================================
function buildStage3MathAndEngineering(): PointRecord[] {
  const raw: PointRecord[] = []
  const oy = -0.14

  // 1. Calibrated 3D Orthogonal Coordinate Axes (X, Y, Z) + Cone Arrowheads + Ticks
  addLine(raw, -2.28, oy, 0, 2.46, oy, 0, 240, 0.98, 0.002, 0)
  addLine(raw, 0, -1.58, 0, 0, 2.24, 0, 220, 0.98, 0.002, 0)
  addLine(raw, 0, oy, -2.28, 0, oy, 2.46, 240, 0.98, 0.002, 0)

  // 3D Wireframe Cone Arrowheads at +X, +Y, +Z tips (part = 1.0)
  const coneR = 0.085
  const coneL = 0.22
  addCircle3D(raw, 2.46 - coneL, oy, 0, [0, 1, 0], [0, 0, 1], coneR, 28, 0.98, 1)
  addCircle3D(raw, 0, 2.24 - coneL, 0, [1, 0, 0], [0, 0, 1], coneR, 28, 0.98, 1)
  addCircle3D(raw, 0, oy, 2.46 - coneL, [1, 0, 0], [0, 1, 0], coneR, 28, 0.98, 1)
  for (let c = 0; c < 6; c += 1) {
    const a = (c / 6) * Math.PI * 2
    const ca = Math.cos(a) * coneR
    const sa = Math.sin(a) * coneR
    addLine(raw, 2.46 - coneL, oy + ca, sa, 2.48, oy, 0, 14, 1.0, 0.001, 1)
    addLine(raw, ca, 2.24 - coneL, sa, 0, 2.26, 0, 14, 1.0, 0.001, 1)
    addLine(raw, ca, oy + sa, 2.46 - coneL, 0, oy, 2.48, 14, 1.0, 0.001, 1)
  }

  // Ruler graduation ticks along X, Y, Z axes + origin right-angle descriptive-geometry brackets
  for (let k = -7; k <= 7; k += 1) {
    if (k === 0) continue
    const d = k * 0.30
    const tl = k % 2 === 0 ? 0.065 : 0.038
    addLine(raw, d, oy - tl, 0, d, oy + tl, 0, 8, 0.85, 0.001, 0)
    addLine(raw, 0, oy, d, 0, oy + tl, d, 8, 0.85, 0.001, 0)
    if (oy + d > -1.52 && oy + d < 2.02) {
      addLine(raw, -tl, oy + d, 0, tl, oy + d, 0, 8, 0.85, 0.001, 0)
    }
  }
  const br = 0.24
  addLine(raw, br, oy, 0, br, oy + br, 0, 14, 0.88, 0.001, 1)
  addLine(raw, 0, oy + br, 0, br, oy + br, 0, 14, 0.88, 0.001, 1)
  addLine(raw, 0, oy, br, 0, oy + br, br, 14, 0.88, 0.001, 1)
  addLine(raw, 0, oy + br, 0, 0, oy + br, br, 14, 0.88, 0.001, 1)

  // 2. Live Undulating 3D Multivariable Surface Mesh y = f(x, z, t) (part = 3.0)
  // Base saddle geometry y0 = oy + 0.085*(x^2 - z^2); radial wave added live in GLSL!
  const domHalf = 1.92
  const gridLines = 27
  const lineSamples = 185
  for (let i = 0; i < gridLines; i += 1) {
    const fixed = -domHalf + (i / (gridLines - 1)) * (domHalf * 2)
    const isMajor = i === 0 || i === gridLines - 1 || i === (gridLines - 1) / 2
    const roleVal = isMajor ? 0.98 : i % 2 === 0 ? 0.84 : 0.62

    for (let s = 0; s < lineSamples; s += 1) {
      const v = -domHalf + (s / (lineSamples - 1)) * (domHalf * 2)
      // X-isoline (x = fixed, z = v)
      const yX = oy + 0.085 * (fixed * fixed - v * v)
      raw.push({ x: fixed, y: yX, z: v, role: roleVal, tone: 0.82, size: isMajor ? 0.72 : 0.48, part: 3 })
      // Z-isoline (x = v, z = fixed)
      const yZ = oy + 0.085 * (v * v - fixed * fixed)
      raw.push({ x: v, y: yZ, z: fixed, role: roleVal, tone: 0.82, size: isMajor ? 0.72 : 0.48, part: 3 })
    }
  }

  // 3. Topological Base Contour Projection Plane (y = -1.52, part = 4.0) & Plumb Drop-Lines (part = 3.5)
  const yFloor = -1.52
  addRectY(raw, 0, yFloor, 0, domHalf * 2, domHalf * 2, 54, 0.88, 0)
  // Subtle coordinate grid on base plane
  for (let g = -3; g <= 3; g += 1) {
    const gp = (g / 4) * (domHalf * 2)
    addLine(raw, gp, yFloor, -domHalf, gp, yFloor, domHalf, 68, 0.38, 0.002, 0)
    addLine(raw, -domHalf, yFloor, gp, domHalf, yFloor, gp, 68, 0.38, 0.002, 0)
  }
  // Concentric level-set contour curves f(x,z) = c on floor plane
  const contourRadii = [0.38, 0.74, 1.10, 1.46, 1.82]
  contourRadii.forEach((cr, idx) => {
    addCircle3D(raw, 0, yFloor + 0.005, 0, [1, 0, 0], [0, 0, 1], cr, 90 + idx * 28, 0.82, 4)
  })
  // Vertical analytical projection plumb-lines dropping from surface nodes to floor
  const plumbCoords = [-1.44, -0.72, 0.0, 0.72, 1.44]
  plumbCoords.forEach((px) => {
    plumbCoords.forEach((pz) => {
      if (Math.abs(px) < 0.01 && Math.abs(pz) < 0.01) return
      if ((Math.abs(px) > 1.0 && Math.abs(pz) > 1.0) || (Math.abs(px) < 0.8 && Math.abs(pz) < 0.8)) {
        const surfY = oy + 0.085 * (px * px - pz * pz)
        addLine(raw, px, yFloor, pz, px, surfY, pz, 28, 0.56, 0.002, 3.5)
      }
    })
  })

  // 4. Calibrated Engineering Protractor Ring & Parametric (2,3) Torus-Knot Trajectory
  const ringR = 2.42
  addCircle3D(raw, 0, oy, 0, [1, 0, 0], [0, 0, 1], ringR, 280, 0.84, 0)
  for (let deg = 0; deg < 72; deg += 1) {
    const a = (deg / 72) * Math.PI * 2
    const rOut = ringR + (deg % 6 === 0 ? 0.11 : 0.055)
    addLine(
      raw,
      Math.cos(a) * (ringR - 0.03),
      oy,
      Math.sin(a) * (ringR - 0.03),
      Math.cos(a) * rOut,
      oy,
      Math.sin(a) * rOut,
      8,
      deg % 6 === 0 ? 0.94 : 0.7,
      0.001,
      deg % 6 === 0 ? 1 : 0,
    )
  }

  // Elevated 3D Parametric (2,3) Harmonic Knot Curve (part = 2.0)
  const knotSamples = 920
  for (let k = 0; k < knotSamples; k += 1) {
    const t = (k / knotSamples) * Math.PI * 2
    const rad = 1.42 + 0.28 * Math.cos(3 * t)
    const kx = rad * Math.cos(2 * t)
    const kz = rad * Math.sin(2 * t)
    const ky = 1.24 + 0.24 * Math.sin(3 * t)
    raw.push({ x: kx, y: ky, z: kz, role: 0.86, tone: 0.85, size: k % 16 === 0 ? 0.82 : 0.46, part: 2 })
  }

  return finalizeStageCloud(raw, 0.35, -0.54)
}

// ============================================================================
// STAGE 04: SOFTWARE DEVELOPMENT: 3D IDE LAPTOP + </> EMBLEM + MOBILE + BACKEND
// ============================================================================
function buildStage4SoftwareEcosystem(): PointRecord[] {
  const raw: PointRecord[] = []

  // 1. Open 3D Developer Laptop / Web Platform IDE Workstation (centered at x = -0.58)
  const lx = -0.58
  const lw = 2.58
  const lh = 1.64
  const hingeY = -0.34
  const hingeZ = -0.18
  const tiltSin = Math.sin(0.22) // ~12.6° backward display tilt
  const tiltCos = Math.cos(0.22)

  const screenPt = (u: number, v: number, zNormalOff = 0): [number, number, number] => [
    lx + u * lw,
    hingeY + v * lh * tiltCos + zNormalOff * tiltSin,
    hingeZ - v * lh * tiltSin + zNormalOff * tiltCos,
  ]

  // Outer & back 3D display lid frame
  ;[0, -0.055].forEach((zOff, idx) => {
    const bl = screenPt(-0.5, 0, zOff)
    const br = screenPt(0.5, 0, zOff)
    const tr = screenPt(0.5, 1, zOff)
    const tl = screenPt(-0.5, 1, zOff)
    const r = idx === 0 ? 0.96 : 0.72
    addLine(raw, bl[0], bl[1], bl[2], br[0], br[1], br[2], 145, r, 0.002, 0)
    addLine(raw, br[0], br[1], br[2], tr[0], tr[1], tr[2], 98, r, 0.002, 0)
    addLine(raw, tr[0], tr[1], tr[2], tl[0], tl[1], tl[2], 145, r, 0.002, 0)
    addLine(raw, tl[0], tl[1], tl[2], bl[0], bl[1], bl[2], 98, r, 0.002, 0)
  })
  // Inner IDE viewport border, top titlebar, 3 traffic-light dots & left file tree sidebar
  const ibl = screenPt(-0.465, 0.055, 0.006)
  const ibr = screenPt(0.465, 0.055, 0.006)
  const itr = screenPt(0.465, 0.945, 0.006)
  const itl = screenPt(-0.465, 0.945, 0.006)
  addLine(raw, ibl[0], ibl[1], ibl[2], ibr[0], ibr[1], ibr[2], 125, 0.86, 0.002, 0)
  addLine(raw, ibr[0], ibr[1], ibr[2], itr[0], itr[1], itr[2], 88, 0.86, 0.002, 0)
  addLine(raw, itr[0], itr[1], itr[2], itl[0], itl[1], itl[2], 125, 0.86, 0.002, 0)
  addLine(raw, itl[0], itl[1], itl[2], ibl[0], ibl[1], ibl[2], 88, 0.86, 0.002, 0)

  const tbL = screenPt(-0.465, 0.865, 0.008)
  const tbR = screenPt(0.465, 0.865, 0.008)
  addLine(raw, tbL[0], tbL[1], tbL[2], tbR[0], tbR[1], tbR[2], 120, 0.84, 0.002, 0)
  ;[-0.42, -0.38, -0.34].forEach((du, idx) => {
    const dp = screenPt(du, 0.905, 0.01)
    addCircle3D(raw, dp[0], dp[1], dp[2], [1, 0, 0], [0, tiltCos, -tiltSin], 0.022, 14, 0.96, idx === 0 ? 1 : 0)
  })
  const sbTop = screenPt(-0.28, 0.865, 0.008)
  const sbBot = screenPt(-0.28, 0.055, 0.008)
  addLine(raw, sbTop[0], sbTop[1], sbTop[2], sbBot[0], sbBot[1], sbBot[2], 78, 0.78, 0.002, 0)
  for (let ft = 0; ft < 7; ft += 1) {
    const fv = 0.78 - ft * 0.095
    const f0 = screenPt(-0.43, fv, 0.01)
    const f1 = screenPt(-0.31 - (ft % 2) * 0.03, fv, 0.01)
    addLine(raw, f0[0], f0[1], f0[2], f1[0], f1[1], f1[2], 22, 0.72, 0.002, ft === 2 ? 1 : 0)
  }

  // 13 Crisp Indented Source-Code Token Lines inside IDE Editor (part = 3.0 & 1.0)
  const codeBlueprint: Array<[number, Array<[number, number, number]>]> = [
    [0.80, [[-0.23, -0.09, 1], [-0.06, 0.18, 3], [0.21, 0.36, 3]]],
    [0.74, [[-0.23, -0.11, 1], [-0.08, 0.14, 3]]],
    [0.66, [[-0.23, -0.05, 1], [-0.02, 0.24, 3], [0.27, 0.34, 1]]],
    [0.60, [[-0.17, 0.02, 3], [0.05, 0.32, 3]]],
    [0.54, [[-0.17, -0.03, 1], [0.00, 0.26, 3], [0.29, 0.41, 3]]],
    [0.48, [[-0.11, 0.12, 3], [0.15, 0.38, 1]]],
    [0.42, [[-0.11, 0.06, 3], [0.09, 0.29, 3]]],
    [0.36, [[-0.17, -0.12, 1]]],
    [0.30, [[-0.17, -0.04, 1], [-0.01, 0.28, 3]]],
    [0.24, [[-0.11, 0.16, 3], [0.19, 0.40, 3]]],
    [0.18, [[-0.17, -0.06, 1], [-0.03, 0.18, 1]]],
    [0.12, [[-0.23, -0.18, 1]]],
  ]
  codeBlueprint.forEach(([cv, tokens]) => {
    tokens.forEach(([u0, u1, tPart]) => {
      const p0 = screenPt(u0, cv, 0.014)
      const p1 = screenPt(u1, cv, 0.014)
      const nPts = Math.max(12, Math.round((u1 - u0) * 155))
      addLine(raw, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], nPts, 0.95, 0.0015, tPart)
    })
  })

  // Aluminum Keyboard Base Deck & Trackpad
  const baseDepth = 1.42
  const baseFrontZ = hingeZ + baseDepth
  const baseBotY = hingeY - 0.075
  addRectY(raw, lx, hingeY, (hingeZ + baseFrontZ) * 0.5, lw, baseDepth, 54, 0.95, 0)
  addRectY(raw, lx, baseBotY, (hingeZ + baseFrontZ) * 0.5, lw, baseDepth, 42, 0.72, 0)
  ;[-0.5, 0.5].forEach((s) => {
    addLine(raw, lx + s * lw, baseBotY, hingeZ, lx + s * lw, hingeY, hingeZ, 8, 0.85, 0.002, 0)
    addLine(raw, lx + s * lw, baseBotY, baseFrontZ, lx + s * lw, hingeY, baseFrontZ, 8, 0.85, 0.002, 0)
  })
  // Glass Trackpad & 5x12 Keycap Matrix
  addRectY(raw, lx, hingeY + 0.005, baseFrontZ - 0.28, 0.78, 0.42, 48, 0.86, 0)
  const kbZ0 = hingeZ + 0.16
  const kbZ1 = hingeZ + 0.82
  const kbX0 = lx - lw * 0.44
  const kbX1 = lx + lw * 0.44
  for (let r = 0; r <= 5; r += 1) {
    const kz = mix(kbZ0, kbZ1, r / 5)
    addLine(raw, kbX0, hingeY + 0.005, kz, kbX1, hingeY + 0.005, kz, 96, 0.66, 0.002, 0)
  }
  for (let c = 0; c <= 12; c += 1) {
    const kx = mix(kbX0, kbX1, c / 12)
    addLine(raw, kx, hingeY + 0.005, kbZ0, kx, hingeY + 0.005, kbZ1, 32, 0.62, 0.002, 0)
  }

  // 2. Heroic Floating 3D Extruded `< / >` Code Brackets Emblem (part = 2.0, centered at (0.24, 1.34, 0.44))
  const ex = 0.24
  const ey = 1.34
  const ez = 0.44
  const addThickBeam3D = (ax: number, ay: number, bx: number, by: number) => {
    const dx = bx - ax
    const dy = by - ay
    const len = Math.hypot(dx, dy) || 1
    const nx = (-dy / len) * 0.042
    const ny = (dx / len) * 0.042
    ;[-0.055, 0.055].forEach((zo) => {
      addLine(raw, ax + nx, ay + ny, ez + zo, bx + nx, by + ny, ez + zo, 48, 0.99, 0.0015, 2)
      addLine(raw, ax - nx, ay - ny, ez + zo, bx - nx, by - ny, ez + zo, 48, 0.99, 0.0015, 2)
      addLine(raw, ax, ay, ez + zo, bx, by, ez + zo, 44, 0.92, 0.002, 2)
    })
    for (let s = 0; s <= 6; s += 1) {
      const f = s / 6
      const px = mix(ax, bx, f)
      const py = mix(ay, by, f)
      addLine(raw, px + nx, py + ny, ez - 0.055, px + nx, py + ny, ez + 0.055, 8, 0.9, 0.0015, 2)
      addLine(raw, px - nx, py - ny, ez - 0.055, px - nx, py - ny, ez + 0.055, 8, 0.9, 0.0015, 2)
    }
  }
  // `<` left chevron
  addThickBeam3D(ex - 0.36, ey + 0.28, ex - 0.68, ey)
  addThickBeam3D(ex - 0.68, ey, ex - 0.36, ey - 0.28)
  // `/` center slash
  addThickBeam3D(ex - 0.13, ey - 0.34, ex + 0.13, ey + 0.34)
  // `>` right chevron
  addThickBeam3D(ex + 0.36, ey + 0.28, ex + 0.68, ey)
  addThickBeam3D(ex + 0.68, ey, ex + 0.36, ey - 0.28)

  // 3. 3D Smartphone Chassis: Flutter Cross-Platform App (centered at (1.68, -0.04, 0.38))
  const px = 1.68
  const py = -0.04
  const pz = 0.38
  const pw = 1.04
  const ph = 2.08
  addBoxWire(raw, px, py, pz, pw, ph, 0.12, 64, 0.96, 0)
  addRectZ(raw, px, py, pz + 0.064, pw * 0.90, ph * 0.92, 58, 0.88, 0)
  // Dynamic Island capsule
  addRectZ(raw, px, py + ph * 0.41, pz + 0.068, 0.28, 0.055, 65, 0.95, 1)
  // Exploded Floating Mobile UI Component Layers (part = 2.5, lifted in +Z)
  const uiZ = pz + 0.18
  // Hero waveform / AI audio card
  addBoxWire(raw, px, py + 0.42, uiZ, 0.80, 0.46, 0.04, 54, 0.94, 2.5)
  for (let b = 0; b < 11; b += 1) {
    const bx = px - 0.30 + b * 0.06
    const bhBar = 0.05 + 0.12 * Math.abs(Math.sin(b * 0.9 + 0.4))
    addLine(raw, bx, py + 0.40 - bhBar, uiZ + 0.025, bx, py + 0.40 + bhBar, uiZ + 0.025, 14, 0.98, 0.001, 1)
  }
  // Two interactive app cards + bottom gesture dock
  addBoxWire(raw, px, py - 0.10, uiZ - 0.02, 0.80, 0.34, 0.04, 50, 0.90, 2.5)
  addLine(raw, px - 0.30, py - 0.05, uiZ + 0.01, px + 0.22, py - 0.05, uiZ + 0.01, 30, 0.85, 0.002, 2.5)
  addLine(raw, px - 0.30, py - 0.16, uiZ + 0.01, px + 0.10, py - 0.16, uiZ + 0.01, 24, 0.72, 0.002, 2.5)

  addBoxWire(raw, px, py - 0.56, uiZ - 0.02, 0.80, 0.34, 0.04, 50, 0.90, 2.5)
  addLine(raw, px - 0.30, py - 0.51, uiZ + 0.01, px + 0.26, py - 0.51, uiZ + 0.01, 32, 0.85, 0.002, 2.5)
  addLine(raw, px - 0.30, py - 0.62, uiZ + 0.01, px + 0.06, py - 0.62, uiZ + 0.01, 22, 0.72, 0.002, 1)
  addLine(raw, px - 0.22, py - 0.88, pz + 0.07, px + 0.22, py - 0.88, pz + 0.07, 28, 0.92, 0.001, 0)

  // 4. 3D Backend / Database Stack (Go + PostgreSQL) & Live API / WebSocket Conduits (part = 4.0)
  const sx = -2.02
  const sy = -0.82
  const sz = 0.52
  const sr = 0.38
  ;[-0.32, 0.0, 0.32].forEach((tierOff, tIdx) => {
    addCircle3D(raw, sx, sy + tierOff + 0.09, sz, [1, 0, 0], [0, 0, 1], sr, 68, 0.92, tIdx === 2 ? 1 : 0)
    addCircle3D(raw, sx, sy + tierOff - 0.09, sz, [1, 0, 0], [0, 0, 1], sr, 68, 0.82, 0)
    for (let p = 0; p < 8; p += 1) {
      const a = (p / 8) * Math.PI * 2
      addLine(
        raw,
        sx + Math.cos(a) * sr,
        sy + tierOff - 0.09,
        sz + Math.sin(a) * sr,
        sx + Math.cos(a) * sr,
        sy + tierOff + 0.09,
        sz + Math.sin(a) * sr,
        10,
        0.78,
        0.002,
        0,
      )
    }
  })

  // Multi-strand 3D Bezier API & WebSocket Conduits linking Backend <-> Laptop IDE <-> Mobile App
  ;[-0.04, 0.0, 0.04].forEach((off) => {
    // Backend -> Laptop IDE
    addBezier3(raw, [sx + sr, sy + 0.22 + off, sz], [-1.52, 0.32 + off, 0.38], [lx - lw * 0.48, 0.28 + off, -0.10], 95, 0.90, 0.003, 4)
    // Laptop IDE -> Mobile Smartphone
    addBezier3(raw, [lx + lw * 0.48, 0.36 + off, -0.06], [0.92, 0.54 + off, 0.48], [px - pw * 0.52, 0.28 + off, pz + 0.08], 105, 0.92, 0.003, 4)
    // Direct Realtime WebSocket Bus: Backend -> Mobile Smartphone
    addBezier3(raw, [sx + sr * 0.6, sy - 0.24, sz + 0.22 + off], [0.0, -1.28 + off, 0.92], [px - 0.18, py - ph * 0.5, pz + 0.12 + off], 125, 0.88, 0.003, 4)
  })

  return finalizeStageCloud(raw, 0.22, -0.25)
}

function packPositions(records: PointRecord[]): Float32Array {
  const arr = new Float32Array(PARTICLE_COUNT * 3)
  for (let i = 0; i < PARTICLE_COUNT; i += 1) {
    const r = records[i]
    arr[i * 3] = r.x
    arr[i * 3 + 1] = r.y
    arr[i * 3 + 2] = r.z
  }
  return arr
}

function packPortraitMeta(portraitRecords: PointRecord[]): Float32Array {
  const arr = new Float32Array(PARTICLE_COUNT * 4)
  for (let i = 0; i < PARTICLE_COUNT; i += 1) {
    arr[i * 4] = portraitRecords[i].tone
    arr[i * 4 + 1] = hash1(i * 13.37 + 0.7)
    arr[i * 4 + 2] = portraitRecords[i].role
    arr[i * 4 + 3] = portraitRecords[i].size
  }
  return arr
}

function packStageRoles(
  s1: PointRecord[],
  s2: PointRecord[],
  s3: PointRecord[],
  s4: PointRecord[],
): Float32Array {
  const arr = new Float32Array(PARTICLE_COUNT * 4)
  for (let i = 0; i < PARTICLE_COUNT; i += 1) {
    arr[i * 4] = s1[i].role
    arr[i * 4 + 1] = s2[i].role
    arr[i * 4 + 2] = s3[i].role
    arr[i * 4 + 3] = s4[i].role
  }
  return arr
}

function packStageParts(
  s1: PointRecord[],
  s2: PointRecord[],
  s3: PointRecord[],
  s4: PointRecord[],
): Float32Array {
  const arr = new Float32Array(PARTICLE_COUNT * 4)
  for (let i = 0; i < PARTICLE_COUNT; i += 1) {
    arr[i * 4] = s1[i].part ?? 0
    arr[i * 4 + 1] = s2[i].part ?? 0
    arr[i * 4 + 2] = s3[i].part ?? 0
    arr[i * 4 + 3] = s4[i].part ?? 0
  }
  return arr
}

type RoundedPoint = { x: number; y: number; nx: number; ny: number }

function createRoundedSlabGeometry(
  gl: OGLRenderingContext,
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevel: number,
  cornerSegments = 16,
) {
  const hw = width * 0.5
  const hh = height * 0.5
  const hd = depth * 0.5
  const corners = [
    { x: hw - radius, y: hh - radius, start: 0 },
    { x: -hw + radius, y: hh - radius, start: Math.PI * 0.5 },
    { x: -hw + radius, y: -hh + radius, start: Math.PI },
    { x: hw - radius, y: -hh + radius, start: Math.PI * 1.5 },
  ]
  const perimeter: RoundedPoint[] = []
  corners.forEach((corner) => {
    for (let s = 0; s <= cornerSegments; s += 1) {
      const a = corner.start + (s / cornerSegments) * Math.PI * 0.5
      const nx = Math.cos(a)
      const ny = Math.sin(a)
      perimeter.push({ x: corner.x + nx * radius, y: corner.y + ny * radius, nx, ny })
    }
  })

  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const norm = (x: number, y: number, z: number) => {
    const l = Math.hypot(x, y, z) || 1
    return [x / l, y / l, z / l] as const
  }
  const push = (pt: RoundedPoint, z: number, n: readonly [number, number, number], inset = 0) => {
    const x = pt.x - pt.nx * inset
    const y = pt.y - pt.ny * inset
    positions.push(x, y, z)
    normals.push(n[0], n[1], n[2])
    uvs.push(x / width + 0.5, y / height + 0.5)
  }
  const pushCenter = (z: number, nz: number) => {
    positions.push(0, 0, z)
    normals.push(0, 0, nz)
    uvs.push(0.5, 0.5)
  }
  const addQuad = (
    p1: RoundedPoint,
    p2: RoundedPoint,
    z1: number,
    z2: number,
    n1: (p: RoundedPoint) => readonly [number, number, number],
    n2: (p: RoundedPoint) => readonly [number, number, number],
    in1 = 0,
    in2 = 0,
  ) => {
    push(p1, z1, n1(p1), in1)
    push(p2, z1, n1(p2), in1)
    push(p2, z2, n2(p2), in2)
    push(p1, z1, n1(p1), in1)
    push(p2, z2, n2(p2), in2)
    push(p1, z2, n2(p1), in2)
  }

  perimeter.forEach((pt, idx) => {
    const next = perimeter[(idx + 1) % perimeter.length]
    const lateral = (v: RoundedPoint) => [v.nx, v.ny, 0] as const
    const frontOuter = (v: RoundedPoint) => norm(v.nx * 0.72, v.ny * 0.72, 0.7)
    const frontInner = (v: RoundedPoint) => norm(v.nx * 0.18, v.ny * 0.18, 1)
    const backOuter = (v: RoundedPoint) => norm(v.nx * 0.72, v.ny * 0.72, -0.7)
    const backInner = (v: RoundedPoint) => norm(v.nx * 0.18, v.ny * 0.18, -1)

    addQuad(pt, next, -hd + bevel, hd - bevel, lateral, lateral)
    addQuad(pt, next, hd - bevel, hd, frontOuter, frontInner, 0, bevel)
    addQuad(pt, next, -hd, -hd + bevel, backInner, backOuter, bevel, 0)

    pushCenter(hd, 1)
    push(pt, hd, [0, 0, 1], bevel)
    push(next, hd, [0, 0, 1], bevel)
    pushCenter(-hd, -1)
    push(next, -hd, [0, 0, -1], bevel)
    push(pt, -hd, [0, 0, -1], bevel)
  })

  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(positions) },
    normal: { size: 3, data: new Float32Array(normals) },
    uv: { size: 2, data: new Float32Array(uvs) },
  })
}

function pushBoxPart(
  positions: number[],
  normals: number[],
  tones: number[],
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  d: number,
  tone: number,
) {
  const hw = w * 0.5
  const hh = h * 0.5
  const hd = d * 0.5
  const faces: Array<{ n: [number, number, number]; v: Array<[number, number, number]> }> = [
    {
      n: [0, 0, 1],
      v: [[-hw, -hh, hd], [hw, -hh, hd], [hw, hh, hd], [-hw, hh, hd]],
    },
    {
      n: [0, 0, -1],
      v: [[hw, -hh, -hd], [-hw, -hh, -hd], [-hw, hh, -hd], [hw, hh, -hd]],
    },
    {
      n: [1, 0, 0],
      v: [[hw, -hh, hd], [hw, -hh, -hd], [hw, hh, -hd], [hw, hh, hd]],
    },
    {
      n: [-1, 0, 0],
      v: [[-hw, -hh, -hd], [-hw, -hh, hd], [-hw, hh, hd], [-hw, hh, -hd]],
    },
    {
      n: [0, 1, 0],
      v: [[-hw, hh, hd], [hw, hh, hd], [hw, hh, -hd], [-hw, hh, -hd]],
    },
    {
      n: [0, -1, 0],
      v: [[-hw, -hh, -hd], [hw, -hh, -hd], [hw, -hh, hd], [-hw, -hh, hd]],
    },
  ]
  faces.forEach(({ n, v }) => {
    const tri = [0, 1, 2, 0, 2, 3]
    tri.forEach((idx) => {
      positions.push(cx + v[idx][0], cy + v[idx][1], cz + v[idx][2])
      normals.push(n[0], n[1], n[2])
      tones.push(tone)
    })
  })
}

function createCardClipGeometry(gl: OGLRenderingContext) {
  const positions: number[] = []
  const normals: number[] = []
  const tones: number[] = []

  // Front jaw biting onto card top above slot (tone = 0.25 brushed titanium)
  pushBoxPart(positions, normals, tones, 0, SLOT_Y + 0.17, 0.084, 0.22, 0.30, 0.024, 0.28)
  // Back jaw behind card
  pushBoxPart(positions, normals, tones, 0, SLOT_Y + 0.17, -0.084, 0.22, 0.30, 0.024, 0.22)
  // Lower hook bridge passing physically through the punch-slot cutout
  pushBoxPart(positions, normals, tones, 0, SLOT_Y + 0.015, 0, 0.19, 0.036, 0.19, 0.55)
  // Top saddle above card rim
  pushBoxPart(positions, normals, tones, 0, CARD_H * 0.5 + 0.035, 0, 0.24, 0.075, 0.19, 0.35)

  // Polished titanium swivel D-ring meeting CARD_TOP_PIVOT (tone = 1.0)
  const ringSegs = 18
  const tubeSegs = 8
  const rx = 0.145
  const ry = 0.088
  const rTube = 0.021
  const ringCy = CARD_TOP_PIVOT - 0.015
  for (let i = 0; i < ringSegs; i += 1) {
    const a0 = (i / ringSegs) * Math.PI * 2
    const a1 = ((i + 1) / ringSegs) * Math.PI * 2
    for (let j = 0; j < tubeSegs; j += 1) {
      const b0 = (j / tubeSegs) * Math.PI * 2
      const b1 = ((j + 1) / tubeSegs) * Math.PI * 2
      const evalPt = (a: number, b: number) => {
        const ca = Math.cos(a)
        const sa = Math.sin(a)
        const cb = Math.cos(b)
        const sb = Math.sin(b)
        const nx = ca * cb
        const ny = sa * cb
        const nz = sb
        return {
          px: rx * ca + rTube * nx,
          py: ringCy + ry * sa + rTube * ny,
          pz: rTube * nz,
          nx,
          ny,
          nz,
        }
      }
      const p00 = evalPt(a0, b0)
      const p10 = evalPt(a1, b0)
      const p11 = evalPt(a1, b1)
      const p01 = evalPt(a0, b1)
      ;[p00, p10, p11, p00, p11, p01].forEach((v) => {
        positions.push(v.px, v.py, v.pz)
        normals.push(v.nx, v.ny, v.nz)
        tones.push(1.0)
      })
    }
  }

  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(positions) },
    normal: { size: 3, data: new Float32Array(normals) },
    aTone: { size: 1, data: new Float32Array(tones) },
  })
}

function createRopeCrimpGeometry(gl: OGLRenderingContext) {
  const positions: number[] = []
  const normals: number[] = []
  const tones: number[] = []
  // Brushed dark gunmetal crimp clamp holding both woven straps
  pushBoxPart(positions, normals, tones, 0, 0.095, 0, 0.30, 0.145, 0.092, 0.16)
  // Chrome accent band around clamp base
  pushBoxPart(positions, normals, tones, 0, 0.022, 0, 0.312, 0.028, 0.098, 0.92)
  // Swivel loop eye linking down into the card's D-ring at (0, 0, 0)
  pushBoxPart(positions, normals, tones, 0, -0.015, 0, 0.068, 0.065, 0.068, 0.85)
  return new Geometry(gl, {
    position: { size: 3, data: new Float32Array(positions) },
    normal: { size: 3, data: new Float32Array(normals) },
    aTone: { size: 1, data: new Float32Array(tones) },
  })
}

function createLanyardRibbonBuffers(gl: OGLRenderingContext) {
  const rows = RIBBON_SEGMENTS + 1
  const vertCount = 2 * rows * 2
  const positions = new Float32Array(vertCount * 3)
  const normals = new Float32Array(vertCount * 3)
  const uvs = new Float32Array(vertCount * 2)
  const indices = new Uint16Array(2 * RIBBON_SEGMENTS * 6)

  let vIdx = 0
  let iIdx = 0
  for (let leg = 0; leg < 2; leg += 1) {
    const legBase = leg * rows * 2
    for (let r = 0; r < rows; r += 1) {
      const t = r / RIBBON_SEGMENTS
      uvs[vIdx * 2] = 0
      uvs[vIdx * 2 + 1] = t * 4.2
      normals[vIdx * 3 + 2] = 1
      vIdx += 1

      uvs[vIdx * 2] = 1
      uvs[vIdx * 2 + 1] = t * 4.2
      normals[vIdx * 3 + 2] = 1
      vIdx += 1

      if (r < RIBBON_SEGMENTS) {
        const a = legBase + r * 2
        const b = a + 1
        const c = a + 2
        const d = a + 3
        indices[iIdx++] = a
        indices[iIdx++] = c
        indices[iIdx++] = b
        indices[iIdx++] = b
        indices[iIdx++] = c
        indices[iIdx++] = d
      }
    }
  }

  const geometry = new Geometry(gl, {
    position: { size: 3, data: positions, usage: gl.DYNAMIC_DRAW },
    normal: { size: 3, data: normals, usage: gl.DYNAMIC_DRAW },
    uv: { size: 2, data: uvs },
    index: { data: indices },
  })

  return { geometry, positions, normals }
}

type RopeNode = {
  x: number
  y: number
  z: number
  px: number
  py: number
  pz: number
}

function sampleRopeSpline(nodes: RopeNode[], t: number): [number, number, number] {
  const maxIdx = nodes.length - 1
  const scaled = Math.max(0, Math.min(maxIdx, t * maxIdx))
  const i1 = Math.min(maxIdx - 1, Math.floor(scaled))
  const f = scaled - i1
  const i0 = Math.max(0, i1 - 1)
  const i2 = Math.min(maxIdx, i1 + 1)
  const i3 = Math.min(maxIdx, i1 + 2)

  const p0 = nodes[i0]
  const p1 = nodes[i1]
  const p2 = nodes[i2]
  const p3 = nodes[i3]

  const f2 = f * f
  const f3 = f2 * f
  const catmull = (v0: number, v1: number, v2: number, v3: number) =>
    0.5 *
    (2 * v1 +
      (-v0 + v2) * f +
      (2 * v0 - 5 * v1 + 4 * v2 - v3) * f2 +
      (-v0 + 3 * v1 - 3 * v2 + v3) * f3)

  return [
    catmull(p0.x, p1.x, p2.x, p3.x),
    catmull(p0.y, p1.y, p2.y, p3.y),
    catmull(p0.z, p1.z, p2.z, p3.z),
  ]
}

function updateLanyardRibbonBuffers(
  nodes: RopeNode[],
  badgeYaw: number,
  positions: Float32Array,
  normals: Float32Array,
  geometry: Geometry,
) {
  const rows = RIBBON_SEGMENTS + 1
  const cosYaw = Math.cos(badgeYaw * 0.42)
  const sinYaw = Math.sin(badgeYaw * 0.42)

  const evalLegCenter = (legSign: number, t: number): [number, number, number] => {
    const [cx, cy, cz] = sampleRopeSpline(nodes, t)
    // Smooth V-neck strap convergence into the gunmetal crimp block at t = 1
    const spread = (1 - t) * (1 - 0.32 * t) * 0.56
    const offsetX = legSign * spread * cosYaw
    const offsetZ = -legSign * spread * sinYaw + legSign * (1 - t) * 0.022
    const liftY = t > 0.96 ? (1 - t) * 0.2 : 0
    return [cx + offsetX, cy + liftY + 0.095 * t, cz + offsetZ]
  }

  let vCursor = 0
  for (let leg = 0; leg < 2; leg += 1) {
    const legSign = leg === 0 ? -1 : 1
    for (let r = 0; r < rows; r += 1) {
      const t = r / RIBBON_SEGMENTS
      const p = evalLegCenter(legSign, t)
      const pPrev = evalLegCenter(legSign, Math.max(0, t - 0.025))
      const pNext = evalLegCenter(legSign, Math.min(1, t + 0.025))

      // Upward tangent along strap (from clasp toward ceiling)
      let ux = pPrev[0] - pNext[0]
      let uy = pPrev[1] - pNext[1]
      let uz = pPrev[2] - pNext[2]
      const uLen = Math.hypot(ux, uy, uz) || 1
      ux /= uLen
      uy /= uLen
      uz /= uLen

      // Cross(upDir, [0, 0, 1]) -> ribbon right vector
      let rx = uy
      let ry = -ux
      let rz = 0
      const rLen = Math.hypot(rx, ry, rz) || 1
      rx /= rLen
      ry /= rLen

      // Cross(right0, upDir) -> ribbon forward normal
      const fx = ry * uz - rz * uy
      const fy = rz * ux - rx * uz
      const fz = rx * uy - ry * ux

      const twist =
        legSign * (0.34 * (1 - t) + 0.08 * Math.sin(t * Math.PI)) +
        badgeYaw * (0.22 + 0.58 * t)
      const ct = Math.cos(twist)
      const st = Math.sin(twist)

      const sx = rx * ct + fx * st
      const sy = ry * ct + fy * st
      const sz = rz * ct + fz * st

      const nx = -rx * st + fx * ct
      const ny = -ry * st + fy * ct
      const nz = -rz * st + fz * ct

      const halfWidth = mix(0.112, 0.084, t * t)

      positions[vCursor * 3] = p[0] - sx * halfWidth
      positions[vCursor * 3 + 1] = p[1] - sy * halfWidth
      positions[vCursor * 3 + 2] = p[2] - sz * halfWidth
      normals[vCursor * 3] = nx
      normals[vCursor * 3 + 1] = ny
      normals[vCursor * 3 + 2] = nz
      vCursor += 1

      positions[vCursor * 3] = p[0] + sx * halfWidth
      positions[vCursor * 3 + 1] = p[1] + sy * halfWidth
      positions[vCursor * 3 + 2] = p[2] + sz * halfWidth
      normals[vCursor * 3] = nx
      normals[vCursor * 3 + 1] = ny
      normals[vCursor * 3 + 2] = nz
      vCursor += 1
    }
  }

  geometry.attributes.position.needsUpdate = true
  geometry.attributes.normal.needsUpdate = true
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w * 0.5, h * 0.5)
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.arcTo(x + w, y, x + w, y + h, rad)
  ctx.arcTo(x + w, y + h, x, y + h, rad)
  ctx.arcTo(x, y + h, x, y, rad)
  ctx.arcTo(x, y, x + w, y, rad)
  ctx.closePath()
}

function buildLanyardStrapCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  // Matte carbon jacquard nylon base
  ctx.fillStyle = '#111217'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Fine diagonal twill weave ribs
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)'
  ctx.lineWidth = 2
  for (let y = -256; y < 1280; y += 8) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(256, y + 128)
    ctx.stroke()
  }

  // Subtle stitched selvedge edges + signature #FF551A micro-thread
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
  ctx.fillRect(10, 0, 6, 1024)
  ctx.fillRect(240, 0, 6, 1024)

  ctx.strokeStyle = 'rgba(255, 85, 26, 0.52)'
  ctx.lineWidth = 3
  ctx.setLineDash([12, 10])
  ctx.beginPath()
  ctx.moveTo(22, 0)
  ctx.lineTo(22, 1024)
  ctx.moveTo(234, 0)
  ctx.lineTo(234, 1024)
  ctx.stroke()
  ctx.setLineDash([])

  // Vertical woven engineer wordmark along strap center
  ctx.save()
  ctx.translate(128, 512)
  ctx.rotate(-Math.PI * 0.5)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '600 24px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.fillStyle = 'rgba(245, 245, 247, 0.34)'
  ctx.fillText('ANDREW ROMANOV   //   SPB   //   WEB / FLUTTER / GO', 0, 0)
  ctx.restore()

  return canvas
}

function buildProfileCardOverlayCanvas(locale: Locale): HTMLCanvasElement {
  const W = 1320
  const H = 1848
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  ctx.clearRect(0, 0, W, H)

  // 1. Top flanking smoked-glass micro-capsules (high contrast against bright sky, clear of center punch-slot)
  const topPillY = 58
  const topPillH = 64
  traceRoundedRect(ctx, 64, topPillY, 272, topPillH, 32)
  ctx.fillStyle = 'rgba(12, 13, 18, 0.76)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)'
  ctx.lineWidth = 1.6
  ctx.stroke()

  ctx.fillStyle = '#FF551A'
  ctx.beginPath()
  ctx.arc(98, topPillY + topPillH * 0.5, 6.5, 0, Math.PI * 2)
  ctx.fill()

  ctx.font = '600 22px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.fillStyle = '#F5F5F7'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText('ID // AR-26', 118, topPillY + topPillH * 0.5 + 1)

  const rightTopW = 266
  traceRoundedRect(ctx, W - 64 - rightTopW, topPillY, rightTopW, topPillH, 32)
  ctx.fillStyle = 'rgba(12, 13, 18, 0.76)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)'
  ctx.lineWidth = 1.6
  ctx.stroke()

  ctx.textAlign = 'center'
  ctx.fillStyle = '#F5F5F7'
  ctx.fillText('59.93°N / SPB', W - 64 - rightTopW * 0.5, topPillY + topPillH * 0.5 + 1)

  // 2. Subtle optical viewport hairline & warm #FF551A corner reticles
  traceRoundedRect(ctx, 44, 148, W - 88, H - 192, 56)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)'
  ctx.lineWidth = 2
  ctx.stroke()

  const tickLen = 28
  const corners: Array<[number, number, number, number]> = [
    [68, 172, 1, 1],
    [W - 68, 172, -1, 1],
    [68, H - 68, 1, -1],
    [W - 68, H - 68, -1, -1],
  ]
  ctx.strokeStyle = 'rgba(255, 94, 34, 0.82)'
  ctx.lineWidth = 3
  corners.forEach(([cx, cy, sx, sy]) => {
    ctx.beginPath()
    ctx.moveTo(cx, cy + sy * tickLen)
    ctx.lineTo(cx, cy)
    ctx.lineTo(cx + sx * tickLen, cy)
    ctx.stroke()
  })

  // 3. Floating frosted-obsidian Profile Card identity platter at bottom
  const dockX = 60
  const dockY = 1404
  const dockW = W - 120
  const dockH = 380
  const dockR = 48

  ctx.save()
  traceRoundedRect(ctx, dockX, dockY, dockW, dockH, dockR)
  const dockBg = ctx.createLinearGradient(dockX, dockY, dockX, dockY + dockH)
  dockBg.addColorStop(0, 'rgba(15, 16, 22, 0.88)')
  dockBg.addColorStop(1, 'rgba(8, 9, 13, 0.95)')
  ctx.fillStyle = dockBg
  ctx.fill()

  ctx.clip()
  const emberGlow = ctx.createRadialGradient(dockX + 180, dockY + 20, 10, dockX + 180, dockY + 20, 480)
  emberGlow.addColorStop(0, 'rgba(255, 85, 26, 0.24)')
  emberGlow.addColorStop(1, 'rgba(255, 85, 26, 0)')
  ctx.fillStyle = emberGlow
  ctx.fillRect(dockX, dockY, dockW, dockH)
  ctx.restore()

  // Border-glow specular stroke around identity platter
  traceRoundedRect(ctx, dockX, dockY, dockW, dockH, dockR)
  const dockBorder = ctx.createLinearGradient(dockX, dockY, dockX + dockW, dockY + dockH)
  dockBorder.addColorStop(0, 'rgba(255, 128, 74, 0.62)')
  dockBorder.addColorStop(0.38, 'rgba(255, 255, 255, 0.20)')
  dockBorder.addColorStop(1, 'rgba(255, 255, 255, 0.10)')
  ctx.strokeStyle = dockBorder
  ctx.lineWidth = 2.4
  ctx.stroke()

  // Name & Engineering title
  const cardCopy = (
    {
      ru: {
        displayName: 'Андрей Романов',
        roleLabel: 'Web & Mobile разработка полного цикла',
        handleLabel: '@Andrew_Romanov_SPB',
        statusBadge: 'Открыт для проектов',
      },
      en: {
        displayName: 'Andrew Romanov',
        roleLabel: 'Full-Cycle Web & Mobile Engineering',
        handleLabel: '@Andrew_Romanov_SPB',
        statusBadge: 'Available for work',
      },
      de: {
        displayName: 'Andrew Romanov',
        roleLabel: 'Full-Cycle Web- & Mobile-Entwicklung',
        handleLabel: '@Andrew_Romanov_SPB',
        statusBadge: 'Frei für Projekte',
      },
      zh: {
        displayName: 'Andrew Romanov',
        roleLabel: '全周期 Web 与移动端工程研发',
        handleLabel: 'andrewhaskov@gmail.com',
        statusBadge: '可承接新项目',
      },
    } satisfies Record<
      Locale,
      { displayName: string; roleLabel: string; handleLabel: string; statusBadge: string }
    >
  )[locale]

  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#FFFFFF'
  ctx.font =
    '600 64px -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Microsoft YaHei", "Inter", sans-serif'
  ctx.fillText(cardCopy.displayName, dockX + 48, dockY + 102)

  ctx.fillStyle = 'rgba(240, 236, 232, 0.84)'
  ctx.font =
    '450 32px -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Microsoft YaHei", "Inter", sans-serif'
  ctx.fillText(cardCopy.roleLabel, dockX + 50, dockY + 156)

  // Hairline divider
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(dockX + 48, dockY + 198)
  ctx.lineTo(dockX + dockW - 48, dockY + 198)
  ctx.stroke()

  // Left handle capsule (Telegram handle on RU/EN/DE, direct email on ZH + live green indicator)
  const pillY = dockY + 232
  const pillH = 98
  const leftPillW = 576
  traceRoundedRect(ctx, dockX + 46, pillY, leftPillW, pillH, 49)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.065)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)'
  ctx.lineWidth = 1.8
  ctx.stroke()

  const dotX = dockX + 88
  const dotY = pillY + pillH * 0.5
  const greenGlow = ctx.createRadialGradient(dotX, dotY, 2, dotX, dotY, 20)
  greenGlow.addColorStop(0, 'rgba(48, 209, 88, 0.72)')
  greenGlow.addColorStop(1, 'rgba(48, 209, 88, 0)')
  ctx.fillStyle = greenGlow
  ctx.beginPath()
  ctx.arc(dotX, dotY, 20, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#30D158'
  ctx.beginPath()
  ctx.arc(dotX, dotY, 8.5, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#FFFFFF'
  ctx.textBaseline = 'middle'
  ctx.font =
    locale === 'zh'
      ? '500 25px ui-monospace, SFMono-Regular, Menlo, monospace'
      : '500 28px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.fillText(cardCopy.handleLabel, dockX + 114, dotY + 1)

  // Right warm #FF551A status capsule
  const rightPillW = dockW - 92 - leftPillW - 20
  const rightPillX = dockX + 46 + leftPillW + 20
  traceRoundedRect(ctx, rightPillX, pillY, rightPillW, pillH, 49)
  ctx.fillStyle = 'rgba(255, 85, 26, 0.18)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255, 114, 58, 0.54)'
  ctx.lineWidth = 2.0
  ctx.stroke()

  ctx.fillStyle = '#FFD7C4'
  ctx.textAlign = 'center'
  ctx.font =
    '500 28px -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Microsoft YaHei", "Inter", sans-serif'
  ctx.fillText(cardCopy.statusBadge, rightPillX + rightPillW * 0.5, dotY + 1)

  return canvas
}

function mix(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function smoothStep(value: number) {
  const c = Math.min(1, Math.max(0, value))
  return c * c * (3 - 2 * c)
}

const stagePalettes: Array<{ primary: [number, number, number]; secondary: [number, number, number] }> = [
  { primary: [0.96, 0.62, 0.42], secondary: [0.85, 0.36, 0.16] },
  { primary: [0.98, 0.72, 0.38], secondary: [0.92, 0.38, 0.14] },
  { primary: [0.54, 0.79, 1.00], secondary: [0.30, 0.54, 0.96] },
  { primary: [0.46, 0.90, 0.85], secondary: [0.40, 0.64, 1.00] },
  { primary: [0.68, 0.82, 1.00], secondary: [0.96, 0.44, 0.18] },
]

export default function AboutMorphWorld({
  locale,
  onStageChange,
  storyOpen,
  sequenceRef: externalSequenceRef,
  unifiedStageRef,
  horizonRef,
}: AboutMorphWorldProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const callbackRef = useRef(onStageChange)
  const storyOpenRef = useRef(storyOpen)
  const localeRef = useRef(locale)
  const horizonRefLatest = useRef(horizonRef)
  horizonRefLatest.current = horizonRef
  const wakeRef = useRef<(() => void) | null>(null)
  const updateOverlayRef = useRef<((nextLocale: Locale) => void) | null>(null)

  useEffect(() => {
    callbackRef.current = onStageChange
  }, [onStageChange])

  useEffect(() => {
    storyOpenRef.current = storyOpen
    wakeRef.current?.()
  }, [storyOpen])

  useEffect(() => {
    localeRef.current = locale
    updateOverlayRef.current?.(locale)
  }, [locale])

  useEffect(() => {
    const container = containerRef.current
    const maybeSequence =
      externalSequenceRef?.current ?? container?.closest<HTMLElement>('.about-world-sequence')
    if (!container || !maybeSequence) return
    const sequence: HTMLElement = maybeSequence
    const observeRoot: HTMLElement = unifiedStageRef?.current ?? sequence

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new Renderer({
      alpha: false,
      antialias: true,
      dpr: Math.min(window.devicePixelRatio || 1, 1.85),
      powerPreference: 'high-performance',
    })
    const gl = renderer.gl
    gl.clearColor(0.020, 0.020, 0.028, 1)
    container.appendChild(gl.canvas)

    const scene = new Transform()
    const camera = new Camera(gl, { fov: 38, near: 0.1, far: 100 })
    camera.position.set(0, 0.06, 11.8)
    camera.lookAt([0, 0, 0])

    // 1. Unified Full-Page Deep-Space Star Clusters & Graceful Comets (1:1 ContactPage Starry Sky)
    const starHorizonUniform = new Float32Array([600, 900, 99999.0, 0.001])

    const starClusterProgram = new Program(gl, {
      vertex: starClusterVertex,
      fragment: starClusterFragment,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uDpr: { value: renderer.dpr },
        uFragDpr: { value: renderer.dpr },
        uScrollTravel: { value: 0 },
        uPointer: { value: new Float32Array([0, 0]) },
        uStarXScale: { value: 1.28 },
        uIsMobile: { value: 0 },
        uHorizon: { value: starHorizonUniform },
        uAlpha: { value: 1 },
      },
    })
    starClusterProgram.setBlendFunc(gl.SRC_ALPHA, gl.ONE)
    const starClusters = new Mesh(gl, {
      geometry: buildDeepSpaceStarClustersGeometry(gl),
      program: starClusterProgram,
      mode: gl.POINTS,
      renderOrder: -20,
    })
    starClusters.setParent(scene)

    const deepCometProgram = new Program(gl, {
      vertex: deepCometVertex,
      fragment: deepCometFragment,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uDpr: { value: renderer.dpr },
        uFragDpr: { value: renderer.dpr },
        uScrollTravel: { value: 0 },
        uAspectScale: { value: 1 },
        uPointer: { value: new Float32Array([0, 0]) },
        uHorizon: { value: starHorizonUniform },
        uAlpha: { value: 1 },
      },
    })
    deepCometProgram.setBlendFunc(gl.SRC_ALPHA, gl.ONE)
    const deepComets = new Mesh(gl, {
      geometry: buildDeepSpaceCometsGeometry(gl),
      program: deepCometProgram,
      mode: gl.POINTS,
      renderOrder: -19,
    })
    deepComets.setParent(scene)

    // Root anchor for 3D Lanyard Profile Card + 32k Micro-Particle Sculpture
    const focalAnchor = new Transform()
    focalAnchor.setParent(scene)

    // Soft atmospheric glow plane behind the structure
    const auraProgram = new Program(gl, {
      vertex: auraVertex,
      fragment: auraFragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uPrimary: { value: new Float32Array(stagePalettes[0].primary) },
        uSecondary: { value: new Float32Array(stagePalettes[0].secondary) },
        uAlpha: { value: 1 },
      },
    })
    auraProgram.setBlendFunc(gl.SRC_ALPHA, gl.ONE)
    const auraMesh = new Mesh(gl, {
      geometry: new Plane(gl, { width: 10.5, height: 10.5 }),
      program: auraProgram,
      renderOrder: -10,
    })
    auraMesh.position.z = -1.6
    auraMesh.setParent(focalAnchor)

    // 2A. Physics-Driven Flexible 3D Woven Lanyard + Gunmetal Crimp Hardware
    const lanyardGroup = new Transform()
    lanyardGroup.setParent(focalAnchor)

    const strapTex = new Texture(gl, {
      image: buildLanyardStrapCanvas(),
      flipY: true,
      generateMipmaps: true,
      minFilter: gl.LINEAR_MIPMAP_LINEAR,
      magFilter: gl.LINEAR,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.REPEAT,
    })

    const lanyardRibbon = createLanyardRibbonBuffers(gl)
    const lanyardProgram = new Program(gl, {
      vertex: lanyardVertex,
      fragment: lanyardFragment,
      transparent: true,
      depthTest: true,
      depthWrite: true,
      cullFace: false,
      uniforms: {
        tStrap: { value: strapTex },
        uAlpha: { value: 1 },
        uDissolve: { value: 0 },
      },
    })
    lanyardProgram.setBlendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    const lanyardMesh = new Mesh(gl, {
      geometry: lanyardRibbon.geometry,
      program: lanyardProgram,
      renderOrder: 6,
    })
    lanyardMesh.setParent(lanyardGroup)

    const claspProgram = new Program(gl, {
      vertex: claspVertex,
      fragment: claspFragment,
      transparent: true,
      depthTest: true,
      depthWrite: true,
      cullFace: gl.BACK,
      uniforms: {
        uDissolve: { value: 0 },
        uAlpha: { value: 1 },
      },
    })
    claspProgram.setBlendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

    const ropeCrimpMesh = new Mesh(gl, {
      geometry: createRopeCrimpGeometry(gl),
      program: claspProgram,
      renderOrder: 7,
    })
    ropeCrimpMesh.setParent(lanyardGroup)

    // 2B. 3D Profile Card Badge Assembly (pivoted dynamically at top clasp)
    const badgeGroup = new Transform()
    badgeGroup.setParent(focalAnchor)

    const placeholderTex = new Texture(gl, {
      image: new Uint8Array([16, 16, 22, 255]),
      width: 1,
      height: 1,
      generateMipmaps: false,
    })

    const buildOverlayTexture = (loc: Locale) =>
      new Texture(gl, {
        image: buildProfileCardOverlayCanvas(loc),
        flipY: true,
        generateMipmaps: true,
        minFilter: gl.LINEAR_MIPMAP_LINEAR,
        magFilter: gl.LINEAR,
      })

    let overlayTex = buildOverlayTexture(localeRef.current)

    const cardBodyProgram = new Program(gl, {
      vertex: cardBodyVertex,
      fragment: cardBodyFragment,
      transparent: false,
      depthTest: true,
      depthWrite: true,
      cullFace: gl.BACK,
      uniforms: {
        uTime: { value: 0 },
        uDissolve: { value: 0 },
        uGlarePos: { value: new Float32Array([0, 0]) },
        uHover: { value: 0 },
      },
    })
    const cardBodyMesh = new Mesh(gl, {
      geometry: createRoundedSlabGeometry(gl, CARD_W, CARD_H, CARD_DEPTH, CARD_RADIUS, CARD_BEVEL, 16),
      program: cardBodyProgram,
      renderOrder: 8,
    })
    cardBodyMesh.setParent(badgeGroup)

    const profileCardProgram = new Program(gl, {
      vertex: profileCardVertex,
      fragment: profileCardFragment,
      transparent: true,
      depthTest: true,
      depthWrite: true,
      cullFace: gl.BACK,
      uniforms: {
        tPortrait: { value: placeholderTex },
        tOverlay: { value: overlayTex },
        uHasTexture: { value: 0 },
        uDissolve: { value: 0 },
        uTime: { value: 0 },
        uTiltVec: { value: new Float32Array([0, 0]) },
        uGlarePos: { value: new Float32Array([0, 0]) },
        uHover: { value: 0 },
      },
    })
    profileCardProgram.setBlendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    const cardFrontMesh = new Mesh(gl, {
      geometry: new Plane(gl, { width: FACE_W, height: FACE_H }),
      program: profileCardProgram,
      renderOrder: 9,
    })
    cardFrontMesh.position.z = CARD_DEPTH * 0.5 + 0.004
    cardFrontMesh.setParent(badgeGroup)

    const cardClipMesh = new Mesh(gl, {
      geometry: createCardClipGeometry(gl),
      program: claspProgram,
      renderOrder: 10,
    })
    cardClipMesh.setParent(badgeGroup)

    updateOverlayRef.current = (nextLocale: Locale) => {
      if (disposed) return
      overlayTex = buildOverlayTexture(nextLocale)
      profileCardProgram.uniforms.tOverlay.value = overlayTex
      wakeRef.current?.()
    }

    // 3. 32,000 Micro-Particle Point-Cloud Sculpture
    const initialPortrait = buildInitialPortraitGrid()
    const stage1 = buildStage1RoadMachinery()
    const stage2 = buildStage2ProjectManagement()
    const stage3 = buildStage3MathAndEngineering()
    const stage4 = buildStage4SoftwareEcosystem()

    const pos0Data = packPositions(initialPortrait)
    const pos1Data = packPositions(stage1)
    const pos2Data = packPositions(stage2)
    const pos3Data = packPositions(stage3)
    const pos4Data = packPositions(stage4)
    const metaData = packPortraitMeta(initialPortrait)
    const roleData = packStageRoles(stage1, stage2, stage3, stage4)
    const partData = packStageParts(stage1, stage2, stage3, stage4)

    const cloudGeometry = new Geometry(gl, {
      position: { size: 3, data: pos0Data },
      aPos0: { size: 3, data: pos0Data, usage: gl.DYNAMIC_DRAW },
      aPos1: { size: 3, data: pos1Data },
      aPos2: { size: 3, data: pos2Data },
      aPos3: { size: 3, data: pos3Data },
      aPos4: { size: 3, data: pos4Data },
      aMeta: { size: 4, data: metaData, usage: gl.DYNAMIC_DRAW },
      aRole: { size: 4, data: roleData },
      aPart: { size: 4, data: partData },
    })

    const cloudProgram = new Program(gl, {
      vertex: cloudVertex,
      fragment: cloudFragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uStage: { value: 0 },
        uDissolve: { value: 0 },
        uDpr: { value: renderer.dpr },
        uPointer: { value: new Float32Array([0, 0]) },
        uPrimary: { value: new Float32Array(stagePalettes[0].primary) },
        uSecondary: { value: new Float32Array(stagePalettes[0].secondary) },
        uBadgePos: { value: new Float32Array([0, -0.32, 0]) },
        uBadgeRight: { value: new Float32Array([1, 0, 0]) },
        uBadgeUp: { value: new Float32Array([0, 1, 0]) },
        uBadgeFwd: { value: new Float32Array([0, 0, 1]) },
        uCloudAlpha: { value: 1 },
      },
    })
    cloudProgram.setBlendFunc(gl.SRC_ALPHA, gl.ONE)
    const cloudMesh = new Mesh(gl, {
      geometry: cloudGeometry,
      program: cloudProgram,
      mode: gl.POINTS,
      renderOrder: 15,
    })
    cloudMesh.setParent(focalAnchor)

    // Load /andrew-romanov.jpg -> bind high-res Profile Card texture AND upgrade pos0 to 32k LiDAR portrait cloud
    let disposed = false
    const portraitImage = new Image()
    portraitImage.decoding = 'async'
    portraitImage.src = '/andrew-romanov.jpg'
    portraitImage.onload = () => {
      if (disposed) return
      const portraitTex = new Texture(gl, {
        image: portraitImage,
        flipY: true,
        generateMipmaps: true,
        minFilter: gl.LINEAR_MIPMAP_LINEAR,
        magFilter: gl.LINEAR,
      })
      profileCardProgram.uniforms.tPortrait.value = portraitTex
      profileCardProgram.uniforms.uHasTexture.value = 1

      const sampledPortrait = samplePortraitImageToCloud(portraitImage)
      const nextPos0 = packPositions(sampledPortrait)
      const nextMeta = packPortraitMeta(sampledPortrait)
      pos0Data.set(nextPos0)
      metaData.set(nextMeta)
      cloudGeometry.attributes.aPos0.needsUpdate = true
      cloudGeometry.attributes.aMeta.needsUpdate = true
      if (!animationFrame) start()
    }

    // 4. Verlet Rope Chain + Rigid-Body Pendulum & Profile Card 25° Tilt State
    const CLASP_REST_Y = 2.20
    let ceilingAnchorY = 4.76
    let lastSeatedCeilingY = -1
    const ropeNodes: RopeNode[] = []
    for (let i = 0; i < ROPE_NODES; i += 1) {
      const t = i / (ROPE_NODES - 1)
      const initX = reducedMotion ? 0 : 0.14 * Math.sin(t * Math.PI * 0.5)
      const initY = mix(ceilingAnchorY, CLASP_REST_Y + (reducedMotion ? 0 : 0.08), t)
      ropeNodes.push({ x: initX, y: initY, z: 0, px: initX, py: initY, pz: 0 })
    }

    let physAccum = 0
    let pendRoll = reducedMotion ? 0 : 0.055
    let pendRollVel = 0
    let pendPitch = 0
    let pendPitchVel = 0
    let pendYaw = -0.09
    let pendYawVel = 0

    let smoothCardTiltX = 0
    let smoothCardTiltY = 0
    let smoothGlareX = -0.25
    let smoothGlareY = 0.28
    let smoothHover = 0

    const pointer = { x: 0, y: 0 }
    const targetPointer = { x: 0, y: 0 }
    const prevPointer = { x: 0, y: 0 }
    let clientPtrX = window.innerWidth * 0.68
    let clientPtrY = window.innerHeight * 0.48
    let hasPointerMoved = false

    let isDragging = false
    let pendingTouchId: number | null = null
    let touchStartX = 0
    let touchStartY = 0
    let activePointerId: number | null = null
    let grabOffsetX = 0
    let grabOffsetY = 0
    let dragTargetLocalX = 0
    let dragTargetLocalY = CLASP_REST_Y

    let targetProgress = 0
    let progress = 0
    let targetExitProgress = 0
    let exitProgress = 0
    let targetLowerMix = 0
    let lowerMix = 0
    let targetLowerScroll = 0
    let lowerScroll = 0
    let targetTailFade = 0
    let tailFade = 0
    let horizonCenterCssY = 99999.0
    let horizonHeightCss = 800.0
    let storyShift = storyOpenRef.current ? 1 : 0
    let currentDiscreteStage = -1
    let isMobile = window.innerWidth <= 650
    let isTablet = window.innerWidth < 980
    let viewportWidth = Math.max(1, window.innerWidth)
    let viewportHeight = Math.max(1, window.innerHeight)
    let currentFinalScale = 0.98
    let visible = true
    let animationFrame = 0
    let lastTime = performance.now()

    const screenToFocalLocal = (cx: number, cy: number): [number, number] => {
      const rect = container.getBoundingClientRect()
      const rw = Math.max(1, rect.width)
      const rh = Math.max(1, rect.height)
      const ndcX = ((cx - rect.left) / rw) * 2 - 1
      const ndcY = 1 - ((cy - rect.top) / rh) * 2
      const camZ = camera.position.z
      const planeZ = focalAnchor.position.z
      const distZ = Math.max(2, camZ - planeZ)
      const fovRad = ((isMobile ? 44 : 38) * Math.PI) / 180
      const halfH = distZ * Math.tan(fovRad * 0.5)
      const halfW = halfH * (rw / rh)
      const worldX = camera.position.x * (planeZ / camZ) + ndcX * halfW
      const worldY = camera.position.y * (planeZ / camZ) + ndcY * halfH
      const s = Math.max(0.35, currentFinalScale)
      return [(worldX - focalAnchor.position.x) / s, (worldY - focalAnchor.position.y) / s]
    }

    const hitTestBadge = (cx: number, cy: number) => {
      const [lx, ly] = screenToFocalLocal(cx, cy)
      const dx = lx - badgeGroup.position.x
      const dy = ly - badgeGroup.position.y
      const hit = Math.abs(dx) <= CARD_W * 0.56 && Math.abs(dy) <= CARD_H * 0.55
      return { hit, lx, ly, dx, dy }
    }

    const endDrag = () => {
      isDragging = false
      pendingTouchId = null
      activePointerId = null
      document.body.style.cursor = ''
    }

    const onWindowPointerDown = (event: PointerEvent) => {
      if (storyOpenRef.current || progress * 4 > 0.24) return
      if (event.button !== 0 && event.pointerType === 'mouse') return
      const targetEl = event.target as Element | null
      if (
        targetEl?.closest(
          'a, button, input, textarea, select, [role="button"], [role="switch"], .apple-glass-card, .wf-window-card, .about-world-controls',
        )
      ) {
        return
      }

      clientPtrX = event.clientX
      clientPtrY = event.clientY
      hasPointerMoved = true
      const { hit, lx, ly, dx, dy } = hitTestBadge(event.clientX, event.clientY)
      if (!hit) return

      if (event.pointerType === 'touch') {
        pendingTouchId = event.pointerId
        touchStartX = event.clientX
        touchStartY = event.clientY
        grabOffsetX = dx
        grabOffsetY = dy
        return
      }

      isDragging = true
      activePointerId = event.pointerId
      grabOffsetX = dx
      grabOffsetY = dy
      dragTargetLocalX = lx - grabOffsetX
      dragTargetLocalY = ly - grabOffsetY + CARD_TOP_PIVOT
      document.body.style.cursor = 'grabbing'
      event.preventDefault()
      if (visible && !animationFrame) start()
    }

    const onWindowPointerMove = (event: PointerEvent) => {
      clientPtrX = event.clientX
      clientPtrY = event.clientY
      hasPointerMoved = true
      targetPointer.x = (event.clientX / Math.max(1, viewportWidth)) * 2 - 1
      targetPointer.y = (event.clientY / Math.max(1, viewportHeight)) * 2 - 1

      if (pendingTouchId === event.pointerId && !isDragging) {
        const moveX = Math.abs(event.clientX - touchStartX)
        const moveY = Math.abs(event.clientY - touchStartY)
        if (moveY > 10 && moveY > moveX) {
          pendingTouchId = null
        } else if (moveX > 9 && moveX > moveY * 1.15) {
          isDragging = true
          activePointerId = event.pointerId
          pendingTouchId = null
        }
      }

      if (isDragging && (activePointerId === null || event.pointerId === activePointerId)) {
        const [lx, ly] = screenToFocalLocal(event.clientX, event.clientY)
        dragTargetLocalX = lx - grabOffsetX
        dragTargetLocalY = ly - grabOffsetY + CARD_TOP_PIVOT
      }

      if (visible && !animationFrame) start()
    }

    const onWindowPointerUp = (event: PointerEvent) => {
      if (event.pointerId === pendingTouchId) {
        pendingTouchId = null
      }
      if (isDragging && (activePointerId === null || event.pointerId === activePointerId)) {
        endDrag()
      }
    }

    const updateScroll = () => {
      const vh = Math.max(1, window.innerHeight)
      const bounds = sequence.getBoundingClientRect()
      const distance = Math.max(1, bounds.height - vh)
      const scrolled = Math.max(0, -bounds.top)
      targetProgress = Math.min(1, Math.max(0, scrolled / distance))
      targetExitProgress = Math.min(1, Math.max(0, (scrolled - distance) / (vh * 0.62)))
      sequence.dataset.exiting = targetExitProgress > 0.55 ? 'true' : 'false'

      // Seamless continuation after Stage 4 into Section 02 (Products), Section 03 (3D Drum), and Horizon
      const extraPx = Math.max(0, scrolled - (distance - vh * 0.14))
      targetLowerMix = Math.min(1, Math.max(0, extraPx / (vh * 0.90)))
      targetLowerScroll = Math.max(0, (scrolled - distance) / vh)

      const hEl = horizonRefLatest.current?.current
      if (hEl) {
        const hRect = hEl.getBoundingClientRect()
        horizonHeightCss = Math.max(1, hRect.height)
        horizonCenterCssY = hRect.top + horizonHeightCss * 0.5
      } else {
        horizonCenterCssY = 99999.0
      }

      const stageBottom = observeRoot.getBoundingClientRect().bottom
      targetTailFade = smoothStep(1 - stageBottom / (vh * 0.14))

      const nextStage = Math.min(4, Math.max(0, Math.round(targetProgress * 4)))
      if (nextStage !== currentDiscreteStage) {
        currentDiscreteStage = nextStage
        callbackRef.current(nextStage)
      }
    }

    const resize = () => {
      const width = Math.max(1, container.offsetWidth)
      const height = Math.max(1, container.offsetHeight)
      viewportWidth = width
      viewportHeight = height
      isMobile = width <= 650
      isTablet = width < 980
      renderer.setSize(width, height)
      camera.perspective({ aspect: width / height, fov: isMobile ? 44 : 38 })
      starClusterProgram.uniforms.uDpr.value = renderer.dpr
      starClusterProgram.uniforms.uFragDpr.value = renderer.dpr
      deepCometProgram.uniforms.uDpr.value = renderer.dpr
      deepCometProgram.uniforms.uFragDpr.value = renderer.dpr
      cloudProgram.uniforms.uDpr.value = renderer.dpr
    }

    function stepLanyardPhysics(
      dt: number,
      timeSeconds: number,
      dissolve: number,
      hoverCardX: number,
      hoverProx: number,
      ptrVelX: number,
      ptrVelY: number,
    ) {
      const retractLift = smoothStep(Math.min(1, dissolve * 1.18)) * 2.65
      const activeTopY = ceilingAnchorY + retractLift
      const restSpan = Math.max(1.4, ceilingAnchorY - CLASP_REST_Y)
      const segLen = restSpan / (ROPE_NODES - 1)

      if (reducedMotion) {
        for (let i = 0; i < ROPE_NODES; i += 1) {
          const t = i / (ROPE_NODES - 1)
          ropeNodes[i].x = 0
          ropeNodes[i].y = activeTopY - restSpan * t
          ropeNodes[i].z = 0
          ropeNodes[i].px = 0
          ropeNodes[i].py = ropeNodes[i].y
          ropeNodes[i].pz = 0
        }
        pendRoll = 0
        pendPitch = 0
        pendYaw = -0.08
        return
      }

      physAccum = Math.min(0.06, physAccum + dt)
      const fixedDt = 1 / 120

      while (physAccum >= fixedDt) {
        physAccum -= fixedDt
        const dt2 = fixedDt * fixedDt

        // Pin ceiling anchor
        ropeNodes[0].x = 0
        ropeNodes[0].y = activeTopY
        ropeNodes[0].z = 0
        ropeNodes[0].px = 0
        ropeNodes[0].py = activeTopY
        ropeNodes[0].pz = 0

        const ambientSwayX = Math.sin(timeSeconds * 1.05) * 0.28 + Math.cos(timeSeconds * 0.47) * 0.14
        const ambientSwayZ = Math.cos(timeSeconds * 0.82) * 0.18

        for (let i = 1; i < ROPE_NODES; i += 1) {
          const n = ropeNodes[i]
          const vx = (n.x - n.px) * 0.987
          const vy = (n.y - n.py) * 0.987
          const vz = (n.z - n.pz) * 0.985
          n.px = n.x
          n.py = n.y
          n.pz = n.z

          const tipWeight = i === ROPE_NODES - 1 ? 1.45 : 1.0
          let ax = ambientSwayX
          let ay = -21.5 * tipWeight
          let az = ambientSwayZ

          // Subtle aerodynamic cursor impulse when sweeping across the badge
          if (!isDragging && i >= ROPE_NODES - 3 && hoverProx > 0.25 && dissolve < 0.2) {
            ax += ptrVelX * 18.0 * hoverProx
            ay -= ptrVelY * 8.0 * hoverProx
          }

          n.x += vx + ax * dt2
          n.y += vy + ay * dt2
          n.z += vz + az * dt2
        }

        // Interactive pointer drag target on clasp node with realistic webbing tension limit
        if (isDragging && dissolve < 0.32) {
          let tx = dragTargetLocalX - grabOffsetX * 0.16
          let ty = dragTargetLocalY
          const dxTop = tx - ropeNodes[0].x
          const dyTop = ty - ropeNodes[0].y
          const distTop = Math.hypot(dxTop, dyTop)
          const maxStretch = restSpan * 1.34
          if (distTop > maxStretch && distTop > 0.001) {
            tx = ropeNodes[0].x + (dxTop / distTop) * maxStretch
            ty = ropeNodes[0].y + (dyTop / distTop) * maxStretch
          }
          // Prevent pushing above ceiling
          ty = Math.min(activeTopY - 0.55, ty)
          const endNode = ropeNodes[ROPE_NODES - 1]
          endNode.x += (tx - endNode.x) * 0.42
          endNode.y += (ty - endNode.y) * 0.42
          endNode.z += (0.34 - endNode.z) * 0.25
        }

        // 16-iteration XPBD / Gauss-Seidel distance constraint solver
        const stretchFactor = isDragging ? 1.06 : 1.0
        const targetSeg = segLen * stretchFactor
        for (let iter = 0; iter < 16; iter += 1) {
          ropeNodes[0].x = 0
          ropeNodes[0].y = activeTopY
          ropeNodes[0].z = 0
          for (let i = 0; i < ROPE_NODES - 1; i += 1) {
            const a = ropeNodes[i]
            const b = ropeNodes[i + 1]
            const dx = b.x - a.x
            const dy = b.y - a.y
            const dz = b.z - a.z
            const dist = Math.hypot(dx, dy, dz) || 0.0001
            const diff = (dist - targetSeg) / dist
            if (i === 0) {
              b.x -= dx * diff
              b.y -= dy * diff
              b.z -= dz * diff
            } else {
              // Heavier badge mass at final node pulls upper rope taut
              const wA = i + 1 === ROPE_NODES - 1 ? 0.72 : 0.5
              const wB = 1 - wA
              a.x += dx * diff * wA
              a.y += dy * diff * wA
              a.z += dz * diff * wA
              b.x -= dx * diff * wB
              b.y -= dy * diff * wB
              b.z -= dz * diff * wB
            }
          }
        }

        // Rigid-body badge pendulum angular dynamics coupled to rope tip acceleration & lever arm
        const tip = ropeNodes[ROPE_NODES - 1]
        const prevUpper = ropeNodes[ROPE_NODES - 4]
        const ropeAngleZ = Math.atan2(tip.x - prevUpper.x, Math.max(0.35, prevUpper.y - tip.y))
        const ropeAngleX = Math.atan2(tip.z - prevUpper.z, Math.max(0.35, prevUpper.y - tip.y))

        const dragTorqueZ = isDragging
          ? Math.max(-0.48, Math.min(0.48, -grabOffsetX * 0.15 + (tip.x - tip.px) * 12.0))
          : 0
        const targetRoll = Math.max(-0.55, Math.min(0.55, ropeAngleZ * 0.72 + dragTorqueZ))
        const targetPitch = Math.max(-0.34, Math.min(0.34, -ropeAngleX * 0.62))
        const targetYaw = -0.09 + Math.sin(timeSeconds * 0.55) * 0.032 + (isDragging ? hoverCardX * 0.14 : 0)

        pendRollVel += ((targetRoll - pendRoll) * 74 - pendRollVel * 6.8) * fixedDt
        pendRoll = Math.max(-0.62, Math.min(0.62, pendRoll + pendRollVel * fixedDt))

        pendPitchVel += ((targetPitch - pendPitch) * 68 - pendPitchVel * 7.2) * fixedDt
        pendPitch = Math.max(-0.42, Math.min(0.42, pendPitch + pendPitchVel * fixedDt))

        pendYawVel += ((targetYaw - pendYaw) * 58 - pendYawVel * 7.5) * fixedDt
        pendYaw = Math.max(-0.48, Math.min(0.48, pendYaw + pendYawVel * fixedDt))
      }
    }

    function render(time: number) {
      animationFrame = 0
      if (!visible) return
      const rawDelta = (time - lastTime) / 1000
      lastTime = time
      const delta = Math.min(0.05, Math.max(0.0005, rawDelta))

      const smoothFactor = reducedMotion ? 1 : 1 - Math.pow(0.00075, delta)
      progress += (targetProgress - progress) * smoothFactor
      exitProgress += (targetExitProgress - exitProgress) * smoothFactor
      lowerMix += (targetLowerMix - lowerMix) * smoothFactor
      lowerScroll += (targetLowerScroll - lowerScroll) * smoothFactor
      tailFade += (targetTailFade - tailFade) * smoothFactor

      const targetStoryShift = storyOpenRef.current ? 1 : 0
      storyShift += (targetStoryShift - storyShift) * (reducedMotion ? 1 : 1 - Math.pow(0.0004, delta))

      const ptrVelX = (targetPointer.x - prevPointer.x) / Math.max(0.008, delta)
      const ptrVelY = (targetPointer.y - prevPointer.y) / Math.max(0.008, delta)
      prevPointer.x = targetPointer.x
      prevPointer.y = targetPointer.y

      pointer.x += (targetPointer.x - pointer.x) * (reducedMotion ? 1 : 0.065)
      pointer.y += (targetPointer.y - pointer.y) * (reducedMotion ? 1 : 0.065)

      const timeSeconds = reducedMotion ? 1.5 : time * 0.001
      const stageFloat = Math.min(4, Math.max(0, progress * 4))
      const fromIdx = Math.min(3, Math.floor(stageFloat))
      const toIdx = Math.min(4, fromIdx + 1)
      const localMix = smoothStep(stageFloat - fromIdx)
      const dissolve = Math.min(1, Math.max(0, stageFloat / 0.62))

      if (isDragging && (dissolve > 0.32 || storyOpenRef.current)) {
        endDrag()
      }

      const easedExit = smoothStep(exitProgress)
      sequence.style.setProperty('--about-world-content-opacity', `${1 - easedExit}`)
      sequence.style.setProperty('--about-world-exit-up', `${easedExit * -32}px`)
      sequence.style.setProperty('--about-world-exit-down', `${easedExit * 22}px`)

      const pFrom = stagePalettes[fromIdx]
      const pTo = stagePalettes[toIdx]
      const primary: [number, number, number] = [
        mix(pFrom.primary[0], pTo.primary[0], localMix),
        mix(pFrom.primary[1], pTo.primary[1], localMix),
        mix(pFrom.primary[2], pTo.primary[2], localMix),
      ]
      const secondary: [number, number, number] = [
        mix(pFrom.secondary[0], pTo.secondary[0], localMix),
        mix(pFrom.secondary[1], pTo.secondary[1], localMix),
        mix(pFrom.secondary[2], pTo.secondary[2], localMix),
      ]

      const cameraZ = isMobile ? 13.6 : 11.8
      const fovRad = ((isMobile ? 44 : 38) * Math.PI) / 180
      const halfSpanH = cameraZ * Math.tan(fovRad * 0.5)
      const worldSpanH = halfSpanH * 2

      const stage0Blend = smoothStep(Math.min(1, stageFloat))
      const normalDesktopX = mix(2.38, 2.32, stage0Blend)
      const desktopX = mix(normalDesktopX, -2.05, storyShift)
      const tabletX = mix(1.38, -1.25, storyShift)
      const anchorX = isMobile ? 0 : isTablet ? tabletX : desktopX

      let mobileHeroScale = 1.14
      let mobileStageScale = 0.68
      let mobileHeroAnchorY = 2.42
      let mobileStageAnchorY = 2.18
      if (isMobile) {
        const vh = Math.max(1, viewportHeight)
        const vw = Math.max(1, viewportWidth)
        const topSafePx = 68
        const heroBottomSafePx = Math.max(topSafePx + 208, vh - 332)
        const availCardPxH = heroBottomSafePx - topSafePx
        const scaleByHeight = (availCardPxH / vh) * (worldSpanH / 5.04)
        const scaleByWidth = ((vw * 0.82) / vh) * (worldSpanH / CARD_W)
        mobileHeroScale = Math.min(1.20, Math.max(0.58, Math.min(scaleByHeight, scaleByWidth)))

        const midHeroPxY = (topSafePx + heroBottomSafePx) * 0.5
        const cardCenterWorldY = 0.03 + (0.5 - midHeroPxY / vh) * worldSpanH
        mobileHeroAnchorY = cardCenterWorldY + 0.34 * mobileHeroScale

        const stageBottomSafePx = Math.max(topSafePx + 164, vh - 398)
        const availStagePxH = stageBottomSafePx - topSafePx
        const stageScaleByH = (availStagePxH / vh) * (worldSpanH / 3.68)
        const stageScaleByW = ((vw * 0.86) / vh) * (worldSpanH / 4.30)
        mobileStageScale = Math.min(0.70, Math.max(0.50, Math.min(stageScaleByH, stageScaleByW)))

        const midStagePxY = topSafePx + availStagePxH * 0.46
        mobileStageAnchorY = 0.03 + (0.5 - midStagePxY / vh) * worldSpanH
      }

      const anchorY = isMobile
        ? mix(mobileHeroAnchorY, mobileStageAnchorY, stage0Blend)
        : Math.sin(timeSeconds * 0.38) * 0.03

      const baseScale = isMobile
        ? mix(mobileHeroScale, mobileStageScale, stage0Blend)
        : isTablet
          ? 0.82
          : mix(0.98, 0.90, storyShift)
      const easedLower = smoothStep(lowerMix)
      const finalScale = baseScale * mix(1, 0.78, easedExit)
      currentFinalScale = finalScale

      camera.position.set(pointer.x * (isMobile ? 0.04 : 0.08), 0.06 - pointer.y * 0.05, cameraZ)
      camera.lookAt([0, 0, 0])

      const heroWeight = 1 - stage0Blend
      focalAnchor.position.set(
        anchorX + pointer.x * (isMobile ? 0.04 : 0.08) * (1 - heroWeight * 0.55),
        anchorY - pointer.y * (isMobile ? 0.04 : 0.07) * (1 - heroWeight * 0.55) - easedExit * 0.52,
        -easedExit * 2.2 - storyShift * 0.55,
      )
      focalAnchor.scale.set(finalScale, finalScale, finalScale)
      // Keep gravity true-vertical on Stage 0 so Lanyard hangs vertically; blend cloud tilt in Stages 1..4
      focalAnchor.rotation.y = (-0.08 + pointer.x * 0.20) * (1 - heroWeight)
      focalAnchor.rotation.x = -pointer.y * 0.10 * (1 - heroWeight)

      // Compute visible top ceiling in focalAnchor local coords so lanyard always extends cleanly above top viewport edge
      const worldTopEdge = halfSpanH + 0.52
      ceilingAnchorY = Math.max(4.55, (worldTopEdge - focalAnchor.position.y) / Math.max(0.38, finalScale))
      if (lastSeatedCeilingY < 0 || Math.abs(ceilingAnchorY - lastSeatedCeilingY) > 0.45) {
        const initOffset = lastSeatedCeilingY < 0 && !reducedMotion ? 0.12 : 0
        for (let i = 0; i < ROPE_NODES; i += 1) {
          const t = i / (ROPE_NODES - 1)
          const rx = initOffset * Math.sin(t * Math.PI * 0.5)
          const ry = mix(ceilingAnchorY, CLASP_REST_Y, t)
          ropeNodes[i].x = rx
          ropeNodes[i].y = ry
          ropeNodes[i].z = 0
          ropeNodes[i].px = rx
          ropeNodes[i].py = ry
          ropeNodes[i].pz = 0
        }
        pendRoll = initOffset * 0.35
        pendRollVel = 0
        pendPitch = 0
        pendPitchVel = 0
        lastSeatedCeilingY = ceilingAnchorY
      } else {
        lastSeatedCeilingY = ceilingAnchorY
      }

      // Evaluate pointer relative to badge for React Bits Profile Card tiltStrength = 25° (0.436 rad) & glare = 0.45
      let cardRelNx = pointer.x * 0.65
      let cardRelNy = -pointer.y * 0.65
      let hoverProx = 0.35
      let directHit = false

      if (hasPointerMoved) {
        const [lx, ly] = screenToFocalLocal(clientPtrX, clientPtrY)
        const nx = (lx - badgeGroup.position.x) / (CARD_W * 0.5)
        const ny = (ly - badgeGroup.position.y) / (CARD_H * 0.5)
        const outDist = Math.hypot(Math.max(0, Math.abs(nx) - 1), Math.max(0, Math.abs(ny) - 1))
        hoverProx = Math.exp(-outDist * 1.25)
        directHit = outDist < 0.06 && dissolve < 0.22 && !storyOpenRef.current
        const clampedNx = Math.max(-1, Math.min(1, nx))
        const clampedNy = Math.max(-1, Math.min(1, ny))
        cardRelNx = mix(pointer.x * 0.42, clampedNx, hoverProx)
        cardRelNy = mix(-pointer.y * 0.38, clampedNy, hoverProx)
      }

      if (!isDragging) {
        document.body.style.cursor = directHit ? 'grab' : ''
      }

      stepLanyardPhysics(
        delta,
        timeSeconds,
        dissolve,
        cardRelNx,
        hoverProx,
        Math.max(-2.5, Math.min(2.5, ptrVelX * 0.08)),
        Math.max(-2.5, Math.min(2.5, ptrVelY * 0.08)),
      )

      // Profile Card tiltStrength = 25° (±0.436 rad) blended with physical Lanyard pendulum pose
      const tiltLerp = reducedMotion ? 1 : 1 - Math.pow(0.00025, delta)
      const targetTiltY = cardRelNx * mix(0.18, 0.436, hoverProx) * (isDragging ? 0.45 : 1)
      const targetTiltX = -cardRelNy * mix(0.14, 0.395, hoverProx) * (isDragging ? 0.45 : 1)
      smoothCardTiltY += (targetTiltY - smoothCardTiltY) * tiltLerp
      smoothCardTiltX += (targetTiltX - smoothCardTiltX) * tiltLerp
      smoothHover += ((directHit || isDragging ? 1 : hoverProx * 0.45) - smoothHover) * tiltLerp

      const settleDissolve = 1 - smoothStep(Math.min(1, dissolve * 1.15))
      const totalRotX = (pendPitch + smoothCardTiltX) * settleDissolve
      const totalRotY = pendYaw * (1 - settleDissolve * 0.0) + smoothCardTiltY * settleDissolve
      const totalRotZ = pendRoll * settleDissolve

      // Lock top clasp point (0, CARD_TOP_PIVOT, 0) on badgeGroup to Verlet rope end node
      const claspNode = ropeNodes[ROPE_NODES - 1]
      badgeGroup.rotation.set(totalRotX, totalRotY, totalRotZ)
      badgeGroup.position.set(0, 0, 0)
      badgeGroup.updateMatrix()
      const m = badgeGroup.matrix
      // Offset center so badgeGroup * (0, CARD_TOP_PIVOT, 0) == claspNode
      const pivotOffsetX = m[4] * CARD_TOP_PIVOT
      const pivotOffsetY = m[5] * CARD_TOP_PIVOT
      const pivotOffsetZ = m[6] * CARD_TOP_PIVOT
      badgeGroup.position.set(
        claspNode.x - pivotOffsetX,
        claspNode.y - pivotOffsetY,
        claspNode.z - pivotOffsetZ,
      )
      badgeGroup.updateMatrix()

      // Update 3D woven V-strap lanyard geometry & gunmetal crimp collar
      const lanyardVisible = dissolve < 0.86
      lanyardGroup.visible = lanyardVisible
      if (lanyardVisible) {
        updateLanyardRibbonBuffers(
          ropeNodes,
          totalRotY,
          lanyardRibbon.positions,
          lanyardRibbon.normals,
          lanyardRibbon.geometry,
        )
        const upper = ropeNodes[ROPE_NODES - 3]
        const crimpRoll = Math.atan2(claspNode.x - upper.x, Math.max(0.15, upper.y - claspNode.y))
        const crimpPitch = Math.atan2(claspNode.z - upper.z, Math.max(0.15, upper.y - claspNode.y))
        ropeCrimpMesh.position.set(claspNode.x, claspNode.y, claspNode.z)
        ropeCrimpMesh.rotation.set(-crimpPitch * 0.85, totalRotY * 0.72, crimpRoll * 0.85)
      }

      const strapAlpha = (1 - smoothStep(Math.max(0, (dissolve - 0.18) / 0.64))) * (1 - easedExit * 0.8)
      lanyardProgram.uniforms.uAlpha.value = strapAlpha
      lanyardProgram.uniforms.uDissolve.value = dissolve
      claspProgram.uniforms.uDissolve.value = dissolve
      claspProgram.uniforms.uAlpha.value = 1 - easedExit * 0.85

      // Smooth specular glare hotspot driven by both cursor hover & physical pendulum swing
      const targetGlareX = Math.max(-1, Math.min(1, cardRelNx * 0.78 - totalRotZ * 1.15 + Math.sin(totalRotY) * 0.45))
      const targetGlareY = Math.max(-1, Math.min(1, cardRelNy * 0.78 - Math.sin(totalRotX) * 0.65))
      smoothGlareX += (targetGlareX - smoothGlareX) * (reducedMotion ? 1 : 0.12)
      smoothGlareY += (targetGlareY - smoothGlareY) * (reducedMotion ? 1 : 0.12)

      badgeGroup.visible = dissolve < 0.995
      cardBodyProgram.uniforms.uTime.value = timeSeconds
      cardBodyProgram.uniforms.uDissolve.value = dissolve
      cardBodyProgram.uniforms.uGlarePos.value[0] = smoothGlareX
      cardBodyProgram.uniforms.uGlarePos.value[1] = smoothGlareY
      cardBodyProgram.uniforms.uHover.value = smoothHover

      profileCardProgram.uniforms.uTime.value = timeSeconds
      profileCardProgram.uniforms.uDissolve.value = dissolve
      profileCardProgram.uniforms.uTiltVec.value[0] = Math.sin(totalRotY) + totalRotZ * 0.35
      profileCardProgram.uniforms.uTiltVec.value[1] = -Math.sin(totalRotX)
      profileCardProgram.uniforms.uGlarePos.value[0] = smoothGlareX
      profileCardProgram.uniforms.uGlarePos.value[1] = smoothGlareY
      profileCardProgram.uniforms.uHover.value = smoothHover

      // Pass exact live 3D pose of swinging/tilting badge into 32k particle cloud for seamless peel-off
      cloudProgram.uniforms.uBadgePos.value[0] = m[12]
      cloudProgram.uniforms.uBadgePos.value[1] = m[13]
      cloudProgram.uniforms.uBadgePos.value[2] = m[14]
      cloudProgram.uniforms.uBadgeRight.value[0] = m[0]
      cloudProgram.uniforms.uBadgeRight.value[1] = m[1]
      cloudProgram.uniforms.uBadgeRight.value[2] = m[2]
      cloudProgram.uniforms.uBadgeUp.value[0] = m[4]
      cloudProgram.uniforms.uBadgeUp.value[1] = m[5]
      cloudProgram.uniforms.uBadgeUp.value[2] = m[6]
      cloudProgram.uniforms.uBadgeFwd.value[0] = m[8]
      cloudProgram.uniforms.uBadgeFwd.value[1] = m[9]
      cloudProgram.uniforms.uBadgeFwd.value[2] = m[10]

      const cloudAlpha = Math.max(0, 1 - easedLower)
      cloudMesh.visible = cloudAlpha > 0.004
      cloudProgram.uniforms.uTime.value = timeSeconds
      cloudProgram.uniforms.uStage.value = stageFloat
      cloudProgram.uniforms.uDissolve.value = dissolve
      cloudProgram.uniforms.uCloudAlpha.value = cloudAlpha
      cloudProgram.uniforms.uPointer.value[0] = pointer.x
      cloudProgram.uniforms.uPointer.value[1] = pointer.y
      cloudProgram.uniforms.uPrimary.value.set(primary)
      cloudProgram.uniforms.uSecondary.value.set(secondary)

      auraProgram.uniforms.uPrimary.value.set(primary)
      auraProgram.uniforms.uSecondary.value.set(secondary)
      auraProgram.uniforms.uAlpha.value =
        (1 - easedLower) * mix(0.72, 1.0, 1 - heroWeight) * (1 - tailFade)

      starHorizonUniform[0] = viewportWidth * 0.5
      starHorizonUniform[1] = viewportHeight
      starHorizonUniform[2] = horizonCenterCssY
      starHorizonUniform[3] = 1.0 / Math.max(1.0, horizonHeightCss)

      const starAlpha = 1 - tailFade
      const scrollTravelWorld = progress * 24.0 + lowerScroll * 6.4
      const cometAspectScale = Math.min(1.22, Math.max(0.54, (viewportWidth / Math.max(1, viewportHeight)) / 1.55))

      starClusterProgram.uniforms.uTime.value = timeSeconds
      starClusterProgram.uniforms.uScrollTravel.value = scrollTravelWorld
      starClusterProgram.uniforms.uPointer.value[0] = pointer.x
      starClusterProgram.uniforms.uPointer.value[1] = pointer.y
      starClusterProgram.uniforms.uStarXScale.value = isMobile ? 0.54 : 1.28
      starClusterProgram.uniforms.uIsMobile.value = isMobile ? 1 : 0
      starClusterProgram.uniforms.uAlpha.value = starAlpha

      deepComets.visible = !isMobile
      if (!isMobile) {
        deepCometProgram.uniforms.uTime.value = timeSeconds
        deepCometProgram.uniforms.uScrollTravel.value = scrollTravelWorld
        deepCometProgram.uniforms.uAspectScale.value = cometAspectScale
        deepCometProgram.uniforms.uPointer.value[0] = pointer.x
        deepCometProgram.uniforms.uPointer.value[1] = pointer.y
        deepCometProgram.uniforms.uAlpha.value = starAlpha
      }

      renderer.render({ scene, camera, sort: true, frustumCull: false })

      if (
        !reducedMotion ||
        isDragging ||
        Math.abs(targetProgress - progress) > 0.0001 ||
        Math.abs(targetLowerMix - lowerMix) > 0.0005 ||
        Math.abs(targetLowerScroll - lowerScroll) > 0.0005 ||
        Math.abs(targetStoryShift - storyShift) > 0.0005 ||
        Math.abs(targetExitProgress - exitProgress) > 0.0005
      ) {
        animationFrame = window.requestAnimationFrame(render)
      }
    }

    function start() {
      visible = true
      lastTime = performance.now()
      if (!animationFrame) animationFrame = window.requestAnimationFrame(render)
    }
    wakeRef.current = () => {
      if (visible && !animationFrame) start()
    }

    const stop = () => {
      visible = false
      if (animationFrame) window.cancelAnimationFrame(animationFrame)
      animationFrame = 0
    }

    const onScroll = () => {
      updateScroll()
      if (visible && !animationFrame) start()
    }

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? start() : stop()),
      { rootMargin: '200px 0px' },
    )
    const resizeObserver = new ResizeObserver(resize)

    visibilityObserver.observe(observeRoot)
    resizeObserver.observe(container)
    window.addEventListener('pointerdown', onWindowPointerDown, { passive: false })
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true })
    window.addEventListener('pointerup', onWindowPointerUp, { passive: true })
    window.addEventListener('pointercancel', onWindowPointerUp, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    resize()
    updateScroll()
    start()

    return () => {
      disposed = true
      endDrag()
      updateOverlayRef.current = null
      stop()
      visibilityObserver.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('pointerdown', onWindowPointerDown)
      window.removeEventListener('pointermove', onWindowPointerMove)
      window.removeEventListener('pointerup', onWindowPointerUp)
      window.removeEventListener('pointercancel', onWindowPointerUp)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      document.body.style.cursor = ''
      delete sequence.dataset.exiting
      sequence.style.removeProperty('--about-world-content-opacity')
      sequence.style.removeProperty('--about-world-exit-up')
      sequence.style.removeProperty('--about-world-exit-down')
      if (gl.canvas.parentElement === container) container.removeChild(gl.canvas)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [])

  return <div className="about-world-canvas" ref={containerRef} aria-hidden="true" />
}
