<script setup lang="ts">
import { ref } from 'vue'
import { SvgText } from '../../index.ts'

const clip = ref(true)
const visible = ref(true)
const content = ref<string | number | boolean>('First label')

window.__vueTestBridge.svgText = {
  setClip(value: boolean): void {
    clip.value = value
  },
  setContent(value: string): void {
    content.value = value
  },
  setVisible(value: boolean): void {
    visible.value = value
  },
}
</script>

<template>
  <svg>
    <g data-testid="svg-text-primary">
      <SvgText
        :x="4"
        :y="8"
        :width="120"
        :height="36"
        :clip="clip"
        horizontal-alignment="center"
        vertical-alignment="center"
        fill="#123456"
        :content="content"
        :opacity="0.75"
        :visible="visible"
        wrapping="wrap-word-ellipsis"
        transform="rotate(2)"
        font-family="Arial"
        font-size="14"
        font-weight="bold"
        font-style="italic"
        text-decoration="underline"
        :line-spacing="1.2"
      />
    </g>
    <g data-testid="svg-text-default-visible">
      <SvgText content="Default visible label" />
    </g>
    <g data-testid="svg-text-boolean-visible">
      <SvgText content="Boolean visible label" visible />
    </g>
    <g data-testid="svg-text-hidden">
      <SvgText content="Hidden label" :visible="false" />
    </g>
  </svg>
</template>
