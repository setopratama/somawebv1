<script setup lang="ts">
import { TresCanvas } from '@tresjs/core'
import { hero, WHATSAPP } from '../content'
import CtaButton from './CtaButton.vue'
import RoboticCore from './RoboticCore.vue'
</script>

<template>
  <section id="home" class="relative mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-32">
    <div>
      <div class="mb-6 font-mono text-xs uppercase tracking-[0.25em] text-lime">// Software House — SYS.ONLINE</div>
      <h1 class="glitch-text text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
        {{ hero.title }}
      </h1>
      <p class="mt-6 max-w-md text-lg text-paper/70">{{ hero.subtitle }}</p>
      <CtaButton :href="WHATSAPP" class="mt-10">Contact Us</CtaButton>
    </div>

    <div class="relative">
      <div class="aspect-square w-full" aria-hidden="true">
        <TresCanvas :alpha="true" :clear-alpha="0">
          <TresPerspectiveCamera :position="[0, 0, 8]" />
          <RoboticCore />
        </TresCanvas>
      </div>
      <div class="absolute bottom-0 left-0 border border-lime/30 bg-ink/80 p-5 backdrop-blur clip-panel">
        <div class="font-mono text-4xl font-bold text-lime">{{ hero.stat.value }}</div>
        <p class="mt-1 max-w-[14rem] text-sm text-paper/70">{{ hero.stat.label }}</p>
      </div>
      <div class="absolute right-0 top-0 max-w-[12rem] border-l-2 border-lime pl-4 font-mono text-xs uppercase tracking-widest text-paper/70">
        {{ hero.tagline }}
      </div>
    </div>
  </section>
</template>
