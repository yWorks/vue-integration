<script setup lang="ts">
import type { ILabel, IRenderContext } from '@yfiles/yfiles'
import { computed, type PropType } from 'vue'
import { StyleState } from './StyleStateExample.vue'

export type MetricCardTag = {
  title?: string
  subtitle?: string
  icon?: string
  initialValue?: number
  sourceShare?: number
  targetShare?: number
}
const props = defineProps({
  label: { type: Object as PropType<ILabel>, required: true },
  context: { type: Object as PropType<IRenderContext>, required: true },
  tag: { type: Object as PropType<MetricCardTag>, required: true },
  state: { type: Object as PropType<StyleState>, required: true },
})
const color = computed(() => props.state?.color.value ?? '#2878a8')
const metric = computed(() => props.state?.metric.value ?? 0.65)
const primaryValue = computed(() => Math.min(Math.max(metric.value, 0), 1))
const primaryPercent = computed(() => Math.round(primaryValue.value * 100))
const inversePercent = computed(() => 100 - primaryPercent.value)

const radius = 13
const circumference = 2 * Math.PI * radius
const strokeOffset = computed(() => circumference * (1 - primaryValue.value))
</script>

<template>
  <div class="metric-card-label">
    <div class="metric-card-icon">{{ tag?.icon }}</div>
    <div class="metric-card-content">
      <div class="metric-card-title">{{ label.text }}</div>
      <div class="metric-card-stats">{{ primaryPercent }}% / {{ inversePercent }}%</div>
    </div>
    <div class="metric-card-chart">
      <svg
        viewBox="0 0 32 32"
        width="32"
        height="32"
        style="transform: rotate(-90deg); overflow: visible"
      >
        <circle cx="16" cy="16" :r="radius" fill="none" stroke="#f4c6d7" stroke-width="3.5" />
        <circle
          cx="16"
          cy="16"
          :r="radius"
          fill="none"
          :stroke="color"
          stroke-width="3.5"
          :stroke-dasharray="circumference"
          :stroke-dashoffset="strokeOffset"
          stroke-linecap="round"
          style="transition: stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1)"
        />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.metric-card-label {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 100%;
  padding: 6px 10px;
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #c6d5df;
  box-shadow: 0 4px 12px rgba(22, 50, 79, 0.1);
  user-select: none;
  box-sizing: border-box;
}
.metric-card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 6px;
  background-color: #edf6fa;
  font-size: 13px;
  flex-shrink: 0;
}
.metric-card-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  line-height: 1.2;
}
.metric-card-title {
  font-size: 11px;
  font-weight: 700;
  color: #16324f;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.metric-card-stats {
  font-size: 9.5px;
  color: #6d8393;
  font-weight: 600;
  margin-top: 1px;
}
.metric-card-chart {
  position: relative;
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
