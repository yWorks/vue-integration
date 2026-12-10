<script setup lang="ts">
import { GraphComponentProvider } from '@yfiles/vue-integration'
import NetworkTelemetryContent from './NetworkTelemetryContent.vue'
</script>

<template>
  <GraphComponentProvider>
    <NetworkTelemetryContent />
  </GraphComponentProvider>
</template>
