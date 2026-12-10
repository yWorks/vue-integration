<script setup lang="ts">
import { GraphEditorInputMode, type GraphComponent } from '@yfiles/yfiles'
import { defineComponent, h } from 'vue'
import { GraphView, useGraphComponent } from '../../index.ts'

const consumer = defineComponent({
  setup() {
    const { graphComponent, onGraphComponentAttached } = useGraphComponent()
    onGraphComponentAttached(() => {
      window.__vueTestBridge.attachmentOrder = {
        graphComponent,
        inputModeAtAttachment: graphComponent.inputMode,
      }
    })
    return () => h('span', { 'data-testid': 'attachment-consumer' }, 'attached')
  },
})

const onReady = (graphComponent: GraphComponent): void => {
  graphComponent.inputMode = new GraphEditorInputMode()
  window.__vueTestBridge.attachmentOrderReadyMode = graphComponent.inputMode
}
</script>

<template>
  <div style="width: 640px; height: 480px">
    <GraphView @ready="onReady"><component :is="consumer" /></GraphView>
  </div>
</template>
