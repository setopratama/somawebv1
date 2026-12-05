<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useEventListener, useMediaQuery, useResizeObserver } from '@vueuse/core'
import { EDGES, NODES, nearestRegion, regionCenter, type RegionKey } from '../brain'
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

// --- magnet: one dot at a time ---
// One random node from the hemisphere on the pointer's side flies in a straight line to the pointer
// and sticks there, its links stretching after it. After HOLD s (or when the pointer changes side)
// it flies straight back home and another random node takes its place.
const HOLD = 30
const n = NODES.length
const px = Float32Array.from(NODES, (d) => d.x) // current position
const py = Float32Array.from(NODES, (d) => d.y)
const speed = Float32Array.from(NODES, (_, i) => 380 + ((i * 7919) % 400)) // brain units / s
let current = -1 // node attached to (or flying to) the pointer
let holdLeft = 0 // counts down once it has arrived
let arrived = false
let cursor: { x: number; y: number } | null = null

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
  cursor = toBrain(e)
  const k = nearestRegion(cursor.x, cursor.y)
  active.value = k ? byKey[k] : null
}
function onLeave() {
  cursor = null
  active.value = null
}

const isLeft = (i: number) => NODES[i].region[0] === 'L'

function attachNext() {
  const left = cursor!.x < 200
  const pool: number[] = []
  for (let i = 0; i < n; i++) if (isLeft(i) === left && i !== current) pool.push(i)
  current = pool[Math.floor(Math.random() * pool.length)]
  arrived = false
}

function step(dt: number) {
  if (!cursor || reduced) current = -1
  else if (current === -1 || isLeft(current) !== cursor.x < 200) attachNext()
  else if (arrived && (holdLeft -= dt) <= 0) attachNext()

  for (let i = 0; i < n; i++) {
    const going = i === current
    const tx = going ? cursor!.x : NODES[i].x
    const ty = going ? cursor!.y : NODES[i].y
    const dx = tx - px[i]
    const dy = ty - py[i]
    const d = Math.hypot(dx, dy)
    const move = speed[i] * dt
    if (d <= move) {
      px[i] = tx
      py[i] = ty
      if (going && !arrived) {
        arrived = true
        holdLeft = HOLD
      }
    } else {
      px[i] += (dx / d) * move
      py[i] += (dy / d) * move
    }
  }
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

  // links: dim, then the active region on top
  ctx.lineWidth = 0.8
  for (const pass of [false, true]) {
    ctx.beginPath()
    for (const [a, b] of EDGES) {
      const isHot = a === current || b === current || (hot !== null && NODES[a].region === hot && NODES[b].region === hot)
      if (isHot !== pass) continue
      ctx.moveTo(X(a), Y(a))
      ctx.lineTo(X(b), Y(b))
    }
    ctx.strokeStyle = pass ? 'rgba(183,227,122,.85)' : 'rgba(246,246,246,.26)'
    ctx.stroke()
  }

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
      if ((NODES[i].region === hot || i === current) !== pass) continue
      const r = NODES[i].r
      ctx.moveTo(X(i) + r, Y(i))
      ctx.arc(X(i), Y(i), r, 0, Math.PI * 2)
    }
    ctx.fillStyle = pass ? '#B7E37A' : hot ? 'rgba(246,246,246,.5)' : 'rgba(246,246,246,.9)'
    ctx.shadowColor = '#B7E37A'
    ctx.shadowBlur = pass ? 8 : 0
    ctx.fill()
  }
  ctx.shadowBlur = 0

  // travelling signals
  if (!reduced) {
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
    class="relative flex min-h-screen cursor-none touch-pan-y flex-col items-center justify-center px-6 py-12"
    @pointermove="onPointer"
    @pointerdown="onPointer"
    @pointerleave="onLeave"
    @pointerup="(e) => e.pointerType !== 'mouse' && onLeave()"
  >
    <canvas ref="canvas" class="pointer-events-none fixed inset-0 h-screen w-screen" aria-hidden="true" />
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
      @click="emit('enter')"
    >
      {{ intro.enter }} <span aria-hidden="true" class="transition group-hover:translate-x-1">→</span>
    </button>
  </section>
</template>
