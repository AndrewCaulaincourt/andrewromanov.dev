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
uniform float uScreenBlend;
varying vec2 vUv;

// Interleaved gradient noise for zero-banding 10-bit+ smooth dark gradients on Retina displays
float ign(vec2 pixel) {
  vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(pixel, magic.xy)));
}

void main() {
  vec2 aspectUv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y;
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  vec3 bg = vec3(0.0196, 0.0196, 0.0275); // #050507 Space Black
  vec3 flagOrange = vec3(1.0, 0.333, 0.102); // #FF551A Action Orange
  vec3 warmPlatinum = vec3(0.98, 0.94, 0.91);
  vec3 coolTitanium = vec3(0.42, 0.45, 0.54);

  // Wide, calm architectural horizon arc rising gently near the bottom of the stage
  // Radius is huge (3.85) so it reads as a precision machined studio horizon, not a planet
  vec2 arcCenter = vec2(0.0, -4.16);
  float arcRadius = 3.84;
  vec2 dVec = aspectUv - arcCenter;
  float dist = length(dVec) - arcRadius;

  // Interactive studio key-light position gliding smoothly with pointer + subtle breathing
  float lightX = uPointer.x * 0.42 * min(aspect * 0.55, 1.0) + sin(uTime * 0.35) * 0.08;
  float dxLight = aspectUv.x - lightX;
  float lateralFalloff = exp(-dxLight * dxLight * 1.35);
  float wideFalloff = exp(-aspectUv.x * aspectUv.x * 0.55);

  // Horizontal edge fade so the arc dissolves gracefully before left/right viewport edges
  float wingMask = smoothstep(0.50, 0.12, abs(vUv.x - 0.5));

  // 1. Soft upward theatrical studio wash above the horizon
  float upwardGlow = exp(-max(dist, 0.0) * 3.2) * wideFalloff * wingMask;
  float keyGlow = exp(-max(dist, 0.0) * 6.8) * lateralFalloff * wingMask;

  // 2. Razor-sharp 1.2px anodized titanium + Action-Orange specular bevel right along dist == 0
  float px = 1.0 / max(uResolution.y, 1.0);
  float rimCore = exp(-abs(dist) / (px * 1.35)) * wingMask;
  float rimHalo = exp(-abs(dist) / (px * 8.5)) * wingMask;

  // 3. Below the arc (dist < 0): dark brushed obsidian surface fading cleanly into #050507 footer
  float belowSurface = smoothstep(0.0, -0.18, dist) * (1.0 - smoothstep(-0.18, -0.46, dist));
  vec3 glow = vec3(0.0);

  // Atmospheric studio up-light
  glow += flagOrange * upwardGlow * 0.095;
  glow += mix(flagOrange, warmPlatinum, 0.18) * keyGlow * 0.135;

  // Subtle brushed reflection immediately below the bevel
  glow += mix(coolTitanium * 0.14, flagOrange * 0.18, lateralFalloff) * belowSurface * wideFalloff * wingMask * 0.38;

  // Precision machined bevel highlight
  vec3 bevelColor = mix(coolTitanium * 0.55, mix(flagOrange, warmPlatinum, 0.48), lateralFalloff * 0.85 + 0.15);
  glow += flagOrange * rimHalo * (0.16 + 0.28 * lateralFalloff);
  glow += bevelColor * rimCore * (0.42 + 0.58 * lateralFalloff);

  // Top & bottom edge safety fade to exact #050507
  float edgeY = smoothstep(0.50, 0.38, abs(vUv.y - 0.5));
  glow *= edgeY;

  float dither = (ign(gl_FragCoord.xy) - 0.5) / 255.0;

  if (uScreenBlend > 0.5) {
    // Solid planetary occlusion ON and BELOW the orange horizon arc (dist <= 0) with a soft
    // atmospheric limb feather just above the line so stars & comets reach the horizon
    // without ever crossing onto or shining through the orange arc.
    float arcBodyOcclusion = 1.0 - smoothstep(-px * 2.0, px * 26.0, dist);
    float bottomFooterSeal = smoothstep(0.035, 0.0, vUv.y);
    float occlusion = clamp(max(arcBodyOcclusion, bottomFooterSeal), 0.0, 1.0);

    vec3 glowClamped = clamp(glow, 0.0, 1.0);
    float glowAlpha = clamp(max(glowClamped.r, max(glowClamped.g, glowClamped.b)), 0.0, 1.0);
    float outAlpha = clamp(occlusion + glowAlpha * (1.0 - occlusion), 0.0, 1.0);
    vec3 premul = clamp(bg * occlusion + glowClamped + dither * occlusion, 0.0, 1.0);

    gl_FragColor = vec4(premul, outAlpha);
    return;
  }

  vec3 col = clamp(bg + glow + dither, 0.0, 1.0);

  gl_FragColor = vec4(col, 1.0);
}
`

export default function ContactHorizonShader({ screenBlend = false }: { screenBlend?: boolean } = {}) {
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const renderer = new Renderer({
      alpha: screenBlend,
      premultipliedAlpha: true,
      antialias: false,
      dpr,
      powerPreference: 'high-performance',
    })
    const gl = renderer.gl
    if (screenBlend) {
      gl.clearColor(0, 0, 0, 0)
    } else {
      gl.clearColor(0.0196, 0.0196, 0.0275, 1)
    }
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
        uTime: { value: 0 },
        uPointer: { value: pointerUniform },
        uScreenBlend: { value: screenBlend ? 1 : 0 },
      },
    })

    const mesh = new Mesh(gl, { geometry, program })

    const pointer = { x: 0, y: 0 }
    const targetPointer = { x: 0, y: 0 }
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
      if (visible && !raf && reducedMotion) render(0)
    }

    function render(now: number) {
      raf = 0
      if (!visible) return

      pointer.x += (targetPointer.x - pointer.x) * (reducedMotion ? 1 : 0.05)
      pointer.y += (targetPointer.y - pointer.y) * (reducedMotion ? 1 : 0.05)

      pointerUniform[0] = pointer.x
      pointerUniform[1] = pointer.y
      program.uniforms.uTime.value = reducedMotion ? 0 : now * 0.001

      renderer.render({ scene: mesh })

      if (!reducedMotion) {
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
      rootMargin: '200px 0px',
    })
    const ro = new ResizeObserver(resize)

    resize()
    io.observe(container)
    ro.observe(container)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    start()

    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      if (gl.canvas.parentElement === container) container.removeChild(gl.canvas)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
    }, [screenBlend])

  return (
    <div
      className={`contact-horizon-shader${screenBlend ? ' contact-horizon-shader--blend' : ''}`}
      ref={containerRef}
      aria-hidden="true"
    />
  )
}
