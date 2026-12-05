<script setup lang="ts">
import { footer, nav, WHATSAPP } from '../content'
import CtaButton from './CtaButton.vue'

const year = new Date().getFullYear()
const socials = footer.socials.filter((s) => s.href !== '#')
const legal = footer.legal.filter((l) => l.href !== '#')
</script>

<template>
  <footer class="mx-auto max-w-6xl px-6 pb-10 pt-20">
    <div class="relative overflow-hidden border border-lime/30 bg-lime/[0.04] p-10 text-center clip-panel md:p-16">
      <div class="hazard absolute inset-x-0 top-0 h-2 opacity-60" />
      <h2 class="text-3xl font-extrabold tracking-tight md:text-5xl">{{ footer.cta }}</h2>
      <CtaButton :href="WHATSAPP" class="mt-8">Contact Us</CtaButton>
    </div>

    <div class="mt-16 grid gap-10 border-t border-paper/10 pt-12 md:grid-cols-[1.5fr_1fr_1fr]">
      <div>
        <div class="text-lg font-extrabold">Somatech</div>
        <p class="mt-4 max-w-sm text-sm leading-relaxed text-paper/60">{{ footer.blurb }}</p>
        <div v-if="socials.length" class="mt-6 flex gap-4 font-mono text-xs uppercase">
          <a v-for="s in socials" :key="s.label" :href="s.href" class="text-paper/60 hover:text-lime">{{ s.label }}</a>
        </div>
      </div>
      <div>
        <div class="font-mono text-xs uppercase tracking-widest text-lime">Navigation</div>
        <ul class="mt-4 space-y-2 text-sm text-paper/70">
          <li v-for="l in nav" :key="l.href"><a :href="l.href" class="hover:text-lime">{{ l.label }}</a></li>
          <li><a :href="WHATSAPP" target="_blank" rel="noopener" class="hover:text-lime">Contact</a></li>
          <li v-for="l in legal" :key="l.label"><a :href="l.href" class="hover:text-lime">{{ l.label }}</a></li>
        </ul>
      </div>
      <div>
        <div class="font-mono text-xs uppercase tracking-widest text-lime">Contact</div>
        <ul class="mt-4 space-y-3 text-sm text-paper/70">
          <li><a :href="`tel:${footer.contact.phone.replace(/\s/g, '')}`" class="hover:text-lime">{{ footer.contact.phone }}</a></li>
          <li><a :href="`mailto:${footer.contact.email}`" class="hover:text-lime">{{ footer.contact.email }}</a></li>
          <li>{{ footer.contact.address }}</li>
        </ul>
      </div>
    </div>
    <div class="mt-12 font-mono text-xs text-paper/40">© {{ year }} Somatech. All rights reserved.</div>
  </footer>
</template>
