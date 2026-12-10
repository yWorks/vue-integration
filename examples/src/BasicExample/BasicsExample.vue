<script setup lang="ts">
import { ContextMenu, GraphOverview, GraphView, ToolTip } from '@yfiles/vue-integration'
import type { GraphComponent } from '@yfiles/yfiles'
import ToolTipContent from './ToolTipContent.vue'
import { configureGraph } from '../common.ts'
import ContextMenuContent from './ContextMenuContent.vue'

function initializeGraph(graphComponent: GraphComponent): void {
  configureGraph(graphComponent)
  const node1 = graphComponent.graph.createNode({ tag: 'Design', labels: ['Design'] })
  const node2 = graphComponent.graph.createNodeAt({
    location: [0, 100],
    tag: 'Vue',
    labels: ['Vue'],
  })
  graphComponent.graph.createEdge(node1, node2)
  graphComponent.fitGraphBounds()
}
</script>

<template>
  <GraphView class="graph-frame" @ready="initializeGraph">
    <ToolTip>
      <template #content="{ item }">
        <ToolTipContent :item="item" :accent="'#2878a8'" />
      </template>
    </ToolTip>
    <ContextMenu>
      <template #content="{ item, contextMenuInputMode }">
        <ContextMenuContent
          :item="item"
          :contextMenuInputMode="contextMenuInputMode"
          :accent="'#2878a8'"
        />
      </template>
    </ContextMenu>
    <GraphOverview class="overview" />
  </GraphView>
</template>
<style scoped>
.overview {
  position: absolute;
  left: auto;
  top: auto;
  right: 16px;
  bottom: 16px;
  width: 200px;
  height: 200px;
  border: 1px solid #b8cad4;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 5px 15px rgba(22, 50, 79, 0.12);
}
</style>
