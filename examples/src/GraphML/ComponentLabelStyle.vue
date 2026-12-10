<script setup lang="ts">
import { type ILabel, type IRenderContext } from '@yfiles/yfiles'
import { computed } from 'vue'

export type LabelTag = {
  progress?: number
}

const props = defineProps<{
  label: ILabel
  context: IRenderContext
  tag: LabelTag
  state?: unknown
}>()

const progress = computed(() => props.tag?.progress ?? 75)
const width = computed(() => props.label.layout.width)
const height = computed(() => props.label.layout.height)
const progressWidth = computed(() =>
  Math.max(0, Math.min(width.value - 16, (width.value - 16) * (progress.value / 100))),
)
</script>

<template>
  <g style="user-select: none">
    <rect :width="width" :height="height" rx="8" fill="#ffffff" stroke="#c6d5df" stroke-width="1" />
    <text
      x="8"
      y="15"
      fill="#16324f"
      font-weight="600"
      font-size="11"
      font-family="sans-serif"
      dominant-baseline="middle"
    >
      {{ label.text }}
    </text>
    <rect :x="width - 34" y="6" width="26" height="14" rx="4" fill="#eaf1f6" />
    <text
      :x="width - 21"
      y="14"
      fill="#43617b"
      font-weight="700"
      font-size="9"
      font-family="sans-serif"
      text-anchor="middle"
      dominant-baseline="middle"
    >
      {{ progress }}%
    </text>
    <rect x="8" :y="height - 8" :width="width - 16" height="4" rx="2" fill="#e6edf2" />
    <rect x="8" :y="height - 8" :width="progressWidth" height="4" rx="2" fill="#2878a8" />
  </g>
</template>
