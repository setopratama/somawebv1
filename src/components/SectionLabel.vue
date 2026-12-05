<script setup lang="ts">
defineProps<{ index: string; text: string }>()
</script>

<template>
  <div class="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-lime">
    <span class="text-paper/40">[{{ index }}]</span>
    <span class="h-px w-10 bg-lime/60" />
    {{ text }}
  </div>
</template>
