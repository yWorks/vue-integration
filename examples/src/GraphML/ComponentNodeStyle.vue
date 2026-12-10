<script setup lang="ts">
import { SvgText } from '@yfiles/vue-integration'
import { type INode, type IRenderContext } from '@yfiles/yfiles'
import { computed } from 'vue'
import type { NodeTag } from './NodeTag.ts'

const props = defineProps<{
  node: INode
  context: IRenderContext
  tag: unknown
  state?: unknown
}>()

const tag = computed(() => props.tag as NodeTag | undefined)
const title = computed(() => tag.value?.name ?? 'Node')
const description = computed(() => tag.value?.description ?? 'Graph node')
const width = computed(() => props.node.layout.width)
const height = computed(() => props.node.layout.height)
</script>

<template>
  <g style="user-select: none; cursor: pointer">
    <rect :width="width" :height="height" rx="8" fill="#ffffff" stroke="#d5e1e8" stroke-width="1" />
    <circle :cx="24" :cy="height / 2" r="15" fill="#b9def0" />
    <text
      :x="24"
      :y="height / 2"
      text-anchor="middle"
      dominant-baseline="middle"
      fill="#16324f"
      font-weight="700"
      font-size="13"
      font-family="sans-serif"
    >
      {{ title.charAt(0).toUpperCase() }}
    </text>
    <text x="48" y="20" fill="#16324f" font-weight="700" font-size="12" font-family="sans-serif">
      {{ title }}
    </text>
    <SvgText
      :x="48"
      :y="25"
      :width="width - 54"
      :height="height - 27"
      :clip="true"
      fill="#557087"
      :content="description"
      wrapping="wrap-word"
      font-size="10"
      font-family="sans-serif"
    />
  </g>
</template>
