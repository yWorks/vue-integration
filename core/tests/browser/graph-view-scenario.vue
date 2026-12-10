<script setup lang="ts">
import { GraphEditorInputMode, Rect, type GraphComponent } from '@yfiles/yfiles'
import { defineComponent, h, ref } from 'vue'
import { GraphView } from '../../index.ts'
import type { MountContent } from '../../index.ts'

const visible = ref(true)
const status = ref('Initializing graph')
const graphViewRef = ref<{ graphComponent: GraphComponent } | null>(null)
const contentComponent = defineComponent({
  props: { message: { type: String, required: true } },
  setup(props) {
    return () => h('span', { 'data-testid': 'mounted-content' }, props.message)
  },
})

const onReady = (
  graphComponent: GraphComponent,
  ownerSignal: AbortSignal,
  mountContent: MountContent,
): void => {
  graphComponent.inputMode = new GraphEditorInputMode()
  graphComponent.graph.createNode(new Rect(30, 40, 100, 50))
  const mounted = mountContent(contentComponent, { message: 'mounted by GraphView' })
  document.body.append(mounted.element)
  window.__vueTestBridge.graphView = {
    graphComponent,
    ownerSignal,
    mounted,
    exposedGraphComponent: graphViewRef.value?.graphComponent,
  }
  status.value = 'Graph ready'
}
</script>

<template>
  <main>
    <p data-testid="graph-status" role="status">{{ status }}</p>
    <button type="button" @click="visible = !visible">
      {{ visible ? 'Unmount graph' : 'Mount graph' }}
    </button>
    <div data-testid="graph-host" style="width: 640px; height: 480px">
      <GraphView v-if="visible" ref="graphViewRef" @ready="onReady" />
    </div>
  </main>
</template>
