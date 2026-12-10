<script setup lang="ts">
import { GraphEditorInputMode, type GraphComponent } from '@yfiles/yfiles'
import { defineComponent, h, ref, shallowRef } from 'vue'
import { GraphComponentProvider, GraphView, useGraphComponent } from '../../index.ts'

const visible = ref(true)
const ownerVisible = ref(true)
const readyCount = ref(0)
const cleanupCount = ref(0)
const attachmentSignals: AbortSignal[] = []
const attachedGraphComponents: GraphComponent[] = []
const graphComponent = shallowRef<GraphComponent | null>(null)

const consumer = defineComponent({
  setup() {
    const { graphComponent, onGraphComponentAttached } = useGraphComponent()
    onGraphComponentAttached((signal) => {
      attachmentSignals.push(signal)
      attachedGraphComponents.push(graphComponent)
      return () => {
        cleanupCount.value++
      }
    })
    return () => h('span', { 'data-testid': 'provider-consumer' }, 'provider consumer')
  },
})

const onReady = (graph: GraphComponent): void => {
  readyCount.value++
  graphComponent.value = graph
  graph.inputMode = new GraphEditorInputMode()
}

window.__vueTestBridge.providerRemount = {
  get readyCount(): number {
    return readyCount.value
  },
  get cleanupCount(): number {
    return cleanupCount.value
  },
  get attachmentSignals(): AbortSignal[] {
    return attachmentSignals
  },
  get attachedGraphComponents(): GraphComponent[] {
    return attachedGraphComponents
  },
  get graphComponent(): GraphComponent | null {
    return graphComponent.value
  },
}
</script>

<template>
  <main>
    <button type="button" @click="ownerVisible = false">Unmount graph owner</button>
    <GraphComponentProvider v-if="ownerVisible">
      <button type="button" @click="visible = !visible">Toggle graph view</button>
      <div style="width: 640px; height: 480px">
        <GraphView v-if="visible" @ready="onReady" />
      </div>
      <component :is="consumer" />
    </GraphComponentProvider>
  </main>
</template>
