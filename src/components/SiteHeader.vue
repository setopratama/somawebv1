<script setup lang="ts">
import { ref } from 'vue'
import { onKeyStroke } from '@vueuse/core'
import { nav, WHATSAPP } from '../content'
import CtaButton from './CtaButton.vue'

const open = ref(false)
onKeyStroke('Escape', () => (open.value = false))
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-lime/10 bg-ink/70 backdrop-blur">
    <nav class="mx-auto flex max-w-6xl items-center gap-10 px-6 py-4">
      <a href="#" class="flex items-center gap-3 font-extrabold tracking-tight">
        <span class="grid h-9 w-9 place-items-center border border-lime/50 font-mono text-lime clip-panel">S</span>
        <span class="text-lg">Somatech</span>
      </a>
      <div class="hidden gap-8 font-mono text-xs uppercase tracking-widest text-paper/70 md:flex">
        <a v-for="l in nav" :key="l.href" :href="l.href" class="hover:text-lime">{{ l.label }}</a>
      </div>
      <CtaButton :href="WHATSAPP" class="ml-auto hidden md:inline-flex">Contact Us</CtaButton>
      <button
        type="button"
        class="ml-auto grid h-10 w-10 place-items-center border border-lime/40 text-lime md:hidden"
        :aria-expanded="open"
        aria-controls="mobile-menu"
        :aria-label="open ? 'Close menu' : 'Open menu'"
        @click="open = !open"
      >
        <span class="font-mono text-lg" aria-hidden="true">{{ open ? '×' : '≡' }}</span>
      </button>
    </nav>
    <div v-if="open" id="mobile-menu" class="border-t border-lime/10 px-6 pb-6 md:hidden">
      <a
        v-for="l in nav"
        :key="l.href"
        :href="l.href"
        class="block border-b border-paper/5 py-4 font-mono uppercase tracking-widest hover:text-lime"
        @click="open = false"
      >{{ l.label }}</a>
      <CtaButton :href="WHATSAPP" class="mt-6">Contact Us</CtaButton>
    </div>
  </header>
</template>
