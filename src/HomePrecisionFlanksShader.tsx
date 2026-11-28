import {
  Camera,
  GLTFLoader,
  Mesh,
  Program,
  Renderer,
  Transform,
  type GLTF,
  type OGLRenderingContext,
} from 'ogl'
import { useEffect, useRef, type RefObject } from 'react'

const gearVertex = `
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
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vViewPos = mvPos.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mvPos;
}
`

const gearFragment = `
precision highp float;

uniform float uScrollVel;
uniform float uSideSign;
uniform float uMatVariant;

varying vec3 vNormal;
varying vec3 vViewPos;
varying vec3 vLocalPos;

const float PI = 3.14159265;

float ign(vec2 pixel) {
  vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(pixel, magic.xy)));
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
  vec3 N = normalize(vNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(-vViewPos);
  vec3 R = reflect(-V, N);
  float NoV = clamp(dot(N, V), 0.001, 1.0);

  // Concentric CNC lathe micro-grooves on machined gear faces
  float localR = length(vLocalPos.xy);
  float latheGroove = 0.5 + 0.5 * sin(localR * 195.0);

  vec3 flagOrange = vec3(1.0, 0.333, 0.102); // #FF551A Action Orange
  vec3 platinum = vec3(0.80, 0.84, 0.93);
  vec3 coolSlate = vec3(0.46, 0.52, 0.64);

  // Material variants (deep Space-Black Anodized Titanium so foreground copy stays 100% legible, keeping #FF551A accents vivid):
  // 0.0 = Space-Black Anodized Titanium (Big 53T Master Gear)
  // 1.0 = Deep Obsidian Gunmetal (Upper 20T & Lower 18T Small Pinions)
  // 2.0 = Smoked Dark Chrome & Action-Orange Anodized Race (Ball Bearings & Spline Hub)
  vec3 albedo = vec3(0.0055, 0.0060, 0.0078);
  vec3 F0 = vec3(0.24, 0.26, 0.31);
  float baseRough = 0.26;
  float orangeAffinity = 0.34;

  if (uMatVariant > 0.5 && uMatVariant < 1.5) {
    albedo = vec3(0.0044, 0.0049, 0.0065);
    F0 = vec3(0.28, 0.30, 0.36);
    baseRough = 0.23;
    orangeAffinity = 0.42;
  } else if (uMatVariant >= 1.5) {
    float raceBand = smoothstep(0.55, 0.88, localR);
    albedo = mix(vec3(0.028, 0.011, 0.006), vec3(0.0075, 0.0082, 0.0105), raceBand * 0.58);
    F0 = mix(vec3(0.68, 0.36, 0.20), vec3(0.32, 0.35, 0.42), raceBand * 0.52);
    baseRough = 0.19;
    orangeAffinity = 0.95;
  }

  float roughness = clamp(baseRough + (latheGroove - 0.5) * 0.05, 0.14, 0.46);

  // Symmetric 3-point hardware studio rig mirrored per flank via uSideSign
  vec3 keyDir = normalize(vec3(-0.58 * uSideSign, 0.66, 0.74));
  vec3 fillDir = normalize(vec3(0.46 * uSideSign, -0.54, 0.62));
  vec3 rimOrangeDir = normalize(vec3(-0.86 * uSideSign, -0.22, 0.28));

  float NoLKey = max(dot(N, keyDir), 0.0);
  float NoLFill = max(dot(N, fillDir), 0.0);
  float NoLRim = max(dot(N, rimOrangeDir), 0.0);

  vec3 HKey = normalize(keyDir + V);
  vec3 HFill = normalize(fillDir + V);
  vec3 HRim = normalize(rimOrangeDir + V);

  float DKey = D_GGX(max(dot(N, HKey), 0.0), roughness);
  float DFill = D_GGX(max(dot(N, HFill), 0.0), roughness * 1.25);
  float DRim = D_GGX(max(dot(N, HRim), 0.0), roughness * 0.90);

  vec3 FView = F0 + (1.0 - F0) * pow(1.0 - NoV, 5.0);

  float sbTop = softbox(R, vec3(-0.42 * uSideSign, 0.78, 0.52), vec3(0.0, 0.0, 1.0), vec2(0.88, 0.42), 3.0);
  float sbEdge = softbox(R, vec3(-0.85 * uSideSign, 0.05, 0.48), vec3(0.0, 1.0, 0.0), vec2(0.32, 0.92), 3.4);
  float sbWarm = softbox(R, vec3(-0.72 * uSideSign, -0.45, -0.18), vec3(0.0, 1.0, 0.0), vec2(0.76, 0.58), 2.4);

  float cavityAO = mix(0.72, 1.0, smoothstep(0.10, 0.55, localR));

  // Deep Space-Black titanium body with restrained neutral glints & full #FF551A accents
  vec3 color = albedo * (0.28 + NoLKey * 1.15 + NoLFill * 0.42) * cavityAO;

  color += platinum * F0 * min(DKey * 0.052, 0.48) * NoLKey * cavityAO;
  color += coolSlate * F0 * min(DFill * 0.034, 0.30) * NoLFill * cavityAO;
  color += flagOrange * mix(F0, vec3(1.0), 0.52) * min(DRim * 0.13, 1.25) * NoLRim * orangeAffinity * (0.90 + uScrollVel * 0.45);

  color += platinum * FView * sbTop * 0.14 * cavityAO;
  color += coolSlate * FView * sbEdge * 0.10 * cavityAO;
  color += flagOrange * FView * sbWarm * (0.52 + uScrollVel * 0.38) * orangeAffinity;

  float fresnelRim = pow(1.0 - NoV, 3.3);
  float inwardFacing = clamp(-N.x * uSideSign * 0.65 + 0.35, 0.0, 1.0);
  vec3 rimColor = mix(vec3(0.09, 0.105, 0.135), flagOrange, inwardFacing * (0.62 + orangeAffinity * 0.34));
  color += rimColor * fresnelRim * (0.30 + uScrollVel * 0.15) * cavityAO;

  color = (color * (2.51 * color + 0.03)) / (color * (2.43 * color + 0.59) + 0.14);
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));

  float dither = (ign(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(clamp(color + dither, 0.0, 1.0), 1.0);
}
`

type FlankAssembly = {
  sideSign: 1 | -1
  root: Transform
  masterPivot: Transform
  hubPivot: Transform
  upperPinionPivot: Transform
  upperBearingPivot: Transform
  lowerPinionPivot: Transform
  lowerBearingPivot: Transform
  programs: Program[]
  phiUpper: number
  phiLower: number
}

function calcMeshAngle(phi: number, rot1: number, n1: number, n2: number) {
  return phi + Math.PI - (Math.PI - (phi - rot1) * n1) / n2
}

function createMaterialProgram(
  gl: OGLRenderingContext,
  sideSign: 1 | -1,
  matVariant: number,
) {
  return new Program(gl, {
    vertex: gearVertex,
    fragment: gearFragment,
    cullFace: false,
    depthTest: true,
    depthWrite: true,
    transparent: false,
    uniforms: {
      uScrollVel: { value: 0 },
      uSideSign: { value: sideSign },
      uMatVariant: { value: matVariant },
    },
  })
}

function attachModelPrimitives(
  gl: OGLRenderingContext,
  model: GLTF,
  meshName: string,
  fallbackIndex: number,
  parent: Transform,
  program: Program,
) {
  const sourceMesh = model.meshes.find((m) => m.name === meshName) ?? model.meshes[fallbackIndex]
  if (!sourceMesh) return
  sourceMesh.primitives.forEach((primitive) => {
    const mesh = new Mesh(gl, {
      geometry: primitive.geometry,
      program,
      mode: primitive.mode,
    })
    mesh.setParent(parent)
  })
}

function buildFlankAssembly(
  gl: OGLRenderingContext,
  scene: Transform,
  sideSign: 1 | -1,
): FlankAssembly {
  const root = new Transform()
  root.setParent(scene)

  // Two BIG 53T gears on the left and right sides;
  // Small 20T pinion ABOVE (+1.92 rad) and Small 18T pinion BELOW (-1.92 rad) on each side!
  const phiUpper = sideSign === 1 ? 1.92 : Math.PI - 1.92
  const phiLower = sideSign === 1 ? -1.92 : -Math.PI + 1.92

  // Shared module m = 0.052 -> pitch(53T)=1.378, pitch(20T)=0.520, pitch(18T)=0.468 + clearance
  const distUpper = 1.930
  const distLower = 1.880

  const masterPivot = new Transform()
  masterPivot.setParent(root)

  const hubPivot = new Transform()
  hubPivot.position.set(0, 0, 0.05)
  hubPivot.setParent(root)

  const upperPinionPivot = new Transform()
  upperPinionPivot.position.set(
    distUpper * Math.cos(phiUpper),
    distUpper * Math.sin(phiUpper),
    0.0,
  )
  upperPinionPivot.setParent(root)

  const upperBearingPivot = new Transform()
  upperBearingPivot.position.set(
    distUpper * Math.cos(phiUpper),
    distUpper * Math.sin(phiUpper),
    0.012,
  )
  upperBearingPivot.scale.set(0.245, 0.245, 0.245)
  upperBearingPivot.setParent(root)

  const lowerPinionPivot = new Transform()
  lowerPinionPivot.position.set(
    distLower * Math.cos(phiLower),
    distLower * Math.sin(phiLower),
    0.0,
  )
  lowerPinionPivot.setParent(root)

  const lowerBearingPivot = new Transform()
  lowerBearingPivot.position.set(
    distLower * Math.cos(phiLower),
    distLower * Math.sin(phiLower),
    0.012,
  )
  lowerBearingPivot.scale.set(0.225, 0.225, 0.225)
  lowerBearingPivot.setParent(root)

  const progTitanium = createMaterialProgram(gl, sideSign, 0.0)
  const progObsidian = createMaterialProgram(gl, sideSign, 1.0)
  const progBearingOrange = createMaterialProgram(gl, sideSign, 2.0)

  return {
    sideSign,
    root,
    masterPivot,
    hubPivot,
    upperPinionPivot,
    upperBearingPivot,
    lowerPinionPivot,
    lowerBearingPivot,
    programs: [progTitanium, progObsidian, progBearingOrange],
    phiUpper,
    phiLower,
  }
}

export default function HomePrecisionFlanksShader({
  spineRef,
}: {
  spineRef: RefObject<HTMLDivElement | null>
}) {
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const container = containerRef.current
    const spine = spineRef.current
    if (!container || !spine) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
    const renderer = new Renderer({
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      dpr,
      powerPreference: 'high-performance',
    })
    const gl = renderer.gl
    gl.clearColor(0, 0, 0, 0)
    container.appendChild(gl.canvas)

    // Camera distance fits Big 53T + Upper Small 20T + Lower Small 18T 100% whole inside 100svh with zero top/bottom clipping
    const CAMERA_FOV = 34
    const CAMERA_Z = 8.05
    const scene = new Transform()
    const camera = new Camera(gl, { fov: CAMERA_FOV, near: 0.2, far: 40 })
    camera.position.set(0, 0, CAMERA_Z)
    camera.lookAt([0, 0, 0])

    const leftFlank = buildFlankAssembly(gl, scene, -1)
    const rightFlank = buildFlankAssembly(gl, scene, 1)
    const flanks = [leftFlank, rightFlank]

    let disposed = false
    let modelLoaded = false

    GLTFLoader.load(gl, '/models/precision-gears.glb?v=3')
      .then((model) => {
        if (disposed) return
        flanks.forEach((flank) => {
          const [progTitanium, progObsidian, progBearingOrange] = flank.programs
          attachModelPrimitives(gl, model, 'gear_master_53t', 0, flank.masterPivot, progTitanium)
          attachModelPrimitives(gl, model, 'hub_spline_clutch', 4, flank.hubPivot, progBearingOrange)
          attachModelPrimitives(gl, model, 'pinion_upper_20t', 1, flank.upperPinionPivot, progObsidian)
          attachModelPrimitives(gl, model, 'bearing_unit', 3, flank.upperBearingPivot, progBearingOrange)
          attachModelPrimitives(gl, model, 'pinion_lower_18t', 2, flank.lowerPinionPivot, progObsidian)
          attachModelPrimitives(gl, model, 'bearing_unit', 3, flank.lowerBearingPivot, progBearingOrange)
        })
        modelLoaded = true
        if (visible && !raf) raf = window.requestAnimationFrame(render)
      })
      .catch((error) => {
        console.error('Unable to load precision CAD gear assembly.', error)
      })

    const pointer = { x: 0, y: 0 }
    const targetPointer = { x: 0, y: 0 }
    let scrollVal = 0
    let targetScrollVal = 0
    let scrollVel = 0
    let lastScrollY = window.scrollY
    let spineTopDoc = 0
    let spineHeight = 1
    let viewportHeight = Math.max(1, window.innerHeight)
    let lastFrameTime = performance.now()
    let visible = true
    let raf = 0
    let lastWidth = 0
    let lastHeight = 0
    let halfWorldWidth = 3.9
    let isCompactScreen = false

    const measureSpine = () => {
      const rect = spine.getBoundingClientRect()
      spineTopDoc = rect.top + window.scrollY
      spineHeight = Math.max(1, rect.height)
      viewportHeight = Math.max(1, window.innerHeight)
    }

    const resize = () => {
      const w = Math.max(1, container.clientWidth)
      const h = Math.max(1, container.clientHeight)
      measureSpine()
      if (w === lastWidth && h === lastHeight) return
      lastWidth = w
      lastHeight = h
      renderer.setSize(w, h)
      const aspect = w / h
      isCompactScreen = w < 1024 || aspect < 0.98
      camera.perspective({ aspect, fov: CAMERA_FOV })

      const halfWorldHeight = CAMERA_Z * Math.tan((CAMERA_FOV * 0.5 * Math.PI) / 180)
      halfWorldWidth = halfWorldHeight * aspect
    }

    const updateScroll = () => {
      // Zero forced layout reflow on scroll: read pure cached document offset + window.scrollY!
      const sy = window.scrollY
      const rectTop = spineTopDoc - sy
      const totalSpan = Math.max(1, spineHeight + viewportHeight)
      const progressed = viewportHeight - rectTop
      targetScrollVal = Math.max(0, Math.min(1, progressed / totalSpan))

      const dy = Math.abs(sy - lastScrollY)
      lastScrollY = sy
      scrollVel = Math.min(1.0, Math.max(scrollVel, dy / 36))

      if (visible && !raf) {
        lastFrameTime = performance.now()
        raf = window.requestAnimationFrame(render)
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      targetPointer.x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      targetPointer.y = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1
      if (visible && !raf && reducedMotion) render(1000)
    }

    function render(now: number) {
      raf = 0
      if (!visible) return

      // Frame-rate-independent (60Hz / 120Hz ProMotion) exponential damping
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) * 0.001))
      lastFrameTime = now
      const pointerDamp = reducedMotion ? 1 : 1 - Math.exp(-4.8 * dt)
      const scrollDamp = reducedMotion ? 1 : 1 - Math.exp(-9.5 * dt)

      pointer.x += (targetPointer.x - pointer.x) * pointerDamp
      pointer.y += (targetPointer.y - pointer.y) * pointerDamp
      scrollVal += (targetScrollVal - scrollVal) * scrollDamp
      scrollVel *= Math.exp(-5.2 * dt)

      const timeSec = reducedMotion ? 1.0 : now * 0.001

      if (modelLoaded && !isCompactScreen) {
        // Big 53T Master Gears prominently visible on Left & Right edges; Small 20T & 18T above and below!
        const anchorX = halfWorldWidth + 0.18
        const baseDrive = scrollVal * 7.8 + timeSec * 0.042

        for (let i = 0; i < flanks.length; i += 1) {
          const flank = flanks[i]
          const s = flank.sideSign

          const rotMaster = -s * baseDrive
          const rotUpper = calcMeshAngle(flank.phiUpper, rotMaster, 53, 20)
          const rotLower = calcMeshAngle(flank.phiLower, rotMaster, 53, 18)

          flank.root.position.set(
            s * anchorX + pointer.x * 0.05,
            -0.05 - pointer.y * 0.035,
            0.0,
          )
          flank.root.rotation.y = -s * 0.44 + pointer.x * 0.04
          flank.root.rotation.x = 0.10 - pointer.y * 0.03

          flank.masterPivot.rotation.z = rotMaster
          flank.hubPivot.rotation.z = rotMaster
          flank.upperPinionPivot.rotation.z = rotUpper
          flank.upperBearingPivot.rotation.z = rotUpper * 0.45
          flank.lowerPinionPivot.rotation.z = rotLower
          flank.lowerBearingPivot.rotation.z = rotLower * 0.45

          for (let p = 0; p < flank.programs.length; p += 1) {
            flank.programs[p].uniforms.uScrollVel.value = scrollVel
          }
        }

        renderer.render({ scene, camera, sort: false, frustumCull: false })
      } else {
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      }

      if (!reducedMotion && !isCompactScreen) {
        raf = window.requestAnimationFrame(render)
      }
    }

    const observer = new IntersectionObserver(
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
      { rootMargin: '240px 0px' },
    )

    const resizeObserver = new ResizeObserver(() => {
      resize()
      updateScroll()
      if (visible && reducedMotion) render(1000)
    })

    observer.observe(spine)
    resizeObserver.observe(container)
    resizeObserver.observe(spine)
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('resize', updateScroll, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    resize()
    updateScroll()
    raf = window.requestAnimationFrame(render)

    return () => {
      disposed = true
      visible = false
      if (raf) window.cancelAnimationFrame(raf)
      observer.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', updateScroll)
      window.removeEventListener('pointermove', onPointerMove)
      if (gl.canvas.parentElement === container) {
        container.removeChild(gl.canvas)
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [spineRef])

  return (
    <div className="home-flanks-track" aria-hidden="true">
      <div className="home-flanks-sticky-stage">
        <div className="home-flanks-shader" ref={containerRef} />
      </div>
    </div>
  )
}
