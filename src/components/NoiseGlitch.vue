<script setup lang="ts">
import { onMounted, onBeforeUnmount, useTemplateRef } from 'vue'

// Animated film grain + occasional digital glitch bursts (horizontal slices, scanlines).
const GRAIN_FPS = 12
const GRAIN_ALPHA = 28 // 0–255 per pixel, keep subtle
const TILE = 160 // px, grain tile repeated over the screen
const FRAMES = 6 // pre-rendered grain tiles to cycle through

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
let raf = 0
let w = 0
let h = 0
let onResize = () => {}

const rand = (a: number, b: number) => a + Math.random() * (b - a)

function grainTiles(ctx: CanvasRenderingContext2D): CanvasPattern[] {
  return Array.from({ length: FRAMES }, () => {
    const tile = document.createElement('canvas')
    tile.width = tile.height = TILE
    const tctx = tile.getContext('2d')!
    const img = tctx.createImageData(TILE, TILE)
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v
      img.data[i + 3] = Math.random() * GRAIN_ALPHA
    }
    tctx.putImageData(img, 0, 0)
    return ctx.createPattern(tile, 'repeat')!
  })
}

function glitch(ctx: CanvasRenderingContext2D) {
  // a few displaced slices in lime / white / magenta-ish RGB split
  const n = Math.floor(rand(3, 9))
  for (let i = 0; i < n; i++) {
    const y = rand(0, h)
    const sh = rand(1, 14)
    const x = rand(-w * 0.2, w * 0.6)
    const sw = rand(w * 0.15, w * 0.7)
    ctx.fillStyle = ['rgba(183,227,122,.18)', 'rgba(246,246,246,.10)', 'rgba(255,0,90,.08)', 'rgba(0,220,255,.08)'][i % 4]
    ctx.fillRect(x, y, sw, sh)
  }
  // thin bright scanline
  ctx.fillStyle = 'rgba(183,227,122,.35)'
  ctx.fillRect(0, rand(0, h), w, 1)
}

onMounted(() => {
  const ctx = canvas.value!.getContext('2d')!
  onResize = () => {
    w = canvas.value!.width = innerWidth
    h = canvas.value!.height = innerHeight
  }
  onResize()
  addEventListener('resize', onResize)

  const tiles = grainTiles(ctx)
  const drawGrain = (frame: number) => {
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = tiles[frame % FRAMES]
    ctx.fillRect(0, 0, w, h)
  }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    drawGrain(0) // static grain, no glitch
    return
  }

  let frame = 0
  let lastGrain = 0
  let glitchUntil = 0
  let nextGlitch = performance.now() + rand(1500, 4000)
  const loop = (t: number) => {
    if (t >= nextGlitch) {
      glitchUntil = t + rand(80, 260)
      nextGlitch = t + rand(2500, 6000)
    }
    const glitching = t < glitchUntil
    if (glitching || t - lastGrain > 1000 / GRAIN_FPS) {
      drawGrain(frame++)
      lastGrain = t
      if (glitching) glitch(ctx)
    }
    raf = requestAnimationFrame(loop)
  }
  raf = requestAnimationFrame(loop)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  removeEventListener('resize', onResize)
})
</script>

<template>
  <canvas ref="canvas" class="h-full w-full" />
</template>
