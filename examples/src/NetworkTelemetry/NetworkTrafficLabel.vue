<script setup lang="ts">
import type { ILabel, IRenderContext } from '@yfiles/yfiles'
import { computed } from 'vue'
import type { TrafficLevel, TrafficState } from './traffic-state.ts'

type TrafficLabelTag = {
  edgeId: string
}

const props = defineProps<{
  label: ILabel
  context: IRenderContext
  tag: TrafficLabelTag
  state: TrafficState
}>()

const reading = computed(() => props.state[props.tag.edgeId])
const level = computed<TrafficLevel>(() => reading.value?.state ?? 'normal')
</script>

<template>
  <div class="network-traffic-label" :class="level">
    <span class="network-traffic-dot" />
    <strong>{{ reading?.rate ?? 0 }}</strong>
    <small>req/s</small>
  </div>
</template>

<style scoped>
.network-traffic-label {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: 100%;
  height: 100%;
  border: 1px solid #c8ddd6;
  border-radius: 13px;
  color: #23765f;
  background: #f5fbf8;
  box-shadow: 0 2px 6px rgb(22 50 79 / 12%);
  font-variant-numeric: tabular-nums;
}

.network-traffic-label.busy {
  border-color: #ecd7ad;
  color: #946515;
  background: #fffaf0;
}

.network-traffic-label.overloaded {
  border-color: #ecc4cb;
  color: #a53f52;
  background: #fff6f7;
}

.network-traffic-label strong {
  font-size: 10px;
}

.network-traffic-label small {
  font-size: 8px;
}

.network-traffic-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  flex: 0 0 7px;
  border-radius: 50%;
  background: #4d9b88;
}

.busy .network-traffic-dot {
  background: #e4a63d;
}

.overloaded .network-traffic-dot {
  background: #d65f73;
}
</style>
