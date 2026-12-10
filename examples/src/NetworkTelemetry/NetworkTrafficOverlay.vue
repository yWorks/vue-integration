<script setup lang="ts">
import { computed, type Reactive } from 'vue'
import type { TrafficLevel, TrafficReading } from './traffic-state.ts'

const props = defineProps<{
  state: Reactive<{ reading: TrafficReading }>
}>()

const level = computed<TrafficLevel>(() => props.state.reading.state)
</script>

<template>
  <div class="network-traffic-overlay-card">
    <span class="network-traffic-overlay-caption">LATEST EDGE RATE · OVERLAY</span>
    <div class="network-traffic-overlay-content" :class="level">
      <span class="network-traffic-dot" />
      <strong>{{ state.reading.rate }}</strong>
      <small>req/s</small>
    </div>
  </div>
</template>

<style scoped>
:global(.network-telemetry-overlay) {
  position: absolute;
  z-index: 1;
  top: 14px;
  left: 14px;
  width: 160px;
  pointer-events: none;
}

.network-traffic-overlay-card {
  display: grid;
  gap: 4px;
  padding: 7px;
  border: 1px solid #a9bfcc;
  border-radius: 8px;
  background: rgb(255 255 255 / 94%);
  box-shadow: 0 4px 12px rgb(22 50 79 / 18%);
}

.network-traffic-overlay-caption {
  justify-self: start;
  color: #557087;
  font-size: 8px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.network-traffic-overlay-content {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 7px;
  min-height: 36px;
  padding: 5px 9px;
  border-radius: 5px;
  color: white;
  background: #16324f;
  font-variant-numeric: tabular-nums;
}

.network-traffic-overlay-content.busy {
  background: #886018;
}

.network-traffic-overlay-content.overloaded {
  background: #963e50;
}

.network-traffic-overlay-content strong {
  font-size: 16px;
}

.network-traffic-overlay-content small {
  margin-left: auto;
  color: rgb(255 255 255 / 78%);
  font-size: 9px;
}

.network-traffic-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  flex: 0 0 7px;
  border-radius: 50%;
  background: #55c99b;
}

.busy .network-traffic-dot {
  background: #ffd17b;
}

.overloaded .network-traffic-dot {
  background: #ffb2bd;
}
</style>
