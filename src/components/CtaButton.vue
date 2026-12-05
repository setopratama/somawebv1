<script setup lang="ts">
withDefaults(defineProps<{ href: string; variant?: 'solid' | 'ghost' }>(), { variant: 'solid' })
</script>

<template>
  <a
    :href="href"
    :target="href.startsWith('http') ? '_blank' : undefined"
    :rel="href.startsWith('http') ? 'noopener' : undefined"
    class="group inline-flex items-center gap-3 px-6 py-3 font-mono text-sm font-bold uppercase tracking-wider transition clip-panel"
    :class="variant === 'solid' ? 'bg-lime text-ink hover:bg-paper' : 'border border-lime/40 text-lime hover:bg-lime/10'"
  >
    <slot />
    <span aria-hidden="true" class="transition group-hover:translate-x-1">→</span>
  </a>
</template>
