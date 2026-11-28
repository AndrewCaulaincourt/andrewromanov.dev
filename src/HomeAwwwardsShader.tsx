import { Mesh, Program, Renderer, Triangle } from 'ogl'
import { useEffect, useRef } from 'react'

const vertexShader = `
precision highp float;
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`

const fragmentShader = `
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform float uScroll;
varying vec2 vUv;

mat2 rot2(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

// Exact SDF of a CNC-machined circular ring with a beveled rectangular cross-section
float sdMachinedRing(vec3 p, float radius, vec2 sectionHalf, float bevel) {
  vec2 q = vec2(length(p.xy) - radius, p.z);
  vec2 d = abs(q) - sectionHalf + bevel;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - bevel;
}

vec2 opU(vec2 a, vec2 b) {
  return (a.x < b.x) ? a : b;
}

// Transform world point into the shared sculptural gimbal frame
vec3 toGimbalSpace(vec3 p) {
  vec3 q = p;
  q.yz *= rot2(0.42 - uPointer.y * 0.16 + uScroll * 0.30);
  q.xz *= rot2(-0.32 + uPointer.x * 0.22 + uScroll * 0.20);
  return q;
}

// Transform world point into the wide widescreen equatorial plane (tilted ~76 deg so it spans left & right)
vec3 toEquatorialSpace(vec3 p) {
  vec3 q = p;
  q.yz *= rot2(1.28 - uPointer.y * 0.10 + uScroll * 0.18);
  q.xy *= rot2(-0.14 + uPointer.x * 0.08);
  return q;
}

// Scene returns vec2(distance, materialId)
vec2 mapScene(vec3 p) {
  float t = uTime;
  vec3 q = toGimbalSpace(p);

  // 1. Outer CNC dark-titanium ring
  vec3 p1 = q;
  p1.xy *= rot2(t * 0.09);
  p1.yz *= rot2(0.28 + sin(t * 0.19) * 0.08);
  float r1 = sdMachinedRing(p1, 1.66, vec2(0.102, 0.180), 0.022);

  // 2. Middle counter-rotating smoked obsidian ring
  vec3 p2 = q;
  p2.xz *= rot2(-t * 0.14 + 0.85);
  p2.xy *= rot2(0.55);
  float r2 = sdMachinedRing(p2, 1.24, vec2(0.072, 0.142), 0.019);

  // 3. Inner precision gimbal ring with warm Action-Orange chamfer reflection
  vec3 p3 = q;
  p3.yz *= rot2(t * 0.18 - 0.62);
  p3.xz *= rot2(-0.44);
  float r3 = sdMachinedRing(p3, 0.86, vec2(0.055, 0.106), 0.016);

  // 4. Wide lateral equatorial ring extending into the left & right flanks
  // Tilted shallowly in Y so vertical extent is only +/-0.72 while horizontal span is +/-2.48
  vec3 pe = toEquatorialSpace(p);
  pe.xy *= rot2(-t * 0.06);
  float r4 = sdMachinedRing(pe, 2.48, vec2(0.036, 0.068), 0.012);

  vec2 res = vec2(r1, 1.0);
  res = opU(res, vec2(r2, 2.0));
  res = opU(res, vec2(r3, 3.0));
  res = opU(res, vec2(r4, 1.0));
  return res;
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.0014, -0.0014);
  return normalize(
    e.xyy * mapScene(p + e.xyy).x +
    e.yyx * mapScene(p + e.yyx).x +
    e.yxy * mapScene(p + e.yxy).x +
    e.xxx * mapScene(p + e.xxx).x
  );
}

float softboxLight(vec3 R, vec3 boxDir, vec3 upVec, vec2 halfSize, float sharpness) {
  vec3 fwd = normalize(boxDir);
  vec3 right = normalize(cross(upVec, fwd));
  vec3 up = cross(fwd, right);
  float nd = dot(R, fwd);
  if (nd <= 0.0) return 0.0;
  vec2 uv = vec2(dot(R, right), dot(R, up)) / max(nd, 0.001);
  vec2 d = abs(uv) - halfSize;
  float dist = length(max(d, 0.0));
  return exp(-dist * sharpness) * smoothstep(0.0, 0.35, nd);
}

float calcAO(vec3 pos, vec3 nor) {
  float occ = 0.0;
  float sca = 1.0;
  for (int i = 0; i < 4; i++) {
    float h = 0.03 + 0.08 * float(i);
    float d = mapScene(pos + h * nor).x;
    occ += (h - d) * sca;
    sca *= 0.68;
  }
  return clamp(1.0 - 2.4 * occ, 0.18, 1.0);
}

// Evaluate the 3D widescreen Equatorial Astrolabe & Accretion Disk at local disc point pe.xy
// Spans horizontally out to R = 4.55 to fill the left and right wings with precision telemetry!
vec4 evalEquatorialSystem(vec2 diskXY, float viewGrazing) {
  float r = length(diskXY);
  if (r < 1.72 || r > 4.65) return vec4(0.0);

  float angle = atan(diskXY.y, diskXY.x);
  float t = uTime;

  vec3 flagOrange = vec3(1.0, 0.333, 0.102); // #FF551A
  vec3 warmAmber = vec3(1.0, 0.62, 0.34);
  vec3 mutedTitanium = vec3(0.42, 0.47, 0.58);

  // Smooth radial envelope peaking in the left/right wing zone (r = 2.0 .. 4.3)
  float radialEnv = smoothstep(1.72, 2.05, r) * (1.0 - smoothstep(3.85, 4.62, r));

  // Concentric razor-thin orbital tracks
  float track1 = exp(-abs(r - 2.06) * 85.0);
  float track2 = exp(-abs(r - 2.92) * 75.0);
  float track3 = exp(-abs(r - 3.48) * 70.0);
  float track4 = exp(-abs(r - 4.08) * 65.0);
  float fineRings = pow(0.5 + 0.5 * sin(r * 28.0 - t * 0.4), 16.0) * 0.28;

  // Precision radial vernier calibration ticks between r = 2.86 and r = 3.02, and r = 3.44..3.56
  float tickZone1 = smoothstep(0.055, 0.0, abs(r - 2.92));
  float tickAngular1 = pow(0.5 + 0.5 * cos(angle * 72.0 + t * 0.18), 28.0);
  float tickZone2 = smoothstep(0.065, 0.0, abs(r - 3.48));
  float tickAngular2 = pow(0.5 + 0.5 * cos(angle * 24.0 - t * 0.12), 36.0);
  float vernierTicks = tickZone1 * tickAngular1 * 0.65 + tickZone2 * tickAngular2 * 0.85;

  // Orbiting Action-Orange photon arcs gliding around the left & right wings
  float arcPhase1 = fract((angle / 6.2831853) - t * 0.075);
  float photonArc1 = exp(-arcPhase1 * 6.5) * exp(-abs(r - 2.92) * 52.0);

  float arcPhase2 = fract(-(angle / 6.2831853) - t * 0.055 + 0.42);
  float photonArc2 = exp(-arcPhase2 * 5.8) * exp(-abs(r - 3.48) * 46.0);

  float arcPhase3 = fract((angle / 6.2831853) + t * 0.095 + 0.73);
  float photonArc3 = exp(-arcPhase3 * 8.0) * exp(-abs(r - 2.06) * 58.0);

  // Subtle Singularity-style warm accretion haze on the outer wings
  float wingBias = pow(abs(diskXY.x) / max(r, 0.001), 1.4);
  float accretionHaze = exp(-pow((r - 2.85) * 1.15, 2.0)) * wingBias * 0.16;

  float structural = (track1 * 0.45 + track2 * 0.55 + track3 * 0.48 + track4 * 0.32 + fineRings + vernierTicks) * radialEnv;
  float orangePulses = (photonArc1 * 1.15 + photonArc2 * 0.95 + photonArc3 * 0.85) * radialEnv;

  vec3 col = mutedTitanium * structural * 0.42;
  col += mix(flagOrange, warmAmber, 0.35) * (orangePulses * 0.92 + accretionHaze + vernierTicks * 0.25 * wingBias);

  float alpha = clamp((structural * 0.55 + orangePulses * 0.95 + accretionHaze) * viewGrazing, 0.0, 0.85);
  return vec4(col, alpha);
}

// Subtle 2D peripheral architectural telemetry scales on the far left & right margins
vec3 evalSideTelemetry(vec2 aspectUv) {
  float absX = abs(aspectUv.x);
  // Only active in the outer left/right wings (|x| > 0.54) so center stays completely clean
  float wingMask = smoothstep(0.50, 0.64, absX) * (1.0 - smoothstep(0.84, 0.96, absX));
  float vertMask = 1.0 - smoothstep(0.18, 0.38, abs(aspectUv.y));
  float mask = wingMask * vertMask;
  if (mask < 0.002) return vec3(0.0);

  vec3 flagOrange = vec3(1.0, 0.333, 0.102);
  vec3 steel = vec3(0.45, 0.50, 0.60);

  // Ultra-fine vertical datum axis at |x| = 0.76
  float axisLine = exp(-abs(absX - 0.76) * 520.0) * 0.22;

  // Calibrated micro-rulers along the datum axis
  float yShifted = aspectUv.y + uPointer.y * 0.035;
  float minorTicks = pow(0.5 + 0.5 * cos(yShifted * 190.0), 26.0) * smoothstep(0.012, 0.0, abs(absX - 0.76));
  float majorTicks = pow(0.5 + 0.5 * cos(yShifted * 38.0), 34.0) * smoothstep(0.022, 0.0, abs(absX - 0.76));

  // Slow scanning telemetry cursor along the vertical ruler
  float scanY = sin(uTime * 0.45 + sign(aspectUv.x) * 1.2) * 0.22;
  float scanSpot = exp(-abs(aspectUv.y - scanY) * 28.0) * exp(-abs(absX - 0.76) * 180.0);

  // Subtle horizontal horizon hairlines extending inward from the wings
  float eqLine = exp(-abs(aspectUv.y + 0.01 - aspectUv.x * 0.12) * 420.0) * 0.14;

  vec3 hud = steel * (axisLine + minorTicks * 0.16 + majorTicks * 0.32 + eqLine);
  hud += flagOrange * (scanSpot * 0.65 + majorTicks * exp(-abs(aspectUv.y - scanY) * 12.0) * 0.45);
  return hud * mask;
}

float ign(vec2 fragCoord) {
  vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(fragCoord, magic.xy)));
}

void main() {
  vec2 aspectUv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y;
  float portraitScale = max(1.0, 0.92 / max(uResolution.x / uResolution.y, 0.35));
  aspectUv *= portraitScale;

  vec3 spaceBlack = vec3(0.0196, 0.0196, 0.0275); // #050507
  vec3 flagOrange = vec3(1.0, 0.333, 0.102);      // #FF551A
  // Toned-down satin graphite highlight instead of bright white so it NEVER fights white text!
  vec3 satinTitanium = vec3(0.46, 0.50, 0.58);

  float radialDist = length(aspectUv * vec2(0.62, 1.18));
  vec3 bgGlow = vec3(0.024, 0.028, 0.045) * exp(-radialDist * 2.8);
  bgGlow += flagOrange * exp(-length(aspectUv - vec2(0.20 + uPointer.x * 0.06, -0.12)) * 3.8) * 0.075;
  bgGlow += flagOrange * exp(-length(aspectUv - vec2(-0.48, 0.06)) * 3.6) * 0.035;
  bgGlow += flagOrange * exp(-length(aspectUv - vec2(0.48, -0.06)) * 3.6) * 0.035;

  // Camera setup (guaranteed 25%+ top & bottom safety margin for all central rings)
  vec3 ro = vec3(uPointer.x * 0.20, -uPointer.y * 0.14, 8.35);
  vec3 ta = vec3(0.0, 0.02, 0.0);
  vec3 ww = normalize(ta - ro);
  vec3 uu = normalize(cross(ww, vec3(0.0, 1.0, 0.0)));
  vec3 vv = cross(uu, ww);
  vec3 rd = normalize(aspectUv.x * uu + aspectUv.y * vv + 1.75 * ww);

  vec3 col = spaceBlack + bgGlow;
  vec3 addGlow = bgGlow;

  // 1. Exact analytical intersection with the tilted 3D Equatorial Plane (pe.z == 0)
  vec3 roEq = toEquatorialSpace(ro);
  vec3 rdEq = toEquatorialSpace(rd);
  float tPlane = -1.0;
  vec4 eqSample = vec4(0.0);
  if (abs(rdEq.z) > 0.004) {
    tPlane = -roEq.z / rdEq.z;
    if (tPlane > 0.5 && tPlane < 16.0) {
      vec3 hitEq = roEq + rdEq * tPlane;
      float grazing = smoothstep(0.01, 0.22, abs(rdEq.z));
      eqSample = evalEquatorialSystem(hitEq.xy, grazing);
    }
  }

  // 2. Raymarch the 4 solid machined rings inside bounding sphere R = 2.66
  float b = dot(ro, rd);
  float c = dot(ro, ro) - 2.66 * 2.66;
  float disc = b * b - c;
  float tRingHit = 1e5;
  float hitMat = 0.0;

  if (disc > 0.0) {
    float sq = sqrt(disc);
    float tMin = max(0.0, -b - sq);
    float tMax = -b + sq;
    float t = tMin;
    float orangeGlowAcc = 0.0;

    for (int i = 0; i < 58; i++) {
      vec3 pos = ro + rd * t;
      vec2 h = mapScene(pos);

      float directionalBias = 0.45 + 0.55 * clamp((pos.x * 0.45 - pos.y * 0.55) * 0.6 + 0.5, 0.0, 1.0);
      orangeGlowAcc += exp(-max(h.x, 0.0) * 16.5) * directionalBias * 0.015;

      if (h.x < 0.0012) {
        hitMat = h.y;
        tRingHit = t;
        break;
      }
      t += h.x;
      if (t > tMax) break;
    }

    // If equatorial plane was BEHIND the rings (or no ring hit), composite background + glow
    if (hitMat < 0.5 && eqSample.a > 0.0) {
      col += eqSample.rgb;
      addGlow += eqSample.rgb;
    }

    vec3 haloGlow = flagOrange * clamp(orangeGlowAcc, 0.0, 0.42) * 0.65;
    col += haloGlow;
    addGlow += haloGlow;

    if (hitMat > 0.5) {
      vec3 pos = ro + rd * tRingHit;
      vec3 N = calcNormal(pos);
      vec3 V = -rd;
      vec3 R = reflect(-V, N);
      float ao = calcAO(pos, N);

      float ndotv = clamp(dot(N, V), 0.0, 1.0);
      float fresnel = pow(1.0 - ndotv, 3.8);

      float keyBox = softboxLight(
        R,
        vec3(-0.56 + uPointer.x * 0.15, 0.74, 0.68),
        vec3(0.0, 1.0, 0.0),
        vec2(0.46, 0.18),
        4.4
      );
      float fillBox = softboxLight(
        R,
        vec3(0.84, 0.16, 0.46),
        vec3(0.0, 1.0, 0.0),
        vec2(0.14, 0.58),
        5.0
      );
      float orangeRimBox = softboxLight(
        R,
        vec3(0.50 - uPointer.x * 0.18, -0.70, 0.42),
        vec3(0.0, 1.0, 0.0),
        vec2(0.44, 0.18),
        3.6
      );

      float diffKey = max(dot(N, normalize(vec3(-0.52, 0.76, 0.72))), 0.0);
      float diffRim = max(dot(N, normalize(vec3(0.55, -0.72, -0.25))), 0.0);

      vec3 surf = vec3(0.0);

      if (hitMat < 1.5) {
        // Brushed Matte Space-Black Titanium (restrained satin sheen, zero harsh white glare!)
        vec3 baseMetal = vec3(0.026, 0.028, 0.036);
        surf = baseMetal + vec3(0.065, 0.072, 0.088) * diffKey * 0.65;
        surf += satinTitanium * keyBox * 0.46;
        surf += vec3(0.32, 0.36, 0.44) * fillBox * 0.28;
        surf += flagOrange * (orangeRimBox * 0.82 + diffRim * fresnel * 0.92);
        surf += satinTitanium * fresnel * 0.22;
      } else if (hitMat < 2.5) {
        // Smoked Obsidian Crystal (subtle dark dispersion + warm orange edge)
        vec3 glassBody = vec3(0.018, 0.021, 0.030);
        float dispR = softboxLight(
          reflect(-V, normalize(N + vec3(0.036, 0.0, 0.0))),
          vec3(-0.48, 0.68, 0.64),
          vec3(0.0, 1.0, 0.0),
          vec2(0.44, 0.22),
          3.8
        );
        float dispB = softboxLight(
          reflect(-V, normalize(N - vec3(0.036, 0.0, 0.0))),
          vec3(-0.48, 0.68, 0.64),
          vec3(0.0, 1.0, 0.0),
          vec2(0.44, 0.22),
          3.8
        );
        surf = glassBody;
        surf += vec3(dispR * 0.38, (dispR + dispB) * 0.20, dispB * 0.48) * 0.55;
        surf += satinTitanium * pow(keyBox, 1.3) * 0.58;
        surf += vec3(0.36, 0.40, 0.50) * fillBox * 0.30;
        surf += mix(satinTitanium, flagOrange, 0.72) * (fresnel * 0.58 + orangeRimBox * 0.65);
      } else {
        // Inner Gimbal Titanium + Signature Action-Orange Chamfer Glow
        vec3 innerMetal = vec3(0.030, 0.029, 0.036);
        surf = innerMetal + vec3(0.07, 0.07, 0.085) * diffKey * 0.55;
        surf += satinTitanium * keyBox * 0.42;
        surf += flagOrange * (orangeRimBox * 1.22 + diffRim * 0.42 + fresnel * 0.68);
      }

      surf *= ao;
      surf += flagOrange * clamp(orangeGlowAcc, 0.0, 0.35) * 0.36;

      // True 3D occlusion: if the equatorial orbital plane is IN FRONT of this ring hit, layer it over!
      if (tPlane > 0.0 && tPlane < tRingHit && eqSample.a > 0.0) {
        surf += eqSample.rgb;
      }
      col = surf;
    }
  } else if (eqSample.a > 0.0) {
    // Outside central bounding sphere -> render wide left & right equatorial system!
    col += eqSample.rgb;
    addGlow += eqSample.rgb;
  }

  // Add subtle architectural Vernier side-scales on far left & right margins
  vec3 sideTel = evalSideTelemetry(aspectUv);
  col += sideTel;
  addGlow += sideTel;

  // Dedicated horizontal Typography Contrast Zone right behind H1, subtitle & ghost button
  // Softly dims bright speculars behind the text band while leaving top/bottom arches & side wings vivid!
  vec2 textBox = abs(aspectUv - vec2(0.0, -0.02)) / vec2(0.64, 0.20);
  float textZoneDist = length(max(textBox - 1.0, 0.0)) + min(max(textBox.x - 1.0, textBox.y - 1.0), 0.0);
  float textReadabilityMask = smoothstep(-0.35, 0.28, textZoneDist);

  // Smooth vertical & outer widescreen vignette melting into deep space
  float verticalEdgeFade =
    smoothstep(0.0, 0.085, vUv.y) * smoothstep(1.0, 0.90, vUv.y);
  float outerVignette = (1.0 - smoothstep(0.72, 1.18, length(aspectUv * vec2(0.55, 1.12)))) * verticalEdgeFade;

  float dither = (ign(gl_FragCoord.xy) - 0.5) * (1.2 / 255.0);

  if (hitMat > 0.5) {
    // Solid 3D machined ring hit: solidly occludes starfield behind the physical ring
    col = mix(col * 0.46 + spaceBlack * 0.54, col, textReadabilityMask);
    col = mix(spaceBlack, col, outerVignette);
    col = col / (1.0 + col * 0.32);
    gl_FragColor = vec4(clamp(col + dither, 0.0, 1.0), 1.0);
    return;
  }

  // Empty space around rings: let AboutStarfieldStageShader stars & comets shine through
  // while keeping valid premultiplied alpha (0 <= premul.rgb <= outAlpha <= 1) everywhere!
  addGlow *= mix(0.46, 1.0, textReadabilityMask) * outerVignette;
  addGlow = addGlow / (1.0 + addGlow * 0.32);

  vec3 glowClamped = clamp(addGlow, 0.0, 1.0);
  float glowPeak = max(glowClamped.r, max(glowClamped.g, glowClamped.b));
  float glowAlpha = clamp(glowPeak / (1.0 - spaceBlack.b), 0.0, 1.0);
  float textDim = (1.0 - textReadabilityMask) * 0.44 * outerVignette;
  float outAlpha = clamp(max(glowAlpha, textDim), 0.0, 1.0);
  vec3 premul = clamp(glowClamped + spaceBlack * outAlpha + dither * outAlpha, 0.0, outAlpha);
  gl_FragColor = vec4(premul, outAlpha);
}
`

export default function HomeAwwwardsShader() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 1.6)
    const renderer = new Renderer({
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      dpr,
      powerPreference: 'high-performance',
    })
    const gl = renderer.gl
    gl.clearColor(0, 0, 0, 0)
    container.appendChild(gl.canvas)

    const geometry = new Triangle(gl)
    const resolution = new Float32Array([1, 1])
    const pointerUniform = new Float32Array([0, 0])

    const program = new Program(gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uResolution: { value: resolution },
        uTime: { value: 1.8 },
        uPointer: { value: pointerUniform },
        uScroll: { value: 0 },
      },
    })

    const mesh = new Mesh(gl, { geometry, program })

    const pointer = { x: 0, y: 0 }
    const targetPointer = { x: 0, y: 0 }
    let targetScroll = 0
    let scroll = 0
    let visible = true
    let raf = 0
    let lastWidth = 0
    let lastHeight = 0

    const resize = () => {
      const w = Math.max(1, container.clientWidth)
      const h = Math.max(1, container.clientHeight)
      if (w === lastWidth && h === lastHeight) return
      lastWidth = w
      lastHeight = h
      renderer.setSize(w, h)
      resolution[0] = gl.drawingBufferWidth
      resolution[1] = gl.drawingBufferHeight
    }

    const onPointerMove = (event: PointerEvent) => {
      targetPointer.x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      targetPointer.y = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1
      if (visible && !raf && reducedMotion) render(1800)
    }

    const onScroll = () => {
      targetScroll = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)))
      if (visible && !raf) start()
    }

    function render(now: number) {
      raf = 0
      if (!visible) return

      pointer.x += (targetPointer.x - pointer.x) * (reducedMotion ? 1 : 0.045)
      pointer.y += (targetPointer.y - pointer.y) * (reducedMotion ? 1 : 0.045)
      scroll += (targetScroll - scroll) * (reducedMotion ? 1 : 0.065)

      pointerUniform[0] = pointer.x
      pointerUniform[1] = pointer.y
      program.uniforms.uScroll.value = scroll
      program.uniforms.uTime.value = reducedMotion ? 1.8 : now * 0.001

      renderer.render({ scene: mesh })

      if (!reducedMotion || Math.abs(targetScroll - scroll) > 0.001) {
        raf = window.requestAnimationFrame(render)
      }
    }

    function start() {
      visible = true
      if (!raf) raf = window.requestAnimationFrame(render)
    }

    const stop = () => {
      visible = false
      if (raf) window.cancelAnimationFrame(raf)
      raf = 0
    }

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), {
      rootMargin: '160px 0px',
    })
    const ro = new ResizeObserver(resize)

    resize()
    onScroll()
    io.observe(container)
    ro.observe(container)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    start()

    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onScroll)
      if (gl.canvas.parentElement === container) container.removeChild(gl.canvas)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [])

  return <div className="home-awwwards-shader" ref={containerRef} aria-hidden="true" />
}
