<script setup lang="ts">
import { GraphView, type GraphViewInstance } from '@yfiles/vue-integration'
import { ref } from 'vue'
import { createGraphMLIOHandler } from './createGraphMLIOHandler.ts'
import { GraphEditorInputMode, Point, Size, type GraphComponent } from '@yfiles/yfiles'
import { componentLabelStyle, componentNodeStyle } from './ComponentStyles.ts'

const graphViewRef = ref<GraphViewInstance | null>(null)
const fileInputRef = ref<HTMLInputElement | null>()

function initializeGraph(graphComponent: GraphComponent): void {
  graphComponent.inputMode = new GraphEditorInputMode()

  const graph = graphComponent.graph
  graph.nodeDefaults.style = componentNodeStyle
  graph.nodeDefaults.size = new Size(120, 50)
  graph.nodeDefaults.labels.style = componentLabelStyle
  graph.edgeDefaults.labels.style = componentLabelStyle

  const node1 = graph.createNodeAt(new Point(0, 0), undefined, {
    name: 'Design',
    description: 'A styled SVG node',
  })
  const node2 = graph.createNodeAt(new Point(200, 120), undefined, {
    name: 'Vue',
    description: 'Connected to Design',
  })
  const edge = graph.createEdge(node1, node2)
  graph.addLabel({
    owner: edge,
    text: 'Design to Vue',
    tag: {
      name: 'Design to Vue',
      progress: 80,
    },
  })

  void graphComponent.fitGraphBounds()
}

async function exportGraphML(): Promise<void> {
  const graphComponent = graphViewRef.value?.graphComponent
  if (!graphComponent) {
    return
  }
  const graphml = await createGraphMLIOHandler().write(graphComponent.graph)
  const url = URL.createObjectURL(new Blob([graphml], { type: 'application/xml' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'yfiles-vue-example.graphml'
  link.click()
  URL.revokeObjectURL(url)
}

async function importGraphML(file: File): Promise<void> {
  const graphml = await file.text()
  const graphComponent = graphViewRef.value?.graphComponent
  if (!graphComponent) {
    return
  }
  await createGraphMLIOHandler().readFromGraphMLText(graphComponent.graph, graphml)
  await graphComponent.fitGraphBounds()
}

function openFileInput(): void {
  fileInputRef.value?.click()
}

async function onImportFile(event: Event): Promise<void> {
  const file = (event.currentTarget as HTMLInputElement).files?.[0]
  if (file) {
    await importGraphML(file)
  }
}
</script>

<template>
  <div class="example-actions">
    <button @click="openFileInput">Import GraphML</button>
    <button @click="exportGraphML">Download GraphML</button>
    <input
      ref="fileInputRef"
      type="file"
      accept=".graphml,application/xml,text/xml"
      @change="onImportFile"
      hidden
    />
    <span class="hint">Import a GraphML file or download the live yFiles model.</span>
  </div>
  <GraphView ref="graphViewRef" class="graph-frame" @ready="initializeGraph" />
</template>

<style scoped></style>
