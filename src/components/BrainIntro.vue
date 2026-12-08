<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useEventListener, useMediaQuery, useResizeObserver } from '@vueuse/core'
import { ADJ, EDGES, NODES, nearestNode, nearestRegion, regionCenter, type RegionKey } from '../brain'
import { intro } from '../content'

const emit = defineEmits<{ enter: [] }>()

type Region = (typeof intro.regions)[number]
const key = (r: Region) => `${r.side}-${r.lobe}` as RegionKey
const byKey = Object.fromEntries(intro.regions.map((r) => [key(r), r])) as Record<RegionKey, Region>

const active = ref<Region | null>(null)
const wide = useMediaQuery('(min-width: 768px)')
// brain-space window; room for callout labels on both sides only when wide
const vb = computed(() => (wide.value ? [-260, -10, 920, 550] : [-60, -10, 520, 550]))
const viewBox = computed(() => vb.value.join(' '))
const center = computed(() => (active.value ? regionCenter(key(active.value)) : [0, 0]))

// --- neural impulse ---
// The node nearest the pointer fires; the signal then hops along the links to its neighbours (BFS),
// fading with depth. Nodes never move while idle.
const STEP = 70 // ms per hop
const MAX_DEPTH = 5
const FIRE_RADIUS = 40 // brain units: how close the pointer must be to a node to fire it
const REFIRE_MS = 300 // same node fires again only after this long
const MIN_GAP = 60 // ms between any two firings
const FADE = 2.2 // glow decay per second
const n = NODES.length
const px = Float32Array.from(NODES, (d) => d.x) // current position (moves only during loading / scatter)
const py = Float32Array.from(NODES, (d) => d.y)
const energy = new Float32Array(n) // 0..1 glow per node
const pending: { i: number; at: number; e: number }[] = [] // nodes waiting for the signal to arrive
const pulses: { a: number; b: number; t0: number }[] = [] // signal dots travelling along a link
let lastFired = -1
let lastFireAt = 0
let cursor: { x: number; y: number } | null = null

function fire(start: number) {
  const now = performance.now()
  lastFired = start
  lastFireAt = now
  const depth = new Map<number, number>([[start, 0]])
  const queue = [start]
  for (let q = 0; q < queue.length; q++) {
    const a = queue[q]
    const d = depth.get(a)!
    pending.push({ i: a, at: now + d * STEP, e: 1 - d / (MAX_DEPTH + 1) })
    if (d === MAX_DEPTH) continue
    for (const b of ADJ[a]) {
      if (depth.has(b)) continue
      depth.set(b, d + 1)
      queue.push(b)
      pulses.push({ a, b, t0: now + d * STEP })
    }
  }
}

// --- enter transition: the brain bursts, every dot flies off in its own direction, links snap ---
const SCATTER = 1.5 // seconds
const FOCUS = [200, 262] // brain-space centre the dots burst away from
const leaving = ref(false)
let mode: 'loading' | 'idle' | 'scatter' | 'done' = 'idle'
let modeT = 0

// --- boot loader: dots start scattered over the screen and fly in straight lines to form the brain ---
const LOAD = 3 // seconds, also the bar's duration
const loading = ref(!matchMedia('(prefers-reduced-motion: reduce)').matches) // true from the first paint, so the intro UI never flashes
const percent = ref(0)
const sx = new Float32Array(NODES.length)
const sy = new Float32Array(NODES.length)
const delay = Float32Array.from(NODES, (_, i) => (((i * 7919) % 1000) / 1000) * 0.4) // fraction of LOAD
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))

function startLoading() {
  if (reduced) return
  const left = -view.x / view.s
  const top = -view.y / view.s
  const w = innerWidth / view.s
  const h = innerHeight / view.s
  NODES.forEach((_, i) => {
    sx[i] = px[i] = left + Math.random() * w
    sy[i] = py[i] = top + Math.random() * h
  })
  mode = 'loading'
  loading.value = true
}

function stepLoading(dt: number) {
  modeT += dt
  const p = Math.min(modeT / LOAD, 1)
  percent.value = Math.round(p * 100)
  for (let i = 0; i < n; i++) {
    const t = 1 - (1 - Math.min(Math.max((p - delay[i]) / (1 - delay[i]), 0), 1)) ** 3 // ease-out, straight line
    px[i] = sx[i] + (NODES[i].x - sx[i]) * t
    py[i] = sy[i] + (NODES[i].y - sy[i]) * t
  }
  if (p >= 1) {
    mode = 'idle'
    loading.value = false
  }
}
const vx = new Float32Array(NODES.length)
const vy = new Float32Array(NODES.length)

function go() {
  if (mode !== 'idle') return
  if (reduced) return emit('enter')
  mode = 'scatter'
  modeT = 0
  leaving.value = true
  cursor = null
  active.value = null
  energy.fill(0)
  pending.length = 0
  pulses.length = 0
  NODES.forEach((_, i) => {
    // outward from the centre, with a random spread so it reads as a burst, not a ring
    const a = Math.atan2(py[i] - FOCUS[1], px[i] - FOCUS[0]) + (Math.random() - 0.5) * 1.2
    const v = 280 + Math.random() * 520 // brain units / s
    vx[i] = Math.cos(a) * v
    vy[i] = Math.sin(a) * v
  })
}

const signals = Array.from({ length: 18 }, (_, i) => ({ edge: EDGES[(i * 977) % EDGES.length], t: (i * 0.37) % 1, speed: 0.6 + (i % 5) * 0.2 }))

const wrap = useTemplateRef<HTMLDivElement>('wrap')
const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
let view = { s: 1, x: 0, y: 0 } // brain -> viewport px; brain fitted into `wrap` like xMidYMid meet
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

// canvas covers the whole viewport; the brain sits where `wrap` is
function layout() {
  const el = canvas.value
  if (!el) return
  const dpr = Math.min(devicePixelRatio, 2)
  el.width = innerWidth * dpr
  el.height = innerHeight * dpr
  place()
}

function place() {
  const el = canvas.value
  const box = wrap.value?.getBoundingClientRect()
  if (!el || !box) return
  const dpr = el.width / innerWidth
  const [bx, by, bw, bh] = vb.value
  const s = Math.min(box.width / bw, box.height / bh)
  view = { s, x: box.left + (box.width - bw * s) / 2 - bx * s, y: box.top + (box.height - bh * s) / 2 - by * s }
  el.getContext('2d')!.setTransform(dpr * s, 0, 0, dpr * s, dpr * view.x, dpr * view.y)
}

function toBrain(e: PointerEvent) {
  return { x: (e.clientX - view.x) / view.s, y: (e.clientY - view.y) / view.s }
}

function onPointer(e: PointerEvent) {
  if (mode !== 'idle') return
  cursor = toBrain(e)
  const k = nearestRegion(cursor.x, cursor.y)
  active.value = k ? byKey[k] : null
  if (reduced) return
  const i = nearestNode(cursor.x, cursor.y, FIRE_RADIUS)
  const now = performance.now()
  if (i >= 0 && now - lastFireAt > MIN_GAP && (i !== lastFired || now - lastFireAt > REFIRE_MS || e.type === 'pointerdown')) fire(i)
}
function onLeave() {
  cursor = null
  active.value = null
}

function stepTransition(dt: number) {
  modeT += dt
  const accel = 1 + modeT * 1.6 // dots speed up as they leave
  for (let i = 0; i < n; i++) {
    px[i] += vx[i] * accel * dt
    py[i] += vy[i] * accel * dt
  }
  if (modeT >= SCATTER) {
    mode = 'done'
    emit('enter')
  }
}

function step(dt: number) {
  if (mode === 'loading') return stepLoading(dt)
  if (mode !== 'idle') return stepTransition(dt)
  const now = performance.now()
  for (let k = pending.length - 1; k >= 0; k--) {
    if (pending[k].at > now) continue
    energy[pending[k].i] = Math.max(energy[pending[k].i], pending[k].e)
    pending.splice(k, 1)
  }
  for (let k = pulses.length - 1; k >= 0; k--) if (now - pulses[k].t0 > STEP) pulses.splice(k, 1)
  const decay = Math.exp(-FADE * dt)
  for (let i = 0; i < n; i++) energy[i] *= decay
  for (const sg of signals) {
    sg.t += dt * sg.speed
    if (sg.t > 1) sg.t -= 1
  }
}

function draw() {
  const el = canvas.value
  if (!el) return
  place()
  const ctx = el.getContext('2d')!
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, el.width, el.height)
  ctx.restore()

  const hot = active.value ? key(active.value) : null
  const X = (i: number) => px[i]
  const Y = (i: number) => py[i]

  const linkFade = mode === 'idle' ? 1 : mode === 'loading' ? smooth((modeT / LOAD - 0.4) / 0.6) : Math.max(0, 1 - modeT / 0.8)
  const dotFade = mode === 'idle' ? 1 : mode === 'loading' ? 0.35 + 0.65 * (modeT / LOAD) : Math.max(0, 1 - modeT / SCATTER)
  ctx.globalAlpha = linkFade
  // links: dim, then the active region on top
  ctx.lineWidth = 0.8
  for (const pass of [false, true]) {
    ctx.beginPath()
    for (const [a, b] of EDGES) {
      const isHot = hot !== null && NODES[a].region === hot && NODES[b].region === hot
      if (isHot !== pass) continue
      ctx.moveTo(X(a), Y(a))
      ctx.lineTo(X(b), Y(b))
    }
    ctx.strokeStyle = pass ? 'rgba(183,227,122,.85)' : 'rgba(246,246,246,.26)'
    ctx.stroke()
  }
  // links the impulse is travelling through
  ctx.lineWidth = 1.1
  for (const [a, b] of EDGES) {
    const e = Math.max(energy[a], energy[b])
    if (e < 0.05) continue
    ctx.beginPath()
    ctx.moveTo(X(a), Y(a))
    ctx.lineTo(X(b), Y(b))
    ctx.strokeStyle = `rgba(183,227,122,${0.25 + 0.7 * e})`
    ctx.stroke()
  }

  ctx.globalAlpha = dotFade
  // the pointer: a single dot
  if (cursor) {
    ctx.beginPath()
    ctx.arc(cursor.x, cursor.y, 2.6, 0, Math.PI * 2)
    ctx.fillStyle = '#B7E37A'
    ctx.fill()
  }

  // nodes
  for (const pass of [false, true]) {
    ctx.beginPath()
    for (let i = 0; i < n; i++) {
      if ((NODES[i].region === hot) !== pass) continue
      const r = NODES[i].r
      ctx.moveTo(X(i) + r, Y(i))
      ctx.arc(X(i), Y(i), r, 0, Math.PI * 2)
    }
    ctx.fillStyle = pass ? '#B7E37A' : hot ? 'rgba(246,246,246,.5)' : 'rgba(246,246,246,.9)'
    ctx.shadowColor = '#B7E37A'
    ctx.shadowBlur = pass ? 8 : 0
    ctx.fill()
  }
  // firing nodes: bigger, brighter, glowing
  ctx.shadowColor = '#B7E37A'
  for (let i = 0; i < n; i++) {
    if (energy[i] < 0.05) continue
    ctx.beginPath()
    ctx.arc(X(i), Y(i), NODES[i].r * (1 + energy[i] * 0.9), 0, Math.PI * 2)
    ctx.fillStyle = `rgba(183,227,122,${0.4 + 0.6 * energy[i]})`
    ctx.shadowBlur = 10 * energy[i]
    ctx.fill()
  }
  ctx.shadowBlur = 0

  // signal dots hopping along links
  const now = performance.now()
  ctx.beginPath()
  for (const { a, b, t0 } of pulses) {
    if (now < t0) continue
    const t = (now - t0) / STEP
    const x = X(a) + (X(b) - X(a)) * t
    const y = Y(a) + (Y(b) - Y(a)) * t
    ctx.moveTo(x + 1.6, y)
    ctx.arc(x, y, 1.6, 0, Math.PI * 2)
  }
  ctx.fillStyle = '#F6F6F6'
  ctx.fill()

  ctx.globalAlpha = 1

  // travelling signals
  if (mode === 'idle' && !reduced) {
    ctx.beginPath()
    for (const { edge: [a, b], t } of signals) {
      const x = X(a) + (X(b) - X(a)) * t
      const y = Y(a) + (Y(b) - Y(a)) * t
      ctx.moveTo(x + 1.8, y)
      ctx.arc(x, y, 1.8, 0, Math.PI * 2)
    }
    ctx.fillStyle = '#B7E37A'
    ctx.fill()
  }
}

let raf = 0
onMounted(() => {
  layout()
  startLoading()
  let last = performance.now()
  const loop = (t: number) => {
    step(Math.min((t - last) / 1000, 0.05))
    last = t
    draw()
    raf = requestAnimationFrame(loop)
  }
  raf = requestAnimationFrame(loop)
})
onBeforeUnmount(() => cancelAnimationFrame(raf))
useResizeObserver(wrap, layout)
useEventListener('resize', layout)
watch(vb, layout)
</script>

<template>
  <section
    class="relative flex min-h-screen cursor-none touch-pan-y flex-col items-center justify-center px-6 py-12 [&>*:not(canvas)]:transition-opacity [&>*:not(canvas)]:duration-500"
    :class="{ '[&>*:not(canvas)]:opacity-0': leaving || loading }"
    @pointermove="onPointer"
    @pointerdown="onPointer"
    @pointerleave="onLeave"
    @pointerup="(e) => e.pointerType !== 'mouse' && onLeave()"
  >
    <canvas ref="canvas" class="pointer-events-none fixed inset-0 h-screen w-screen" aria-hidden="true" />

    <!-- boot loader -->
    <div v-if="loading" class="pointer-events-none absolute inset-x-0 bottom-[9vh] z-10 mx-auto w-80 !opacity-100 font-mono text-xs uppercase tracking-[0.2em] text-lime" role="status">
      <div class="blink mb-3 flex justify-between"><span>{{ intro.loading }}</span><span>{{ percent }}%</span></div>
      <div class="h-1.5 w-full border border-lime/60 p-px"><div class="blink-soft h-full bg-lime" :style="{ width: `${percent}%` }" /></div>
    </div>
    <div class="text-center">
      <div class="font-mono text-xs uppercase tracking-[0.3em] text-lime">{{ intro.eyebrow }}</div>
      <h1 class="glitch-text mt-4 text-3xl font-extrabold tracking-tight md:text-5xl">{{ intro.title }}</h1>
    </div>

    <div
      ref="wrap"
      class="pointer-events-none relative mt-6 h-[54vh] w-full max-w-5xl select-none"
      aria-hidden="true"
    >
      <!-- callout overlay in the same brain coordinates -->
      <svg :viewBox="viewBox" class="pointer-events-none absolute inset-0 h-full w-full">
        <g v-if="active && wide" :key="key(active)" class="brain-glitch font-mono">
          <rect :x="center[0] - 3" :y="center[1] - 3" width="6" height="6" fill="#B7E37A" />
          <polyline
            :points="`${center[0]},${center[1]} ${active.side === 'L' ? -40 : 440},${center[1]} ${active.side === 'L' ? -70 : 470},${center[1]}`"
            fill="none" stroke="#B7E37A" stroke-width="1.2"
          />
          <text :x="active.side === 'L' ? -80 : 480" :y="center[1] - 8" :text-anchor="active.side === 'L' ? 'end' : 'start'" fill="#F6F6F6" font-size="18" font-weight="700">{{ active.skill }}</text>
          <text :x="active.side === 'L' ? -80 : 480" :y="center[1] + 14" :text-anchor="active.side === 'L' ? 'end' : 'start'" fill="#B7E37A" font-size="11" letter-spacing="2">{{ active.name.toUpperCase() }}</text>
        </g>
      </svg>
    </div>

    <!-- keyboard / screen reader access to the same regions -->
    <div class="sr-only">
      <button v-for="r in intro.regions" :key="key(r)" type="button" @focus="active = r" @blur="active = null">{{ r.name }}: {{ r.skill }}</button>
    </div>

    <!-- detail readout -->
    <div class="mt-4 h-28 w-full max-w-md text-center" aria-live="polite">
      <template v-if="active">
        <div class="font-mono text-xs uppercase tracking-widest text-lime">{{ active.name }} — {{ active.fn }}</div>
        <div class="mt-2 text-2xl font-bold">{{ active.skill }}</div>
        <div class="mt-2 font-mono text-xs text-paper/60">{{ active.items.join(' · ') }}</div>
      </template>
      <div v-else class="font-mono text-xs uppercase tracking-widest text-paper/50">{{ intro.hint }}</div>
    </div>

    <button
      type="button"
      class="group mt-2 inline-flex items-center gap-3 bg-lime px-8 py-3 font-mono text-sm font-bold uppercase tracking-wider text-ink transition clip-panel hover:bg-paper"
      :disabled="leaving || loading"
      @click="go"
    >
      {{ intro.enter }} <span aria-hidden="true" class="transition group-hover:translate-x-1">→</span>
    </button>
  </section>
</template>
