import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../hooks.js'

/*
 * Energy bands of an n-type tunnel transistor. x runs from source to drain and
 * y is energy, both as fractions of the canvas (a larger y is a lower energy).
 * Electrons fill the source valence band. They can only cross the gap where the
 * channel conduction band has been pulled below the source valence band edge.
 */
const JUNCTION = 0.36
const DRAIN_EDGE = 0.7
const SOURCE = { c: 0.1, v: 0.27 }
const DRAIN = { c: 0.6, v: 0.8 }
const CHANNEL_GAP = 0.2
const channelEdge = (gate) => 0.17 + 0.31 * gate

export function stateOf(gate) {
  const open = channelEdge(gate) - SOURCE.v
  if (open <= 0) return 'off'
  return open < 0.11 ? 'between' : 'on'
}

const step = (x, at, width) => 1 / (1 + Math.exp(-(x - at) / width))

function bandsAt(x, gate) {
  const c = channelEdge(gate)
  const a = step(x, JUNCTION, 0.02 - 0.009 * gate)
  const b = step(x, DRAIN_EDGE, 0.025)
  return {
    c: SOURCE.c + (c - SOURCE.c) * a + (DRAIN.c - c) * b,
    v: SOURCE.v + (c + CHANNEL_GAP - SOURCE.v) * a + (DRAIN.v - c - CHANNEL_GAP) * b,
  }
}

const random = (min, max) => min + Math.random() * (max - min)

function createSimulation() {
  const sea = Array.from({ length: 90 }, () => ({
    x: random(0, JUNCTION - 0.02),
    y: random(SOURCE.v + 0.03, 1),
    phase: random(0, 6.3),
  }))
  let movers = []
  let wait = 0

  function advance(dt, gate) {
    wait -= dt
    if (wait <= 0) {
      wait = 0.06
      movers.push({
        x: random(0.02, 0.2),
        y: SOURCE.v + random(0.015, 0.2),
        speed: random(0.13, 0.2),
        mode: 'source',
        age: 0,
      })
    }
    for (const m of movers) {
      m.age += dt
      const bands = bandsAt(m.x, gate)
      if (m.mode === 'source') {
        m.x += m.speed * dt
        if (bands.v > m.y) {
          m.from = m.x
          m.mode = m.y < channelEdge(gate) - 0.005 ? 'tunnel' : 'back'
        }
      } else if (m.mode === 'back') {
        m.x -= m.speed * dt
        m.fade = (m.fade ?? 1) - dt * 0.9
      } else if (m.mode === 'tunnel') {
        m.x += m.speed * 0.6 * dt
        if (bands.c > m.y) m.mode = 'band'
        else if (m.x > DRAIN_EDGE) m.fade = 0 // the gate closed while it was crossing
      } else {
        m.x += m.speed * 1.5 * dt
        m.trail = Math.max(0, (m.trail ?? 1) - dt * 1.4)
        // Lose energy until it settles just above the conduction band edge.
        m.y += (bandsAt(m.x, gate).c - 0.022 - m.y) * Math.min(1, dt * 7)
      }
    }
    movers = movers.filter((m) => m.x < 1.03 && (m.fade ?? 1) > 0)
  }

  return { sea, advance, movers: () => movers }
}

function draw(ctx, w, h, time, gate, sim, labels, colors) {
  ctx.clearRect(0, 0, w, h)
  const columns = Math.ceil(w / 4)
  const edge = (key) =>
    Array.from({ length: columns + 1 }, (_, i) => [
      (i / columns) * w,
      bandsAt(i / columns, gate)[key] * h,
    ])
  const conduction = edge('c')
  const valence = edge('v')
  const area = (points, color) => {
    ctx.beginPath()
    ctx.moveTo(0, h)
    for (const [x, y] of points) ctx.lineTo(x, y)
    ctx.lineTo(w, h)
    ctx.fillStyle = color
    ctx.fill()
  }
  const line = (points, color, width) => {
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(x, y)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  area(conduction, colors.gap)
  area(valence, colors.coral)
  line(conduction, colors.ice, 3)

  const size = Math.max(2.6, Math.min(4.5, w / 300))
  const dot = (x, y, r, alpha) => {
    ctx.globalAlpha = alpha
    ctx.beginPath()
    ctx.arc(x * w, y * h, r, 0, 6.3)
    ctx.fill()
  }
  ctx.fillStyle = colors.lemon
  for (const e of sim.sea) {
    dot(e.x + Math.sin(time * 0.7 + e.phase) * 0.006, e.y + Math.cos(time * 0.9 + e.phase) * 0.01, size * 0.8, 0.6)
  }
  for (const m of sim.movers()) {
    const alpha = Math.min(1, m.age * 2, m.fade ?? 1)
    if (m.from && m.mode !== 'back' && (m.trail ?? 1) > 0) {
      ctx.globalAlpha = (m.trail ?? 1) * 0.55
      ctx.strokeStyle = colors.lemon
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(m.from * w, m.y * h)
      ctx.lineTo(m.x * w, m.y * h)
      ctx.stroke()
    }
    dot(m.x, m.y, m.mode === 'tunnel' ? size * 0.8 : size * 1.25, alpha)
  }
  ctx.globalAlpha = 1

  ctx.fillStyle = '#fff'
  ctx.font = `600 ${w < 600 ? 14 : 17}px "Archivo Variable", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const [text, x] of [[labels.source, 0.16], [labels.channel, 0.54], [labels.drain, 0.87]]) {
    const { c, v } = bandsAt(x, gate)
    ctx.fillText(text, x * w, ((c + v) / 2) * h)
  }
}

export default function BandDiagram({ gate, labels }) {
  const canvasRef = useRef(null)
  const target = useRef(gate)
  const redraw = useRef(null)

  useEffect(() => {
    target.current = gate
    redraw.current?.()
  }, [gate])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const css = getComputedStyle(document.documentElement)
    const colors = Object.fromEntries(
      ['gap', 'coral', 'ice', 'lemon'].map((key) => [key, css.getPropertyValue(`--${key}`).trim()]),
    )
    const sim = createSimulation()
    const still = prefersReducedMotion()
    let current = target.current
    let time = 0
    let last = 0
    let frame = 0

    const paint = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      draw(ctx, canvas.clientWidth, canvas.clientHeight, time, current, sim, labels, colors)
    }
    const settle = () => {
      current = target.current
      for (let i = 0; i < 240; i++) sim.advance(1 / 30, current)
      paint()
    }
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      time += dt
      current += (target.current - current) * Math.min(1, dt * 4)
      sim.advance(dt, current)
      paint()
      frame = requestAnimationFrame(loop)
    }

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = canvas.clientWidth * ratio
      canvas.height = canvas.clientHeight * ratio
      paint()
    })
    resize.observe(canvas)

    // Only animate while the drawing is on screen.
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting && !still) {
        last = performance.now()
        frame = requestAnimationFrame(loop)
      }
    })
    visible.observe(canvas)

    if (still) {
      settle()
      redraw.current = settle
    }
    document.fonts?.ready.then(paint)

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      visible.disconnect()
      redraw.current = null
    }
  }, [labels])

  return <canvas ref={canvasRef} className="bands" role="img" aria-label={labels.description} />
}
