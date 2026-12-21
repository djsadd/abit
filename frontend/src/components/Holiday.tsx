import { useEffect, useRef, useState } from 'react'
import { api } from '../api'
import '../holiday.css'

/*
 * A living winter scene drawn on one canvas:
 *  - garland wires are Verlet ropes: they drop in, swing, react to the pointer and to scrolling;
 *  - bulbs hang like pendulums and run through controller modes (chase, twinkle, breathe, alternate, rainbow);
 *  - procedurally generated crystals tumble in 3D, glint, follow pointer gusts
 *    and settle on the wires; shaking a wire knocks the snow off.
 */

const COLORS = ['#ff2d4b', '#ffc53a', '#2fd8ff', '#b8ff2e', '#ff4fb4', '#ff8a1f', '#2fffb0', '#8f7dff']
const TAU = Math.PI * 2

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16)
  const ch = (v: number) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`
}

function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = Math.ceil(w); c.height = Math.ceil(h)
  return [c, c.getContext('2d')!] as const
}

/* ---------- sprites ---------- */

// Globe bulb: attachment point at (12, 3) in sprite units, globe centre at (12, 16).
function globeSprite(color: string, lit: boolean, px: number) {
  const [c, g] = makeCanvas(24 * px, 28 * px)
  g.scale(px, px)
  const grad = g.createRadialGradient(9.5, 13.5, 0.5, 12, 16, 8)
  if (lit) {
    grad.addColorStop(0, '#fff')
    grad.addColorStop(0.28, shade(color, 0.45))
    grad.addColorStop(0.75, color)
    grad.addColorStop(1, shade(color, -0.3))
  } else {
    grad.addColorStop(0, shade(color, -0.25))
    grad.addColorStop(1, shade(color, -0.65))
  }
  g.fillStyle = grad
  g.beginPath(); g.arc(12, 16.5, 7.5, 0, TAU); g.fill()
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2; g.lineCap = 'round'
  g.beginPath(); g.arc(12, 16.5, 5.4, Math.PI * 1.05, Math.PI * 1.45); g.stroke()
  const metal = g.createLinearGradient(8.5, 0, 15.5, 0)
  metal.addColorStop(0, '#5b4a1c'); metal.addColorStop(0.45, '#e7c66a'); metal.addColorStop(1, '#4a3a12')
  g.fillStyle = metal
  g.beginPath(); g.roundRect(8.6, 3, 6.8, 6.6, 1.3); g.fill()
  g.fillStyle = 'rgba(40,28,6,.45)'
  g.fillRect(8.6, 5.2, 6.8, 0.7); g.fillRect(8.6, 7.3, 6.8, 0.7)
  return c
}

function glowSprite(color: string, px: number) {
  const [c, g] = makeCanvas(64 * px, 64 * px)
  const r = 32 * px
  const grad = g.createRadialGradient(r, r, 0, r, r, r)
  grad.addColorStop(0, shade(color, 0.2).replace('rgb', 'rgba').replace(')', ',.6)'))
  grad.addColorStop(0.3, shade(color, 0).replace('rgb', 'rgba').replace(')', ',.22)'))
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad; g.fillRect(0, 0, c.width, c.height)
  return c
}

function starSprite(px: number) {
  const [c, g] = makeCanvas(26 * px, 26 * px)
  g.scale(px, px); g.translate(13, 13)
  g.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.2 : 10
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  g.closePath()
  const grad = g.createLinearGradient(-8, -10, 8, 10)
  grad.addColorStop(0, '#fff3b0'); grad.addColorStop(0.45, '#f2b824'); grad.addColorStop(1, '#a8670a')
  g.fillStyle = grad; g.fill()
  g.strokeStyle = '#7a4a05'; g.lineWidth = 0.8; g.stroke()
  g.fillStyle = 'rgba(255,255,255,.7)'
  g.beginPath(); g.ellipse(-2.5, -3.5, 1.4, 2.4, -0.6, 0, TAU); g.fill()
  return c
}

function crystalSprite(radius: number, rng: () => number) {
  const pad = 6
  const size = radius * 2 + pad * 2
  const [c, g] = makeCanvas(size, size)
  const r = radius
  const kind = rng() // < .2 plate, < .55 dendrite, else fern
  const branches = Array.from({ length: kind < 0.55 ? 2 + Math.floor(rng() * 2) : 4 + Math.floor(rng() * 3) }, () => ({
    t: 0.2 + rng() * 0.68, len: kind < 0.55 ? 0.16 + rng() * 0.3 : 0.1 + rng() * 0.16, ang: 0.55 + rng() * 0.5, twig: rng() < 0.4,
  })).sort((a, b) => a.t - b.t)
  const tip = rng()
  const hubR = r * (0.16 + rng() * 0.16)
  const lw = Math.max(1, r * (kind < 0.55 ? 0.07 : 0.05))

  const hex = (rad: number) => {
    g.beginPath()
    for (let k = 0; k <= 6; k++) {
      const a = k * Math.PI / 3 + Math.PI / 6
      g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad)
    }
  }
  const arm = () => {
    g.beginPath()
    g.moveTo(0, 0); g.lineTo(0, -r)
    for (const b of branches) {
      const y = -r * b.t, l = r * b.len * (1.2 - b.t * 0.6)
      const dx = Math.sin(b.ang) * l, dy = Math.cos(b.ang) * l
      for (const s of [-1, 1]) {
        g.moveTo(0, y); g.lineTo(s * dx, y - dy)
        if (b.twig) {
          const mx = s * dx * 0.55, my = y - dy * 0.55
          g.moveTo(mx, my); g.lineTo(mx + s * l * 0.25, my - l * 0.04)
        }
      }
    }
    if (tip < 0.35) {
      const h = r * 0.13
      g.moveTo(0, -r - h); g.lineTo(h * 0.8, -r); g.lineTo(0, -r + h); g.lineTo(-h * 0.8, -r); g.closePath()
    } else if (tip < 0.65) {
      const h = r * 0.17
      g.moveTo(0, -r * 0.85); g.lineTo(-h, -r - h * 0.4)
      g.moveTo(0, -r * 0.85); g.lineTo(h, -r - h * 0.4)
    }
    g.stroke()
  }
  const draw = (fillAlpha: number) => {
    g.save(); g.translate(size / 2, size / 2)
    if (kind < 0.2) {
      hex(r * 0.62)
      g.save(); g.globalAlpha *= fillAlpha; g.fill(); g.restore()
      g.stroke()
      hex(r * 0.32); g.stroke()
    }
    for (let k = 0; k < 6; k++) { arm(); g.rotate(Math.PI / 3) }
    hex(hubR); g.stroke()
    if (rng() < 0.5) { g.save(); g.globalAlpha *= 0.6; g.fill(); g.restore() }
    g.restore()
  }
  g.lineCap = g.lineJoin = 'round'
  g.lineWidth = lw + 1.6
  g.strokeStyle = g.fillStyle = 'rgba(96, 140, 205, .5)'
  draw(0.35)
  g.lineWidth = lw
  g.strokeStyle = '#fff'; g.fillStyle = 'rgba(235, 245, 255, .9)'
  draw(0.5)
  return c
}

function dotSprite(radius: number) {
  const size = radius * 2 + 6
  const [c, g] = makeCanvas(size, size)
  g.shadowColor = 'rgba(80, 125, 190, .65)'; g.shadowBlur = 3
  g.fillStyle = '#fff'
  g.beginPath(); g.arc(size / 2, size / 2, radius, 0, TAU); g.fill()
  return c
}

function glintSprite(px: number) {
  const [c, g] = makeCanvas(40 * px, 40 * px)
  g.translate(20 * px, 20 * px)
  const halo = g.createRadialGradient(0, 0, 0, 0, 0, 10 * px)
  halo.addColorStop(0, 'rgba(255,255,255,1)'); halo.addColorStop(0.4, 'rgba(190,225,255,.6)'); halo.addColorStop(1, 'rgba(190,225,255,0)')
  g.fillStyle = halo; g.beginPath(); g.arc(0, 0, 10 * px, 0, TAU); g.fill()
  g.fillStyle = 'rgba(150, 205, 255, .95)'
  for (let k = 0; k < 4; k++) {
    g.beginPath(); g.moveTo(0, -19 * px); g.lineTo(1.4 * px, 0); g.lineTo(0, 19 * px); g.lineTo(-1.4 * px, 0); g.closePath(); g.fill()
    g.rotate(Math.PI / (k % 2 ? 4 : 2))
  }
  return c
}

/* ---------- scene model ---------- */

type Node = { x: number; y: number; px: number; py: number; snow: number }
type Bulb = { node: number; color: number; a: number; va: number; lastVx: number; seed: number; index: number }
type Rope = { nodes: Node[]; seg: number; bulbs: Bulb[]; x0: number; x1: number }
type Flake = {
  x: number; y: number; z: number; size: number; sprite: HTMLCanvasElement; crystal: boolean
  vy: number; vx: number; amp: number; freq: number; phase: number
  rot: number; vr: number; flip: number; vflip: number; alpha: number; loose?: boolean
}

const NODES = 17
const GRAVITY = 1100

function buildRopes(width: number, compact: boolean) {
  const count = Math.max(2, Math.round(width / (compact ? 200 : 300)))
  const span = width / count
  const ropes: Rope[] = []
  let index = 0
  for (let i = 0; i < count; i++) {
    const x0 = i * span, x1 = x0 + span
    const length = span * ((compact ? 1.05 : 1.035) + ((i * 37) % 5) / 400)
    const nodes: Node[] = []
    for (let j = 0; j < NODES; j++) {
      const x = x0 + (span * j) / (NODES - 1)
      const y = 4 + Math.sin((j / (NODES - 1)) * Math.PI) * span * 0.12
      nodes.push({ x, y, px: x, py: y, snow: 0 })
    }
    const bulbs: Bulb[] = []
    for (let j = 2; j < NODES - 1; j += 2) {
      bulbs.push({ node: j, color: index % COLORS.length, a: 0, va: 0, lastVx: 0, seed: Math.random(), index })
      index++
    }
    const rope = { nodes, seg: length / (NODES - 1), bulbs, x0, x1 }
    for (let k = 0; k < 500; k++) stepRope(rope, 1 / 120, null, 0)
    // A gentle push so every wire greets the visitor with a sway.
    for (let j = 1; j < NODES - 1; j++) nodes[j].px -= Math.sin((j / (NODES - 1)) * Math.PI) * (i % 2 ? 1.6 : -1.6)
    ropes.push(rope)
  }
  return { ropes, span }
}

function stepRope(rope: Rope, dt: number, ptr: { x: number; y: number; r: number } | null, jolt: number) {
  const n = rope.nodes
  const damp = 0.992
  for (let i = 1; i < n.length - 1; i++) {
    const p = n[i]
    const vx = (p.x - p.px) * damp, vy = (p.y - p.py) * damp
    p.px = p.x; p.py = p.y
    p.x += vx; p.y += vy + GRAVITY * dt * dt + jolt * (Math.sin((i / (n.length - 1)) * Math.PI))
  }
  for (let it = 0; it < 14; it++) {
    for (let i = 0; i < n.length - 1; i++) {
      const a = n[i], b = n[i + 1]
      const dx = b.x - a.x, dy = b.y - a.y
      const d = Math.hypot(dx, dy) || 0.0001
      const diff = (d - rope.seg) / d
      if (i === 0) { b.x -= dx * diff; b.y -= dy * diff }
      else if (i === n.length - 2) { a.x += dx * diff; a.y += dy * diff }
      else { a.x += dx * diff * 0.5; a.y += dy * diff * 0.5; b.x -= dx * diff * 0.5; b.y -= dy * diff * 0.5 }
    }
    if (ptr) {
      for (let i = 1; i < n.length - 1; i++) {
        const p = n[i], dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy
        if (d2 < ptr.r * ptr.r) {
          const d = Math.sqrt(d2) || 0.001
          p.x = ptr.x + (dx / d) * ptr.r; p.y = ptr.y + (dy / d) * ptr.r
        }
      }
    }
  }
}

const MODE_TIME = 8
function modeLevel(mode: number, b: Bulb, t: number) {
  const i = b.index
  switch (mode) {
    case 0: return 0.15 + 0.85 * Math.pow(0.5 + 0.5 * Math.cos(t * 5 - i * 0.75), 5)
    case 1: return 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t * (1.6 + b.seed * 3.4) + b.seed * 40), 2)
    case 2: return 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.1))
    case 3: return (i + Math.floor(t * 1.8)) % 2 ? 1 : 0.18
    default: return 1 - 0.75 * Math.pow(Math.max(0, Math.sin(t * 6 + b.seed * 90)), 40)
  }
}

/* ---------- component ---------- */

function Scene({ reduced }: { reduced: boolean }) {
  const anchorRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!, anchor = anchorRef.current!
    const ctx = canvas.getContext('2d')!
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const rng = Math.random

    const lit = COLORS.map(c => globeSprite(c, true, dpr * 2))
    const dim = COLORS.map(c => globeSprite(c, false, dpr * 2))
    const glow = COLORS.map(c => glowSprite(c, dpr))
    const star = starSprite(dpr * 2)
    const crystals = Array.from({ length: 22 }, () => crystalSprite(Math.round(22 * dpr), rng))
    const dot = dotSprite(Math.round(5 * dpr))
    const glint = glintSprite(dpr)

    let w = 0, h = 0, compact = false, scale = 1
    let ropes: Rope[] = [], span = 1
    let flakes: Flake[] = []

    const spawn = (y?: number, depth?: number): Flake => {
      const z = depth ?? 0.2 + rng() ** 1.5 * 0.8
      const crystal = z > 0.48 || rng() < 0.12
      const size = crystal ? 4.5 + z * z * 13 : 1 + z * 2.4
      return {
        x: rng() * w, y: y ?? -size * 2 - rng() * 60, z, size, crystal,
        sprite: crystal ? crystals[Math.floor(rng() * crystals.length)] : dot,
        vy: 16 + z * 48 + rng() * 10, vx: 0, amp: 6 + rng() * 22, freq: 0.35 + rng() * 0.9, phase: rng() * 7,
        rot: rng() * TAU, vr: (rng() - 0.5) * 1.6, flip: rng() * TAU, vflip: (0.6 + rng() * 1.8) * (rng() < 0.5 ? -1 : 1),
        alpha: 0.55 + z * 0.45,
      }
    }

    const resize = () => {
      w = document.documentElement.clientWidth || window.innerWidth
      h = window.innerHeight
      compact = w < 760
      scale = compact ? 0.82 : 1
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px'
      ;({ ropes, span } = buildRopes(w, compact))
      if (reduced) {
        flakes = []
        return
      }
      const target = Math.round(Math.min(140, Math.max(40, (w * h) / 10000)))
      flakes = flakes.filter(f => !f.loose)
      while (flakes.length < target) flakes.push(spawn(rng() * h))
      flakes.length = target
      flakes.sort((a, b) => a.z - b.z)
    }
    resize()

    // Pointer: position and a smoothed velocity used as a local gust.
    const ptr = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0, active: false }
    const onMove = (e: PointerEvent) => {
      const now = performance.now()
      const dt = Math.max(8, now - ptr.t) / 1000
      if (ptr.active) {
        ptr.vx = ptr.vx * 0.6 + ((e.clientX - ptr.x) / dt) * 0.4
        ptr.vy = ptr.vy * 0.6 + ((e.clientY - ptr.y) / dt) * 0.4
      }
      ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = now; ptr.active = true
    }
    const onLeave = () => { ptr.active = false; ptr.x = ptr.y = -1e4 }

    let lastScroll = window.scrollY, jolt = 0
    const onScroll = () => {
      const d = window.scrollY - lastScroll
      lastScroll = window.scrollY
      jolt += Math.max(-40, Math.min(40, d)) * 0.08
    }

    const ropeYAt = (x: number) => {
      const r = ropes[Math.min(ropes.length - 1, Math.max(0, Math.floor(x / span)))]
      if (!r) return null
      const n = r.nodes
      for (let i = 0; i < n.length - 1; i++) {
        const a = n[i], b = n[i + 1]
        if (x >= Math.min(a.x, b.x) && x <= Math.max(a.x, b.x)) {
          const t = (x - a.x) / (b.x - a.x || 1)
          return { y: a.y + (b.y - a.y) * t, a, b, t }
        }
      }
      return null
    }

    const drawWire = (n: Node[], originY: number) => {
      ctx.beginPath()
      ctx.moveTo(n[0].x, n[0].y + originY)
      for (let i = 1; i < n.length - 1; i++) {
        const mx = (n[i].x + n[i + 1].x) / 2, my = (n[i].y + n[i + 1].y) / 2
        ctx.quadraticCurveTo(n[i].x, n[i].y + originY, mx, my + originY)
      }
      ctx.lineTo(n[n.length - 1].x, n[n.length - 1].y + originY)
    }

    let raf = 0, last = performance.now(), acc = 0
    const tick = (now: number) => {
      const frame = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = now / 1000
      const originY = anchor.getBoundingClientRect().top
      const garlandVisible = originY > -90 && originY < h

      // --- physics ---
      if (!reduced) {
        acc += frame
        const sub = 1 / 120
        const local = ptr.active && garlandVisible ? { x: ptr.x, y: ptr.y - originY, r: 18 } : null
        while (acc >= sub) {
          for (const r of ropes) stepRope(r, sub, local, jolt)
          jolt *= 0.5
          acc -= sub
        }
        jolt = 0
        for (const r of ropes) {
          for (const b of r.bulbs) {
            const p = r.nodes[b.node]
            const vx = (p.x - p.px) / sub
            const ax = (vx - b.lastVx) / frame
            b.lastVx = vx
            const q = r.nodes[b.node + 1], o = r.nodes[b.node - 1]
            const target = Math.atan2(q.y - o.y, q.x - o.x) * 0.55
            b.va += (-(b.a - target) * 70 + ax * 0.0009) * frame
            b.va *= Math.pow(0.3, frame)
            b.a += b.va * frame
            b.a = Math.max(-1.2, Math.min(1.2, b.a))
          }
          // Shaking a wire knocks the snow off.
          for (let i = 1; i < r.nodes.length - 1; i++) {
            const p = r.nodes[i]
            p.snow = Math.max(0, p.snow - frame * 0.004)
            const speed = Math.hypot(p.x - p.px, p.y - p.py) / sub
            if (speed > 160 && p.snow > 0.05) {
              const k = Math.ceil(p.snow * 7)
              for (let j = 0; j < k; j++) {
                const f = spawn(p.y + originY)
                f.x = p.x + (rng() - 0.5) * 8; f.vx = (p.x - p.px) / sub * 0.4 + (rng() - 0.5) * 40
                f.crystal = false; f.sprite = dot; f.size = 1.2 + rng() * 2; f.z = 0.8; f.loose = true; f.alpha = 1
                f.vy = 50 + rng() * 60
                flakes.push(f)
              }
              p.snow *= 0.2
            }
          }
        }
        ptr.vx *= Math.pow(0.02, frame); ptr.vy *= Math.pow(0.02, frame)
      }

      // --- draw ---
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const wind = 9 * Math.sin(t * 0.11) + 6 * Math.sin(t * 0.29 + 1.3)

      const drawFlake = (f: Flake) => {
        const s = f.size / ((f.sprite.width - (f.crystal ? 12 : 6)) / 2)
        const fx = f.crystal ? Math.cos(f.flip) : 1
        const c = Math.cos(f.rot), sn = Math.sin(f.rot)
        ctx.globalAlpha = f.alpha
        ctx.setTransform(c * s * fx * dpr, sn * s * fx * dpr, -sn * s * dpr, c * s * dpr, f.x * dpr, f.y * dpr)
        ctx.drawImage(f.sprite, -f.sprite.width / 2, -f.sprite.height / 2)
        if (f.crystal) {
          const face = Math.abs(fx)
          if (face > 0.988 && f.z > 0.6) {
            const glow = (face - 0.988) / 0.012
            const gs = glow * f.size / 30
            ctx.globalAlpha = glow
            ctx.setTransform(gs * dpr, 0, 0, gs * dpr, f.x * dpr, f.y * dpr)
            ctx.drawImage(glint, -glint.width / 2, -glint.height / 2)
          }
        }
      }

      const updateFlake = (f: Flake, i: number) => {
        const prevY = f.y
        f.y += f.vy * frame
        f.x += (wind * (0.4 + f.z) + f.vx + Math.cos(t * f.freq + f.phase) * f.amp * f.freq) * frame
        f.vx *= Math.pow(0.3, frame)
        f.rot += f.vr * frame
        f.flip += f.vflip * frame
        if (ptr.active) {
          const dx = f.x - ptr.x, dy = f.y - ptr.y, d2 = dx * dx + dy * dy
          if (d2 < 14400) {
            const k = (1 - Math.sqrt(d2) / 120) * f.z * frame * 3
            f.vx += ptr.vx * k; f.y += ptr.vy * k * 0.3
            f.vflip += (ptr.vx > 0 ? 1 : -1) * Math.min(Math.abs(ptr.vx), 2000) * k * 0.004
          }
        }
        f.vflip *= Math.pow(0.85, frame)
        if (Math.abs(f.vflip) < 0.5) f.vflip = f.vflip < 0 ? -0.5 : 0.5
        // Settle on a wire.
        if (!f.loose && f.z > 0.42 && garlandVisible && f.y > originY && f.y < originY + 90) {
          const hit = ropeYAt(f.x)
          if (hit) {
            const ry = hit.y + originY
            if (prevY <= ry && f.y > ry && rng() < 0.55) {
              const add = f.crystal ? 0.07 : 0.03
              hit.a.snow = Math.min(1, hit.a.snow + add * (1 - hit.t))
              hit.b.snow = Math.min(1, hit.b.snow + add * hit.t)
              flakes[i] = spawn(undefined, f.z)
              return false
            }
          }
        }
        if (f.y > h + f.size * 2) {
          if (f.loose) { flakes[i] = null as unknown as Flake; return false }
          flakes[i] = spawn(undefined, f.z); return false
        }
        if (f.x < -f.size * 2) f.x += w + f.size * 4
        else if (f.x > w + f.size * 2) f.x -= w + f.size * 4
        return true
      }

      // Far snow behind the garland.
      let i = 0
      for (; i < flakes.length && flakes[i] && flakes[i].z < 0.55; i++) {
        const f = flakes[i]
        if (f && updateFlake(f, i)) drawFlake(f)
      }
      ctx.globalAlpha = 1

      if (garlandVisible) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        for (const r of ropes) {
          const n = r.nodes
          drawWire(n, originY)
          ctx.lineCap = 'round'; ctx.lineJoin = 'round'
          ctx.strokeStyle = '#1c2b20'; ctx.lineWidth = 2.4 * scale; ctx.setLineDash([]); ctx.stroke()
          ctx.strokeStyle = '#557a5f'; ctx.lineWidth = 1.1 * scale; ctx.setLineDash([2.5, 3.5]); ctx.stroke()
          ctx.setLineDash([])
          // Snow caps.
          for (let k = 0; k < n.length - 1; k++) {
            const s = (n[k].snow + n[k + 1].snow) / 2
            if (s < 0.03) continue
            const lw = 1.6 + s * 5
            ctx.beginPath()
            ctx.moveTo(n[k].x, n[k].y + originY - lw * 0.35)
            ctx.lineTo(n[k + 1].x, n[k + 1].y + originY - lw * 0.35)
            ctx.strokeStyle = 'rgba(110, 150, 205, .55)'; ctx.lineWidth = lw + 1.4; ctx.stroke()
            ctx.strokeStyle = '#fff'; ctx.lineWidth = lw; ctx.stroke()
          }
        }
        const mode = Math.floor(t / MODE_TIME) % 5
        const prevMode = (mode + 4) % 5
        const fade = Math.min(1, (t % MODE_TIME) / 0.9)
        for (const r of ropes) {
          for (const b of r.bulbs) {
            const p = r.nodes[b.node]
            const level = reduced ? 1 : modeLevel(prevMode, b, t) * (1 - fade) + modeLevel(mode, b, t) * fade
            const color = mode === 4 && !reduced ? (b.index + Math.floor(t * 2.5)) % COLORS.length : b.color
            const c = Math.cos(b.a) * scale, sn = Math.sin(b.a) * scale
            const x = p.x, y = p.y + originY
            const cx = x - sn * 13.5, cy = y + c * 13.5
            ctx.globalAlpha = level
            const gs = 1.05 * scale
            ctx.setTransform(gs, 0, 0, gs, cx * dpr, cy * dpr)
            ctx.drawImage(glow[color], -glow[color].width / 2, -glow[color].height / 2)
            const k = 1 / (dpr * 2)
            ctx.setTransform(c * k * dpr, sn * k * dpr, -sn * k * dpr, c * k * dpr, x * dpr, y * dpr)
            ctx.globalAlpha = 1
            ctx.drawImage(dim[color], -12 * dpr * 2, -3 * dpr * 2)
            ctx.globalAlpha = level
            ctx.drawImage(lit[color], -12 * dpr * 2, -3 * dpr * 2)
          }
        }
        ctx.globalAlpha = 1
        for (let k = 0; k < ropes.length + 1; k++) {
          const x = k * span, y = originY + 4
          const a = reduced ? 0 : Math.sin(t * 1.3 + k) * 0.12
          const s = scale / (dpr * 2)
          ctx.setTransform(Math.cos(a) * s * dpr, Math.sin(a) * s * dpr, -Math.sin(a) * s * dpr, Math.cos(a) * s * dpr, x * dpr, y * dpr)
          ctx.drawImage(star, -star.width / 2, -star.height / 2)
        }
      }

      // Near snow in front of the garland.
      for (; i < flakes.length; i++) {
        const f = flakes[i]
        if (f && updateFlake(f, i)) drawFlake(f)
      }
      if (flakes.some(f => !f)) flakes = flakes.filter(Boolean)
      ctx.globalAlpha = 1

      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    window.addEventListener('resize', resize)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    window.addEventListener('blur', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
    }
  }, [reduced])

  return (
    <div className="holiday" aria-hidden="true" ref={anchorRef}>
      <canvas ref={canvasRef} className="holiday__scene" />
    </div>
  )
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

export default function Holiday({ initial }: { initial: boolean }) {
  const [enabled, setEnabled] = useState(initial)
  const reduced = useReducedMotion()

  useEffect(() => {
    let pending = false
    const refresh = async () => {
      if (document.hidden || pending) return
      pending = true
      try {
        setEnabled((await api.holiday()).new_year)
      } catch { /* Keep the last known setting when offline. */ }
      finally { pending = false }
    }
    const timer = window.setInterval(refresh, 30000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  if (!enabled) return null
  return <Scene reduced={reduced} />
}
