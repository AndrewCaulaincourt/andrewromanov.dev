import { Camera, Geometry, Mesh, Plane, Program, Renderer, Transform, type OGLRenderingContext } from 'ogl'
import { useEffect, useRef, type RefObject } from 'react'

type AboutStarfieldStageShaderProps = {
  stageRef: RefObject<HTMLElement | null>
  horizonRef?: RefObject<HTMLElement | null>
}

const CAMERA_Z = 8.15

const veilVertex = `
precision highp float;
attribute vec3 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
}
`

const veilFragment = `
precision highp float;
varying vec2 vUv;
uniform float uTailFade;

void main() {
  vec2 p = vUv - 0.5;
  float edgeDist = length(p * vec2(1.06, 1.0));
  float outerVignette = smoothstep(0.42, 0.94, edgeDist) * 0.36;
  float topEdge = smoothstep(0.92, 1.0, vUv.y) * 0.50;
  float stageEndMask = uTailFade;

  float veilAlpha = clamp(max(outerVignette, max(topEdge, stageEndMask)), 0.0, 1.0);
  vec3 spaceBlack = vec3(0.0196, 0.0196, 0.0275);
  gl_FragColor = vec4(spaceBlack, veilAlpha);
}
`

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
    float gain = (core * 1.08 + halo + spikes) * vTwinkle * vDepthFade * uAlpha;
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
    p0 = vec3(-7.8 * aspectScale, 3.35 + yScrollShift, -8.8);
    p1 = vec3(-1.8 * aspectScale, 1.85 + yScrollShift, -7.1);
    p2 = vec3(5.6 * aspectScale, -0.75 + yScrollShift, -8.9);
  } else {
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

  float yScrollShift = sin(uScrollTravel * 0.22 + cometId * 2.4) * 0.85;

  float tailArcSpan = cometId < 0.5 ? 0.185 : 0.175;
  float uSample = uHead - s * tailArcSpan;
  vec3 basePos = evalCometArc(cometId, uSample, uAspectScale, yScrollShift);
  vec3 aheadPos = evalCometArc(cometId, uSample + 0.015, uAspectScale, yScrollShift);
  vec3 tangent = normalize(aheadPos - basePos);
  vec3 perp = normalize(cross(tangent, vec3(0.0, 0.0, 1.0)));

  float isDustFan = smoothstep(0.28, 0.72, abs(spread));
  float nearHeadPinch = smoothstep(0.0, 0.22, s);
  float plumeWidth = mix(0.008 + s * 0.068, 0.016 + pow(s, 1.22) * 0.28, isDustFan) * (0.25 + 0.75 * nearHeadPinch);
  float angle = seed * 6.2831853 + uTime * 0.42 + s * 8.0;

  vec3 pos = basePos;
  if (isNucleus < 0.5) {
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

export function buildDeepSpaceStarClustersGeometry(gl: OGLRenderingContext) {
  const positions: number[] = []
  const metas: number[] = []

  let rng = 31415926
  const rand = () => {
    rng = (rng * 1664525 + 1013904223) >>> 0
    return rng / 4294967296
  }

  // 1. 3,100 Ambient Deep-Space Stars spanning full widescreen volume
  for (let i = 0; i < 3100; i += 1) {
    const x = (rand() - 0.5) * 34.0
    const y = (rand() - 0.5) * 26.0
    const z = -17.5 + Math.pow(rand(), 0.9) * 14.3
    const isBright = rand() < 0.022
    const size = isBright ? 4.8 + rand() * 3.0 : 1.35 + Math.pow(rand(), 2.1) * 2.75
    const kind = isBright ? 2.0 : 0.0
    positions.push(x, y, z)
    metas.push(size, kind, rand(), rand())
  }

  // 2. 10 Rich Astronomical Star Clusters distributed across scroll heights & flanks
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
    const tilt = cIdx * 0.68 - 1.1
    const ct = Math.cos(tilt)
    const st = Math.sin(tilt)

    for (let i = 0; i < cl.count; i += 1) {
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
        : 1.7 + (1 - radialU * 0.45) * 2.4 + rand() * 1.3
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

export function buildDeepSpaceCometsGeometry(gl: OGLRenderingContext) {
  const positions: number[] = []
  const metas: number[] = []
  const particlesPerComet = 780

  let rng = 98765431
  const rand = () => {
    rng = (rng * 1664525 + 1013904223) >>> 0
    return rng / 4294967296
  }

  for (let cometId = 0; cometId < 2; cometId += 1) {
    positions.push(0, 0, 0)
    metas.push(cometId, -1.0, 0.0, rand())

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

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v))
}

function smoothStep(e0: number, e1: number, x: number) {
  const t = clamp01((x - e0) / Math.max(0.0001, e1 - e0))
  return t * t * (3 - 2 * t)
}

export default function AboutStarfieldStageShader({
  stageRef,
}: AboutStarfieldStageShaderProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const stage = stageRef.current
    if (!container || !stage) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const renderer = new Renderer({
      alpha: false,
      antialias: true,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      powerPreference: 'high-performance',
    })

    const gl = renderer.gl
    gl.clearColor(0.0196, 0.0196, 0.0275, 1)
    container.appendChild(gl.canvas)

    const scene = new Transform()
    const camera = new Camera(gl, { fov: 34, near: 0.1, far: 100 })
    camera.position.set(0, 0, CAMERA_Z)
    camera.lookAt([0, 0, 0])

    const starClusterProgram = new Program(gl, {
      vertex: starClusterVertex,
      fragment: starClusterFragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uDpr: { value: renderer.dpr },
        uScrollTravel: { value: 0 },
        uPointer: { value: new Float32Array([0, 0]) },
        uStarXScale: { value: 1 },
        uIsMobile: { value: 0 },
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
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uDpr: { value: renderer.dpr },
        uScrollTravel: { value: 0 },
        uAspectScale: { value: 1 },
        uPointer: { value: new Float32Array([0, 0]) },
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

    const veilProgram = new Program(gl, {
      vertex: veilVertex,
      fragment: veilFragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTailFade: { value: 0 },
      },
    })
    veilProgram.setBlendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    const veilMesh = new Mesh(gl, {
      geometry: new Plane(gl, { width: 1, height: 1 }),
      program: veilProgram,
      renderOrder: 50,
    })
    veilMesh.setParent(scene)

    let raf = 0
    let visible = true
    let disposed = false
    let viewportW = Math.max(1, container.clientWidth)
    let viewportH = Math.max(1, container.clientHeight)
    let worldPerPixel = (2 * Math.tan((34 * Math.PI) / 360) * CAMERA_Z) / viewportH

    let targetScrolledPx = 0
    let smoothScrolledPx = 0
    let targetTailFade = 0
    let tailFade = 0
    let ptrTargetX = 0
    let ptrTargetY = 0
    let ptrX = 0
    let ptrY = 0
    let lastTime = performance.now()

    const resize = () => {
      if (disposed) return
      viewportW = Math.max(1, container.clientWidth)
      viewportH = Math.max(1, container.clientHeight)
      renderer.dpr = Math.min(window.devicePixelRatio || 1, viewportW < 760 ? 1.65 : 2)
      renderer.setSize(viewportW, viewportH)
      camera.perspective({ aspect: viewportW / viewportH })
      worldPerPixel = (2 * Math.tan((34 * Math.PI) / 360) * CAMERA_Z) / viewportH
      starClusterProgram.uniforms.uDpr.value = renderer.dpr
      deepCometProgram.uniforms.uDpr.value = renderer.dpr
    }

    const updateScroll = () => {
      const stageRect = stage.getBoundingClientRect()
      const vh = Math.max(1, window.innerHeight)
      targetScrolledPx = Math.max(0, -stageRect.top)

      // Keep starfield at 100% brightness all the way to the bottom of the Horizon stage;
      // ContactHorizonShader cleanly occludes the solid arc & area below the orange horizon line.
      targetTailFade = smoothStep(vh * 0.14, 0, stageRect.bottom)

      if (visible && !raf) raf = window.requestAnimationFrame(render)
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      ptrTargetX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      ptrTargetY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1
      if (visible && !raf && !reducedMotion) raf = window.requestAnimationFrame(render)
    }

    const render = (now: number) => {
      raf = 0
      if (!visible || disposed) return

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001))
      lastTime = now
      const t = reducedMotion ? 1.6 : now * 0.001

      const easeScroll = reducedMotion ? 1 : 1 - Math.exp(-16.0 * dt)
      const easePtr = reducedMotion ? 1 : 1 - Math.exp(-5.0 * dt)

      smoothScrolledPx += (targetScrolledPx - smoothScrolledPx) * easeScroll
      tailFade += (targetTailFade - tailFade) * easeScroll
      ptrX += (ptrTargetX - ptrX) * easePtr
      ptrY += (ptrTargetY - ptrY) * easePtr

      const aspect = viewportW / Math.max(1, viewportH)
      const scrollTravelWorld = smoothScrolledPx * worldPerPixel
      const mobileStarMix = viewportW <= 650 ? 1.0 : viewportW <= 980 ? 0.55 : 0.0
      const starXScale = Math.min(1.0, Math.max(0.34, aspect / 1.35))
      const cometAspectScale = Math.min(1.22, Math.max(0.32, aspect / 1.55))

      starClusterProgram.uniforms.uTime.value = t
      starClusterProgram.uniforms.uScrollTravel.value = scrollTravelWorld
      starClusterProgram.uniforms.uPointer.value[0] = ptrX
      starClusterProgram.uniforms.uPointer.value[1] = ptrY
      starClusterProgram.uniforms.uStarXScale.value = starXScale
      starClusterProgram.uniforms.uIsMobile.value = mobileStarMix
      starClusterProgram.uniforms.uAlpha.value = 1 - tailFade

      deepCometProgram.uniforms.uTime.value = t
      deepCometProgram.uniforms.uScrollTravel.value = scrollTravelWorld
      deepCometProgram.uniforms.uAspectScale.value = cometAspectScale
      deepCometProgram.uniforms.uPointer.value[0] = ptrX
      deepCometProgram.uniforms.uPointer.value[1] = ptrY
      deepCometProgram.uniforms.uAlpha.value = 1 - tailFade

      veilProgram.uniforms.uTailFade.value = tailFade

      renderer.render({ scene, camera, sort: true, frustumCull: false })

      if (
        !reducedMotion ||
        Math.abs(targetScrolledPx - smoothScrolledPx) > 0.25 ||
        Math.abs(targetTailFade - tailFade) > 0.002
      ) {
        raf = window.requestAnimationFrame(render)
      }
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible && !raf) {
          resize()
          updateScroll()
          lastTime = performance.now()
          raf = window.requestAnimationFrame(render)
        } else if (!visible && raf) {
          window.cancelAnimationFrame(raf)
          raf = 0
        }
      },
      { rootMargin: '240px 0px' },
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
    <div className="work-stage-sticky about-stage-sticky" aria-hidden="true">
      <div className="work-stage-shader about-stage-shader" ref={containerRef} />
    </div>
  )
}
