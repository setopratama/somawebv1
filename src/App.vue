<script setup lang="ts">
import { ref } from 'vue'
import BrainIntro from './components/BrainIntro.vue'
import NoiseGlitch from './components/NoiseGlitch.vue'
import SiteHeader from './components/SiteHeader.vue'
import HeroSection from './components/HeroSection.vue'
import AboutSection from './components/AboutSection.vue'
import ServiceSection from './components/ServiceSection.vue'
import CaseStudySection from './components/CaseStudySection.vue'
import SiteFooter from './components/SiteFooter.vue'

// deep links (e.g. /#service) skip the intro
const entered = ref(location.hash.length > 1)
</script>

<template>
  <div class="relative min-h-screen bg-ink font-sans text-paper">
    <div class="pointer-events-none fixed inset-0 bg-blueprint" aria-hidden="true" />
    <div class="pointer-events-none fixed inset-0" aria-hidden="true">
      <NoiseGlitch />
    </div>

    <Transition name="glitch-out" mode="out-in">
      <BrainIntro v-if="!entered" class="relative" @enter="entered = true" />
      <div v-else class="relative">
        <SiteHeader />
        <main>
          <HeroSection />
          <AboutSection />
          <ServiceSection />
          <CaseStudySection />
        </main>
        <SiteFooter />
      </div>
    </Transition>
  </div>
</template>
