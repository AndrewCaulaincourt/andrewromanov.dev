import { Mesh, Program, Renderer, Triangle } from 'ogl'
import { useEffect, useRef } from 'react'

// Adapted from the open-source React Bits Soft Aurora background.
type SoftAuroraProps = {
  speed?: number
  scale?: number
  brightness?: number
  color1?: string
  color2?: string
  noiseFrequency?: number
  noiseAmplitude?: number
  bandHeight?: number
  bandSpread?: number
  mouseInfluence?: number
}

function hexToVec3(hex: string): [number, number, number] {
  const value = hex.replace('#', '')
  return [
    parseInt(value.slice(0, 2), 16) / 255,
    parseInt(value.slice(2, 4), 16) / 255,
    parseInt(value.slice(4, 6), 16) / 255,
  ]
}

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
uniform float uSpeed;
uniform float uScale;
uniform float uBrightness;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform float uNoiseFreq;
uniform float uNoiseAmp;
uniform float uBandHeight;
uniform float uBandSpread;
uniform vec2 uMouse;
uniform float uMouseInfluence;
uniform float uScroll;

#define TAU 6.28318

vec3 gradientHash(vec3 p) {
  p = vec3(
    dot(p, vec3(127.1, 311.7, 234.6)),
    dot(p, vec3(269.5, 183.3, 198.3)),
    dot(p, vec3(169.5, 283.3, 156.9))
  );
  vec3 h = fract(sin(p) * 43758.5453123);
  float phi = acos(2.0 * h.x - 1.0);
  float theta = TAU * h.y;
  return vec3(cos(theta) * sin(phi), sin(theta) * cos(phi), cos(phi));
}

float quinticSmooth(float t) {
  float t2 = t * t;
  float t3 = t * t2;
  return 6.0 * t3 * t2 - 15.0 * t2 * t2 + 10.0 * t3;
}

vec3 cosineGradient(float t, vec3 a, vec3 b, vec3 c, vec3 d) {
  return a + b * cos(TAU * (c * t + d));
}

float perlin3D(float amplitude, float frequency, float px, float py, float pz) {
  float x = px * frequency;
  float y = py * frequency;
  float fx = floor(x); float fy = floor(y); float fz = floor(pz);
  float cx = ceil(x);  float cy = ceil(y);  float cz = ceil(pz);

  vec3 g000 = gradientHash(vec3(fx, fy, fz));
  vec3 g100 = gradientHash(vec3(cx, fy, fz));
  vec3 g010 = gradientHash(vec3(fx, cy, fz));
  vec3 g110 = gradientHash(vec3(cx, cy, fz));
  vec3 g001 = gradientHash(vec3(fx, fy, cz));
  vec3 g101 = gradientHash(vec3(cx, fy, cz));
  vec3 g011 = gradientHash(vec3(fx, cy, cz));
  vec3 g111 = gradientHash(vec3(cx, cy, cz));

  float d000 = dot(g000, vec3(x - fx, y - fy, pz - fz));
  float d100 = dot(g100, vec3(x - cx, y - fy, pz - fz));
  float d010 = dot(g010, vec3(x - fx, y - cy, pz - fz));
  float d110 = dot(g110, vec3(x - cx, y - cy, pz - fz));
  float d001 = dot(g001, vec3(x - fx, y - fy, pz - cz));
  float d101 = dot(g101, vec3(x - cx, y - fy, pz - cz));
  float d011 = dot(g011, vec3(x - fx, y - cy, pz - cz));
  float d111 = dot(g111, vec3(x - cx, y - cy, pz - cz));

  float sx = quinticSmooth(x - fx);
  float sy = quinticSmooth(y - fy);
  float sz = quinticSmooth(pz - fz);
  float lx00 = mix(d000, d100, sx);
  float lx10 = mix(d010, d110, sx);
  float lx01 = mix(d001, d101, sx);
  float lx11 = mix(d011, d111, sx);
  return amplitude * mix(mix(lx00, lx10, sy), mix(lx01, lx11, sy), sz);
}

float auroraGlow(float t, vec2 shift) {
  vec2 uv = gl_FragCoord.xy / uResolution.y;
  uv += shift;
  uv.y += uScroll * 0.16;
  uv.x += sin(uScroll * 3.14159) * 0.035;

  float noiseVal = 0.0;
  float freq = uNoiseFreq;
  float amp = uNoiseAmp;
  vec2 samplePos = uv * uScale;
  for (float i = 0.0; i < 3.0; i += 1.0) {
    noiseVal += perlin3D(amp, freq, samplePos.x, samplePos.y, t);
    amp *= 0.16;
    freq *= 2.0;
  }

  float yBand = uv.y * 10.0 - uBandHeight * 10.0;
  return 0.3 * max(exp(uBandSpread * (1.0 - 1.1 * abs(noiseVal + yBand))), 0.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  float t = uSpeed * 0.4 * uTime;
  vec2 shift = (uMouse - 0.5) * uMouseInfluence;

  vec3 col = vec3(0.0);
  col += 0.92 * auroraGlow(t, shift) * cosineGradient(uv.x + uTime * uSpeed * 0.08, vec3(0.5), vec3(0.5), vec3(1.0), vec3(0.30, 0.20, 0.20)) * uColor1;
  col += 0.82 * auroraGlow(t + 0.34, shift) * cosineGradient(uv.x + uTime * uSpeed * 0.04, vec3(0.5), vec3(0.5), vec3(2.0, 1.0, 0.0), vec3(0.50, 0.20, 0.25)) * uColor2;

  col *= uBrightness;
  float alpha = clamp(length(col), 0.0, 0.86);
  gl_FragColor = vec4(col, alpha);
}
`

export default function SoftAurora({
  speed = 0.32,
  scale = 1.35,
  brightness = 0.78,
  color1 = '#4d73ff',
  color2 = '#7d52ff',
  noiseFrequency = 2.2,
  noiseAmplitude = 0.82,
  bandHeight = 0.52,
  bandSpread = 1.12,
  mouseInfluence = 0.16,
}: SoftAuroraProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new Renderer({ alpha: true, premultipliedAlpha: false, dpr: Math.min(window.devicePixelRatio || 1, 1.25) })
    const gl = renderer.gl
    gl.clearColor(0, 0, 0, 0)
    container.appendChild(gl.canvas)

    const geometry = new Triangle(gl)
    const program = new Program(gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: [1, 1, 1] },
        uSpeed: { value: speed },
        uScale: { value: scale },
        uBrightness: { value: brightness },
        uColor1: { value: hexToVec3(color1) },
        uColor2: { value: hexToVec3(color2) },
        uNoiseFreq: { value: noiseFrequency },
        uNoiseAmp: { value: noiseAmplitude },
        uBandHeight: { value: bandHeight },
        uBandSpread: { value: bandSpread },
        uMouse: { value: new Float32Array([0.5, 0.5]) },
        uMouseInfluence: { value: mouseInfluence },
        uScroll: { value: 0 },
      },
    })
    const mesh = new Mesh(gl, { geometry, program })
    const currentMouse = [0.5, 0.5]
    const targetMouse = [0.5, 0.5]
    let currentScroll = 0
    let targetScroll = 0
    let active = false
    let animationFrame = 0

    const resize = () => {
      const width = Math.max(1, container.offsetWidth)
      const height = Math.max(1, container.offsetHeight)
      renderer.setSize(width, height)
      program.uniforms.uResolution.value = [gl.canvas.width, gl.canvas.height, gl.canvas.width / gl.canvas.height]
    }
    const updateScroll = () => {
      const range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      targetScroll = window.scrollY / range
    }
    const updateMouse = (event: PointerEvent) => {
      targetMouse[0] = event.clientX / window.innerWidth
      targetMouse[1] = 1 - event.clientY / window.innerHeight
    }
    const render = (time: number) => {
      animationFrame = 0
      if (!active) return
      currentMouse[0] += .035 * (targetMouse[0] - currentMouse[0])
      currentMouse[1] += .035 * (targetMouse[1] - currentMouse[1])
      currentScroll += .04 * (targetScroll - currentScroll)
      program.uniforms.uTime.value = reducedMotion ? 0 : time * .001
      program.uniforms.uMouse.value[0] = currentMouse[0]
      program.uniforms.uMouse.value[1] = currentMouse[1]
      program.uniforms.uScroll.value = currentScroll
      renderer.render({ scene: mesh })
      if (!reducedMotion) animationFrame = window.requestAnimationFrame(render)
    }
    const start = () => {
      active = true
      if (!animationFrame) animationFrame = window.requestAnimationFrame(render)
    }
    const stop = () => {
      active = false
      if (animationFrame) window.cancelAnimationFrame(animationFrame)
      animationFrame = 0
    }
    const visibilityObserver = new IntersectionObserver(([entry]) => entry.isIntersecting ? start() : stop(), { rootMargin: '120px 0px' })
    const resizeObserver = new ResizeObserver(resize)

    resize()
    updateScroll()
    visibilityObserver.observe(container)
    resizeObserver.observe(container)
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('pointermove', updateMouse, { passive: true })

    return () => {
      stop()
      visibilityObserver.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('pointermove', updateMouse)
      if (gl.canvas.parentElement === container) container.removeChild(gl.canvas)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [bandHeight, bandSpread, brightness, color1, color2, mouseInfluence, noiseAmplitude, noiseFrequency, scale, speed])

  return <div ref={containerRef} className="soft-aurora-container" />
}
