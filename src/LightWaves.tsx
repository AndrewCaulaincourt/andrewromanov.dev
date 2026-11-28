import { Mesh, Program, Renderer, Triangle } from 'ogl'
import { useEffect, useRef } from 'react'

// A restrained light adaptation of Tom Hinton's “Waves” fragment shader.
const vertexShader = `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`

const fragmentShader = `
precision highp float;

uniform float uTime;
uniform vec3 uResolution;
uniform vec2 uPointer;
uniform float uScroll;
uniform float uIntensity;
uniform float uPatternScale;
varying vec2 vUv;

void coswarp(inout vec3 value, float scale) {
  value.xyz += scale * .10 * cos(3.0 * value.yzx + uTime * .25);
  value.xyz += scale * .05 * cos(11.0 * value.yzx + uTime * .21);
  value.xyz += scale * .025 * cos(17.0 * value.yzx + uTime * .17);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - uResolution.xy * .5) / uResolution.y + .5;
  vec2 pointerShift = (uPointer - .5) * vec2(.055, .035);
  uv += pointerShift;
  uv.y += (uScroll - .5) * .12;

  float t = uTime * .20 + length(fract((uv - .5) * uPatternScale));
  float t2 = uTime * .10 + length(fract((uv - .5) * uPatternScale * 2.0));
  vec2 baseUv = uv;

  vec3 warp = vec3(uv.x, uv.y, 1.0);
  coswarp(warp, 2.75);
  uv += warp.rg;

  vec3 wave = vec3(0.0, .5, baseUv.x);
  wave.r = sin(uTime * .20) + sin(length(uv - .5) * uPatternScale);
  wave.g = sin(uTime * .30) + sin(length(uv - .5) * uPatternScale * 2.0);
  coswarp(wave, 2.8);

  float field = smoothstep(wave.r, sin(t2), sin(t));
  float ink = smoothstep(.08, .92, 1.0 - field);
  float contour = 1.0 - smoothstep(.02, .28, abs(field - .5));
  float alpha = (ink * .72 + contour * .28) * uIntensity;
  vec3 tint = mix(vec3(.23, .38, 1.0), vec3(.46, .34, 1.0), baseUv.x);

  gl_FragColor = vec4(tint, alpha);
}
`

export default function LightWaves({ intensity = .13, speed = .42, cellSize = 90 }: { intensity?: number; speed?: number; cellSize?: number }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new Renderer({ alpha: true, premultipliedAlpha: false, dpr: Math.min(window.devicePixelRatio || 1, 1.15) })
    const gl = renderer.gl
    gl.clearColor(0, 0, 0, 0)
    container.appendChild(gl.canvas)

    const geometry = new Triangle(gl)
    const program = new Program(gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: [1, 1, 1] },
        uPointer: { value: new Float32Array([.5, .5]) },
        uScroll: { value: .5 },
        uIntensity: { value: intensity },
        uPatternScale: { value: 10 },
      },
    })
    const mesh = new Mesh(gl, { geometry, program })
    const pointer = [.5, .5]
    const targetPointer = [.5, .5]
    let scroll = .5
    let targetScroll = .5
    let visible = false
    let frame = 0

    const resize = () => {
      const width = Math.max(1, container.offsetWidth)
      const height = Math.max(1, container.offsetHeight)
      renderer.setSize(width, height)
      program.uniforms.uResolution.value = [gl.canvas.width, gl.canvas.height, gl.canvas.width / gl.canvas.height]
      program.uniforms.uPatternScale.value = height / cellSize
    }
    const updatePointer = (event: PointerEvent) => {
      const bounds = container.getBoundingClientRect()
      targetPointer[0] = Math.min(1, Math.max(0, (event.clientX - bounds.left) / Math.max(1, bounds.width)))
      targetPointer[1] = 1 - Math.min(1, Math.max(0, (event.clientY - bounds.top) / Math.max(1, bounds.height)))
    }
    const updateScroll = () => {
      const bounds = container.getBoundingClientRect()
      targetScroll = Math.min(1, Math.max(0, (window.innerHeight - bounds.top) / Math.max(1, window.innerHeight + bounds.height)))
    }
    const render = (time: number) => {
      frame = 0
      if (!visible) return
      pointer[0] += (targetPointer[0] - pointer[0]) * .025
      pointer[1] += (targetPointer[1] - pointer[1]) * .025
      scroll += (targetScroll - scroll) * .035
      program.uniforms.uTime.value = reducedMotion ? 2.4 : time * .001 * speed
      program.uniforms.uPointer.value[0] = pointer[0]
      program.uniforms.uPointer.value[1] = pointer[1]
      program.uniforms.uScroll.value = scroll
      renderer.render({ scene: mesh })
      if (!reducedMotion) frame = window.requestAnimationFrame(render)
    }
    const start = () => {
      visible = true
      if (!frame) frame = window.requestAnimationFrame(render)
    }
    const stop = () => {
      visible = false
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
    }

    const visibilityObserver = new IntersectionObserver(([entry]) => entry.isIntersecting ? start() : stop(), { rootMargin: '160px 0px' })
    const resizeObserver = new ResizeObserver(resize)

    resize()
    updateScroll()
    visibilityObserver.observe(container)
    resizeObserver.observe(container)
    window.addEventListener('pointermove', updatePointer, { passive: true })
    window.addEventListener('scroll', updateScroll, { passive: true })

    return () => {
      stop()
      visibilityObserver.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', updatePointer)
      window.removeEventListener('scroll', updateScroll)
      if (gl.canvas.parentElement === container) container.removeChild(gl.canvas)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [cellSize, intensity, speed])

  return <div ref={containerRef} className="light-waves-canvas" />
}
