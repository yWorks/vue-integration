<script setup lang="ts">
import { type INode, IRenderContext } from '@yfiles/yfiles'
import { computed, type PropType } from 'vue'
import type { ComponentNodeData } from './orgChartData.ts'
import type { ComponentNodeState } from './VuetifyOrgChartExample.vue'

const props = defineProps({
  node: { type: Object as PropType<INode>, required: true },
  context: { type: Object as PropType<IRenderContext>, required: true },
  tag: { type: null as unknown as PropType<unknown>, required: true },
  state: { type: Object as PropType<ComponentNodeState>, required: true },
})
const isDarkMode = computed(() => props.state?.isDarkMode.value)
const selected = computed(() => props.state?.selected.value.has(props.node!) ?? false)
const data = computed(() => props.tag as ComponentNodeData)
const foreground = computed(() => (isDarkMode.value ? '#f2f6fa' : '#16324f'))
const secondary = computed(() => (isDarkMode.value ? '#b8d6e5' : '#557087'))
</script>

<template>
  <svg
    class="vue-node-card-svg"
    :class="{ 'vue-node-card-svg-dark': isDarkMode }"
    width="220"
    height="108"
    viewBox="0 0 220 108"
    role="img"
    :aria-label="`${data.name}, ${data.role}, ${data.team}, ${data.location}`"
  >
    <rect
      x="1"
      y="1"
      width="218"
      height="106"
      rx="12"
      :fill="isDarkMode ? '#192836' : '#ffffff'"
      :stroke="selected ? (isDarkMode ? '#7dc5ed' : '#2878a8') : isDarkMode ? '#395367' : '#d5e1e8'"
      :stroke-width="selected ? 4 : 2"
    />
    <circle cx="34" cy="34" r="20" :fill="data.color" />
    <text
      x="34"
      y="38"
      text-anchor="middle"
      fill="#16324f"
      font-family="Inter, sans-serif"
      font-size="11"
      font-weight="800"
    >
      {{ data.initials }}
    </text>
    <text
      x="62"
      y="30"
      :fill="foreground"
      font-family="Inter, sans-serif"
      font-size="13"
      font-weight="700"
    >
      {{ data.name }}
    </text>
    <text x="62" y="49" :fill="secondary" font-family="Inter, sans-serif" font-size="10">
      {{ data.role }}
    </text>
    <rect x="14" y="70" width="92" height="24" rx="12" :fill="isDarkMode ? '#29465a' : '#edf3f7'" />
    <text
      x="60"
      y="86"
      text-anchor="middle"
      :fill="foreground"
      font-family="Inter, sans-serif"
      font-size="9"
      font-weight="700"
    >
      {{ data.team }}
    </text>
    <text x="118" y="86" :fill="secondary" font-family="Inter, sans-serif" font-size="10">
      {{ data.location }}
    </text>
    <circle
      class="vue-node-card-svg-status"
      :class="{ 'vue-node-card-svg-status-away': data.status === 'away' }"
      cx="207"
      cy="94"
      r="4"
    />
  </svg>
</template>

<style scoped>
.vue-node-card-svg {
  display: block;
  overflow: visible;
}

.vue-node-card-svg-status {
  fill: #36ad72;
  stroke: #fff;
  stroke-width: 2;
}

.vue-node-card-svg-dark .vue-node-card-svg-status {
  stroke: #192836;
}

.vue-node-card-svg-status-away {
  fill: #e3a33b;
}
</style>
