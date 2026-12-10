<script setup lang="ts">
import { GraphView } from '@yfiles/vue-integration'
import DetailsPanel from './DetailsPanel.vue'
import type { GraphComponent, GraphViewerInputMode } from '@yfiles/yfiles'
import { ref, type Ref } from 'vue'
import { INode } from '@yfiles/yfiles'
import { populateDemoGraph } from '../common.ts'

const selectedNode: Ref<INode | null> = ref(null)
let attachedGraphComponent: GraphComponent | null = null
const updateSelection = (): void => {
  selectedNode.value = attachedGraphComponent?.selection.nodes.at(0) ?? null
}
function initializeGraph(graphComponent: GraphComponent, signal: AbortSignal): void {
  attachedGraphComponent = graphComponent
  populateDemoGraph(graphComponent)

  ;(graphComponent.inputMode as GraphViewerInputMode).addEventListener(
    'multi-selection-finished',
    updateSelection,
    { signal },
  )

  updateSelection()
}
</script>

<template>
  <div class="state-layout">
    <GraphView class="graph-frame" @ready="initializeGraph" />
    <DetailsPanel :node="selectedNode" />
  </div>
</template>

<style scoped>
.state-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
}
.state-layout .graph-frame {
  min-width: 0;
}
</style>
