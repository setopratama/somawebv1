<script setup lang="ts">
import { services, WHATSAPP } from '../content'
import SectionLabel from './SectionLabel.vue'
import CtaButton from './CtaButton.vue'
</script>

<template>
  <section id="service" class="mx-auto max-w-6xl scroll-mt-24 px-6 py-20">
    <SectionLabel index="02" :text="services.eyebrow" />
    <h2 class="mt-8 text-3xl font-extrabold tracking-tight md:text-5xl">{{ services.title }}</h2>
    <p class="mt-6 max-w-2xl text-lg text-paper/70">{{ services.body }}</p>

    <div class="mt-12 grid gap-6 md:grid-cols-2">
      <article
        v-for="(s, i) in services.items"
        :key="s.title"
        class="group flex flex-col border border-paper/10 bg-paper/[0.03] p-8 transition hover:border-lime/50 clip-panel"
      >
        <div class="font-mono text-xs tracking-widest text-lime/70">MODULE_0{{ i + 1 }}</div>
        <h3 class="mt-4 text-2xl font-bold">{{ s.title }}</h3>
        <p class="mt-4 flex-1 leading-relaxed text-paper/65">{{ s.body }}</p>
        <CtaButton :href="WHATSAPP" variant="ghost" class="mt-8 self-start">Book a Call</CtaButton>
      </article>
    </div>
  </section>
</template>
