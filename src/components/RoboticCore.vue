<script setup lang="ts">
import { shallowRef } from 'vue'
import { useLoop } from '@tresjs/core'
import type { Group } from 'three'

const core = shallowRef<Group>()
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

useLoop().onBeforeRender(({ delta, elapsed }) => {
  if (!core.value || reduced) return
  core.value.rotation.y += delta * 0.25
  core.value.rotation.x = Math.sin(elapsed * 0.4) * 0.2
})
</script>

<template>
  <TresGroup ref="core">
    <!-- inner core + wireframe shell + orbit rings: a mechanical "reactor" -->
    <TresMesh>
      <TresIcosahedronGeometry :args="[1, 0]" />
      <TresMeshBasicMaterial color="#B7E37A" :wireframe="true" />
    </TresMesh>
    <TresMesh>
      <TresIcosahedronGeometry :args="[1.8, 1]" />
      <TresMeshBasicMaterial color="#79B640" :wireframe="true" :transparent="true" :opacity="0.25" />
    </TresMesh>
    <TresMesh :rotation="[Math.PI / 2, 0, 0]">
      <TresTorusGeometry :args="[2.6, 0.015, 8, 96]" />
      <TresMeshBasicMaterial color="#B7E37A" />
    </TresMesh>
    <TresMesh :rotation="[Math.PI / 3, Math.PI / 4, 0]">
      <TresTorusGeometry :args="[3, 0.01, 8, 96]" />
      <TresMeshBasicMaterial color="#F6F6F6" :transparent="true" :opacity="0.4" />
    </TresMesh>
  </TresGroup>
</template>
