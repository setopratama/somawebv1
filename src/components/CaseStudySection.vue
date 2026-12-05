<script setup lang="ts">
import { caseStudy } from '../content'
import SectionLabel from './SectionLabel.vue'
</script>

<template>
  <section id="case-study" class="mx-auto max-w-6xl scroll-mt-24 px-6 py-20">
    <SectionLabel index="03" :text="caseStudy.eyebrow" />
    <div class="mt-8 grid gap-6 md:grid-cols-2 md:items-end">
      <h2 class="text-3xl font-extrabold tracking-tight md:text-5xl">{{ caseStudy.title }}</h2>
      <p class="text-lg text-paper/70">{{ caseStudy.body }}</p>
    </div>

    <div class="mt-12 grid gap-8 md:grid-cols-2">
      <article v-for="(c, i) in caseStudy.items" :key="c.title" class="group">
        <div class="relative overflow-hidden border border-paper/10 clip-panel">
          <img :src="c.img" :alt="c.alt" loading="lazy" class="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
          <span class="absolute left-4 top-4 bg-ink/80 px-2 py-1 font-mono text-xs text-lime">CASE_0{{ i + 1 }}</span>
        </div>
        <h3 class="mt-6 text-2xl font-bold">{{ c.title }}</h3>
        <p class="mt-3 leading-relaxed text-paper/65">{{ c.body }}</p>
        <a v-if="c.href !== '#'" :href="c.href" class="mt-4 inline-block font-mono text-sm uppercase tracking-wider text-lime hover:underline">View more →</a>
      </article>
    </div>
  </section>
</template>
