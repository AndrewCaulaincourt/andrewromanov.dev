import { useEffect, useRef } from 'react'

const INTERACTIVE_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  'summary',
  '[role="button"]',
  '[role="tab"]',
  'label',
  'select',
].join(', ')

const TEXT_INPUT_SELECTOR = [
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"])',
  'textarea',
  '[contenteditable="true"]',
].join(', ')

const VERT_SRC = `
attribute vec2 aPos;
attribute float aSize;
attribute float aAlpha;
attribute float aHeat;

uniform vec2 uRes;
uniform float uDpr;

varying float vAlpha;
varying float vHeat;

void main() {
  vec2 clip = (aPos / uRes) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = aSize * uDpr;
  vAlpha = aAlpha;
  vHeat = aHeat;
}
`

const FRAG_SRC = `
precision highp float;

varying float vAlpha;
varying float vHeat;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;

  // Negative vHeat encodes the soft volumetric binding aura under the cluster core
  if (vHeat < -0.5) {
    float field = exp(-r * r * 4.2) * (1.0 - r * r);
    vec3 fieldCol = mix(vec3(1.0, 0.38, 0.12), vec3(1.0, 0.86, 0.72), exp(-r * r * 6.0));
    float a = field * vAlpha;
    gl_FragColor = vec4(fieldCol * a, a);
    return;
  }

  // Crisp luminous spherical particle + soft atmospheric corona
  float core = smoothstep(0.38, 0.10, r);
  float halo = exp(-r * r * 5.0) * 0.54 * (1.0 - r);
  float alpha = clamp(core + halo, 0.0, 1.0) * vAlpha;

  vec3 pureWhite = vec3(1.0, 1.0, 1.0);
  vec3 starSilver = vec3(0.93, 0.96, 1.0);
  vec3 flagship = vec3(1.0, 0.34, 0.09);

  vec3 haloCol = mix(starSilver, flagship, vHeat);
  vec3 coreCol = mix(pureWhite, vec3(1.0, 0.72, 0.48), vHeat * 0.55);
  vec3 rgb = mix(haloCol, coreCol, core);

  gl_FragColor = vec4(rgb * alpha, alpha);
}
`

type TrailEmber = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  heat: number
}

function fract(x: number) {
  return x - Math.floor(x)
}

function hash1(n: number) {
  return fract(Math.sin(n * 127.1 + 311.7) * 43758.5453123)
}

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh)
    return null
  }
  return sh
}

export default function ParticleClusterCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canUseFinePointer =
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!canUseFinePointer) return

    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    })
    if (!gl) return

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
    if (!vs || !fs) return

    const prog = gl.createProgram()
    if (!prog) return
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return

    gl.useProgram(prog)

    const rootHtml = document.documentElement
    rootHtml.classList.add('has-particle-cursor')

    const locPos = gl.getAttribLocation(prog, 'aPos')
    const locSize = gl.getAttribLocation(prog, 'aSize')
    const locAlpha = gl.getAttribLocation(prog, 'aAlpha')
    const locHeat = gl.getAttribLocation(prog, 'aHeat')
    const locRes = gl.getUniformLocation(prog, 'uRes')
    const locDpr = gl.getUniformLocation(prog, 'uDpr')

    // 78 centrally-condensed cluster particles + up to 136 wake embers + aura + pinpoint core
    const CLUSTER_COUNT = 78
    const MAX_EMBERS = 136
    const MAX_POINTS = 2 + CLUSTER_COUNT + MAX_EMBERS
    const STRIDE = 5
    const gpuData = new Float32Array(MAX_POINTS * STRIDE)

    const anchorX = new Float32Array(CLUSTER_COUNT)
    const anchorY = new Float32Array(CLUSTER_COUNT)
    const burstR = new Float32Array(CLUSTER_COUNT)
    const burstVel = new Float32Array(CLUSTER_COUNT)

    const baseR = new Float32Array(CLUSTER_COUNT)
    const baseAngle = new Float32Array(CLUSTER_COUNT)
    const angularSpeed = new Float32Array(CLUSTER_COUNT)
    const eccY = new Float32Array(CLUSTER_COUNT)
    const followRate = new Float32Array(CLUSTER_COUNT)
    const orbSize = new Float32Array(CLUSTER_COUNT)
    const orbHeat = new Float32Array(CLUSTER_COUNT)
    const orbPhase = new Float32Array(CLUSTER_COUNT)
    const normT = new Float32Array(CLUSTER_COUNT)

    const GOLDEN_ANGLE = 2.399963229728653

    for (let i = 0; i < CLUSTER_COUNT; i++) {
      const t = i / (CLUSTER_COUNT - 1)
      normT[i] = t
      const h1 = hash1(i * 1.73 + 0.41)
      const h2 = hash1(i * 3.91 + 2.17)
      const h3 = hash1(i * 7.13 + 5.89)

      // Centrally condensed («сгусток») radial profile: dense bright heart, feathered outer halo (no cookie edge!)
      const r = 1.6 + Math.pow(t, 1.38) * 18.2 * (0.82 + h1 * 0.36)
      baseR[i] = r
      baseAngle[i] = (i + 1) * GOLDEN_ANGLE + (h2 - 0.5) * 0.35

      // Smooth differential swirl + slight opposing sub-currents for organic living motion
      const dir = i % 7 === 0 ? -0.75 : 1
      angularSpeed[i] = dir * (2.1 / (1 + r * 0.08) + h3 * 0.35)
      eccY[i] = 0.76 + h1 * 0.24

      // Extended 2x fluid inertia range: inner core tracks instantly (46), outer halo streams into a 2x longer comet tail (1.45)
      followRate[i] = 1.45 + 44.5 * Math.pow(1 - t, 2.45)

      // Larger bright orbs in core (8.4px) tapering to delicate outer sparks (3.4px)
      orbSize[i] = (8.2 - Math.pow(t, 0.78) * 4.7) + h2 * 1.4
      orbHeat[i] = h3 < 0.40 ? 0.94 : h3 < 0.64 ? 0.44 : 0.02
      orbPhase[i] = h1 * Math.PI * 2
    }

    const embers: TrailEmber[] = []

    const vbo = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
    gl.bufferData(gl.ARRAY_BUFFER, gpuData.byteLength, gl.DYNAMIC_DRAW)

    const bpe = Float32Array.BYTES_PER_ELEMENT
    gl.enableVertexAttribArray(locPos)
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, STRIDE * bpe, 0)
    gl.enableVertexAttribArray(locSize)
    gl.vertexAttribPointer(locSize, 1, gl.FLOAT, false, STRIDE * bpe, 2 * bpe)
    gl.enableVertexAttribArray(locAlpha)
    gl.vertexAttribPointer(locAlpha, 1, gl.FLOAT, false, STRIDE * bpe, 3 * bpe)
    gl.enableVertexAttribArray(locHeat)
    gl.vertexAttribPointer(locHeat, 1, gl.FLOAT, false, STRIDE * bpe, 4 * bpe)

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    let dpr = 1
    let vw = window.innerWidth
    let vh = window.innerHeight

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      vw = window.innerWidth
      vh = window.innerHeight
      canvas.width = Math.round(vw * dpr)
      canvas.height = Math.round(vh * dpr)
      canvas.style.width = `${vw}px`
      canvas.style.height = `${vh}px`
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()

    let pointerX = -300
    let pointerY = -300
    let prevPointerX = -300
    let prevPointerY = -300
    let coreX = -300
    let coreY = -300
    let wakeCarry = 0

    let hasEntered = false
    let isVisible = false
    let isInteractive = false
    let isTextInput = false
    let isPressed = false

    let visMix = 0
    let hoverMix = 0
    let pressMix = 0

    let rafId = 0
    let lastTs = performance.now()

    const spawnEmber = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      size: number,
      maxLife: number,
      heat: number,
    ) => {
      if (embers.length >= MAX_EMBERS) embers.shift()
      embers.push({ x, y, vx, vy, life: maxLife, maxLife, size, heat })
    }

    const snapAll = (x: number, y: number) => {
      coreX = x
      coreY = y
      prevPointerX = x
      prevPointerY = y
      for (let i = 0; i < CLUSTER_COUNT; i++) {
        anchorX[i] = x
        anchorY[i] = y
        burstR[i] = 0
        burstVel[i] = 0
      }
    }

    const updateTargetFlags = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        isInteractive = false
        isTextInput = false
        return
      }
      isTextInput = Boolean(target.closest(TEXT_INPUT_SELECTOR))
      isInteractive = !isTextInput && Boolean(target.closest(INTERACTIVE_SELECTOR))
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const nx = e.clientX
      const ny = e.clientY

      if (!hasEntered) {
        hasEntered = true
        isVisible = true
        snapAll(nx, ny)
      }

      const dx = nx - prevPointerX
      const dy = ny - prevPointerY
      const dist = Math.hypot(dx, dy)

      if (!isTextInput && dist > 2.0) {
        wakeCarry += dist
        const step = 6.5
        while (wakeCarry >= step) {
          wakeCarry -= step
          const backAng = Math.atan2(dy, dx) + Math.PI + (Math.random() - 0.5) * 0.95
          const spd = 8 + Math.min(dist * 0.85, 52) * (0.3 + Math.random() * 0.7)
          const perp = Math.atan2(dy, dx) + Math.PI * 0.5
          const spread = (Math.random() - 0.5) * 10
          spawnEmber(
            nx + Math.cos(perp) * spread,
            ny + Math.sin(perp) * spread,
            Math.cos(backAng) * spd,
            Math.sin(backAng) * spd,
            4.2 + Math.random() * 3.2,
            0.68 + Math.random() * 0.52,
            Math.random() < 0.5 ? 0.94 : 0.06,
          )
        }
      }

      prevPointerX = nx
      prevPointerY = ny
      pointerX = nx
      pointerY = ny
      isVisible = true
      updateTargetFlags(e.target)
    }

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      updateTargetFlags(e.target)
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || isTextInput) return
      isPressed = true
      isVisible = true
      pointerX = e.clientX
      pointerY = e.clientY
      if (!hasEntered) {
        hasEntered = true
        snapAll(pointerX, pointerY)
      }

      for (let i = 0; i < CLUSTER_COUNT; i++) {
        burstVel[i] = 90 + normT[i] * 130 + hash1(i * 5.3) * 45
      }

      const burstN = 18
      for (let k = 0; k < burstN; k++) {
        const a = (k / burstN) * Math.PI * 2 + (Math.random() - 0.5) * 0.22
        const spd = 80 + Math.random() * 120
        spawnEmber(
          pointerX,
          pointerY,
          Math.cos(a) * spd,
          Math.sin(a) * spd,
          5.2 + Math.random() * 2.8,
          0.36 + Math.random() * 0.2,
          k % 2 === 0 ? 0.94 : 0.04,
        )
      }
    }

    const onPointerUp = () => {
      isPressed = false
    }

    const onMouseOutWindow = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        isVisible = false
        isPressed = false
      }
    }

    const onWindowBlur = () => {
      isVisible = false
      isPressed = false
    }

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render)
      if (document.hidden) {
        lastTs = now
        return
      }

      const dt = Math.min(0.032, Math.max(0.001, (now - lastTs) * 0.001))
      lastTs = now
      const tSec = now * 0.001

      const targetVis = isVisible && !isTextInput ? 1 : 0
      visMix += (targetVis - visMix) * (1 - Math.exp(-16 * dt))
      hoverMix += ((isInteractive ? 1 : 0) - hoverMix) * (1 - Math.exp(-14 * dt))
      pressMix += ((isPressed ? 1 : 0) - pressMix) * (1 - Math.exp(-22 * dt))

      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)

      if (visMix < 0.004 && embers.length === 0) return

      const coreFollow = 1 - Math.exp(-58 * dt)
      coreX += (pointerX - coreX) * coreFollow
      coreY += (pointerY - coreY) * coreFollow

      let drawCount = 0

      // 0. Soft volumetric binding aura underneath the cluster heart
      if (visMix >= 0.004) {
        gpuData[0] = coreX
        gpuData[1] = coreY
        gpuData[2] = (34 + hoverMix * 4 - pressMix * 6) * visMix
        gpuData[3] = 0.26 * visMix
        gpuData[4] = -1.0 // volumetric field mode
        drawCount++
      }

      // 1. Trailing comet-wake embers
      for (let i = embers.length - 1; i >= 0; i--) {
        const em = embers[i]
        em.life -= dt
        if (em.life <= 0) {
          embers.splice(i, 1)
          continue
        }
        const drag = Math.exp(-2.3 * dt)
        em.vx *= drag
        em.vy *= drag
        em.vx += Math.sin(em.y * 0.05 + tSec * 3.2) * 20 * dt
        em.vy += Math.cos(em.x * 0.05 - tSec * 3.2) * 20 * dt
        em.x += em.vx * dt
        em.y += em.vy * dt

        const lifeRatio = em.life / em.maxLife
        const base = drawCount * STRIDE
        gpuData[base] = em.x
        gpuData[base + 1] = em.y
        gpuData[base + 2] = em.size * (0.38 + 0.62 * lifeRatio)
        gpuData[base + 3] = Math.pow(lifeRatio, 1.35) * 0.82
        gpuData[base + 4] = em.heat
        drawCount++
      }

      if (visMix >= 0.004) {
        const radiusScale = (1 - hoverMix * 0.36) * (1 - pressMix * 0.3)
        const spinBoost = 1 + hoverMix * 0.9 + pressMix * 0.55
        const burstDamp = Math.exp(-9.0 * dt)
        const burstRelax = 1 - Math.exp(-10.5 * dt)

        // 2. Centrally-condensed 78 cluster orbs (draw outer-to-inner so bright heart sits on top!)
        for (let i = CLUSTER_COUNT - 1; i >= 0; i--) {
          const t = normT[i]

          const kAdv = 1 - Math.exp(-followRate[i] * (1 + hoverMix * 0.7) * dt)
          anchorX[i] += (pointerX - anchorX[i]) * kAdv
          anchorY[i] += (pointerY - anchorY[i]) * kAdv

          burstR[i] += burstVel[i] * dt
          burstVel[i] *= burstDamp
          burstR[i] -= burstR[i] * burstRelax

          const ang = baseAngle[i] + tSec * angularSpeed[i] * spinBoost
          const wave =
            1 +
            Math.sin(tSec * 2.5 + orbPhase[i]) * 0.14 +
            Math.cos(tSec * 1.8 - ang * 2) * 0.08
          const r = baseR[i] * radiusScale * wave + burstR[i]

          const ox = Math.cos(ang) * r
          const oy = Math.sin(ang) * r * eccY[i]

          const twinkle = 0.82 + 0.18 * Math.sin(tSec * 3.8 + orbPhase[i])
          // Feathered radial falloff: bright dense core (0.95) -> soft airy periphery (0.28)
          const radialAlpha = 0.95 - Math.pow(t, 0.85) * 0.64
          const trailDist = Math.hypot(anchorX[i] - coreX, anchorY[i] - coreY)
          const wakeAtten = trailDist > 52 ? Math.max(0.22, Math.exp(-(trailDist - 52) * 0.0055)) : 1

          const base = drawCount * STRIDE
          gpuData[base] = anchorX[i] + ox
          gpuData[base + 1] = anchorY[i] + oy
          gpuData[base + 2] = orbSize[i] * (1 - hoverMix * 0.12)
          gpuData[base + 3] = Math.min(0.96, visMix * radialAlpha * twinkle * wakeAtten)
          gpuData[base + 4] = orbHeat[i]
          drawCount++
        }

        // 3. Radiant singularity nucleus right on exact click coordinate
        const coreBase = drawCount * STRIDE
        gpuData[coreBase] = coreX
        gpuData[coreBase + 1] = coreY
        gpuData[coreBase + 2] = (12.0 + hoverMix * 1.5 - pressMix * 2.0) * visMix
        gpuData[coreBase + 3] = visMix
        gpuData[coreBase + 4] = hoverMix * 0.25
        drawCount++
      }

      gl.uniform2f(locRes, vw, vh)
      gl.uniform1f(locDpr, dpr)
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, gpuData.subarray(0, drawCount * STRIDE))
      gl.drawArrays(gl.POINTS, 0, drawCount)
    }

    rafId = window.requestAnimationFrame(render)

    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerover', onPointerOver, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    window.addEventListener('mouseout', onMouseOutWindow, { passive: true })
    window.addEventListener('blur', onWindowBlur, { passive: true })

    return () => {
      window.cancelAnimationFrame(rafId)
      rootHtml.classList.remove('has-particle-cursor')
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerover', onPointerOver)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('mouseout', onMouseOutWindow)
      window.removeEventListener('blur', onWindowBlur)
      gl.deleteBuffer(vbo)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [])

  return <canvas ref={canvasRef} className="particle-cursor-canvas" aria-hidden="true" />
}
