<script setup lang="ts">
import { about } from '../content'
import SectionLabel from './SectionLabel.vue'
import CtaButton from './CtaButton.vue'
</script>

<template>
  <section id="about" class="mx-auto max-w-6xl scroll-mt-24 px-6 py-20">
    <SectionLabel index="01" :text="about.eyebrow" />
    <div class="mt-8 grid gap-12 md:grid-cols-[1.4fr_1fr]">
      <div>
        <h2 class="text-3xl font-extrabold tracking-tight md:text-5xl">{{ about.title }}</h2>
        <p class="mt-6 text-lg leading-relaxed text-paper/70">{{ about.body }}</p>
      </div>
      <div class="relative self-start border border-lime/30 bg-paper/[0.03] p-8 clip-panel">
        <div class="hazard absolute inset-x-0 top-0 h-2 opacity-60" />
        <div class="font-mono text-6xl font-bold text-lime">{{ about.stat.value }}</div>
        <div class="mt-2 font-mono text-xs uppercase tracking-widest text-paper/60">{{ about.stat.label }}</div>
        <CtaButton href="#case-study" variant="ghost" class="mt-8">View Study Case</CtaButton>
      </div>
    </div>
  </section>
</template>
