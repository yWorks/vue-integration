<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import {
  ExteriorNodeLabelModel,
  type GraphComponent,
  GraphEditorInputMode,
  HierarchicalLayout,
  type INode,
} from '@yfiles/yfiles'
import { GraphView } from '@yfiles/vue-integration'
import { labelStyle, nodeStyle } from '../common.ts'

type GraphNodeData = {
  id: string
  name: string
}

type GraphEdgeData = {
  id: string
  source: string
  target: string
}

type GraphData = {
  nodes: GraphNodeData[]
  edges: GraphEdgeData[]
}

const initialData: GraphData = {
  nodes: [
    { id: 'start', name: 'Start' },
    { id: 'fetch', name: 'Fetch data' },
    { id: 'transform', name: 'Transform data' },
    { id: 'validate', name: 'Validate output' },
    { id: 'publish', name: 'Publish result' },
  ],
  edges: [
    { id: 'e1', source: 'start', target: 'fetch' },
    { id: 'e2', source: 'fetch', target: 'transform' },
    { id: 'e3', source: 'transform', target: 'validate' },
    { id: 'e4', source: 'validate', target: 'publish' },
  ],
}

const graphData = ref<GraphData>(initialData)
const json = computed(() => JSON.stringify(graphData.value, null, 2))
const layout = new HierarchicalLayout({
  layoutOrientation: 'top-to-bottom',
  minimumLayerDistance: 35,
})

let attachedGraphComponent: GraphComponent | null = null
let updateScheduled = false

function serializeGraph(component: GraphComponent): GraphData {
  const nodes: GraphNodeData[] = [...component.graph.nodes].map((node, index) => {
    const tag = (node.tag ?? {}) as Partial<GraphNodeData>
    const id = tag.id ?? `node-${index + 1}`
    const name = node.labels.at(0)?.text ?? tag.name ?? `Node ${index + 1}`
    node.tag = { ...tag, id, name }
    return { id, name }
  })

  const nodeIds = new Map<INode, string>()
  for (const node of component.graph.nodes) {
    nodeIds.set(node, String((node.tag as GraphNodeData).id))
  }

  const edges: GraphEdgeData[] = [...component.graph.edges].map((edge, index) => {
    const tag = (edge.tag ?? {}) as Partial<GraphEdgeData>
    const id = tag.id ?? `edge-${index + 1}`
    const source = nodeIds.get(edge.sourceNode) ?? ''
    const target = nodeIds.get(edge.targetNode) ?? ''
    edge.tag = { ...tag, id, source, target }
    return { id, source, target }
  })

  return { nodes, edges }
}

function scheduleDataUpdate(): void {
  if (updateScheduled) {
    return
  }
  updateScheduled = true
  queueMicrotask(() => {
    updateScheduled = false
    if (attachedGraphComponent) {
      graphData.value = serializeGraph(attachedGraphComponent)
    }
  })
}

function populateGraph(component: GraphComponent, data: GraphData): void {
  const nodes = new Map<string, INode>()
  for (const nodeData of data.nodes) {
    nodes.set(
      nodeData.id,
      component.graph.createNode({
        tag: { ...nodeData },
        labels: [nodeData.name],
      }),
    )
  }
  for (const edgeData of data.edges) {
    const source = nodes.get(edgeData.source)
    const target = nodes.get(edgeData.target)
    if (source && target) {
      const edge = component.graph.createEdge(source, target)
      edge.tag = { ...edgeData }
    }
  }
  component.applyLayoutAnimated(layout)
}

function initializeGraph(graphComponent: GraphComponent): void {
  attachedGraphComponent = graphComponent
  const graph = graphComponent.graph
  graph.nodeDefaults.style = nodeStyle
  graph.nodeDefaults.labels.style = labelStyle
  graph.nodeDefaults.labels.layoutParameter = ExteriorNodeLabelModel.BOTTOM

  graphComponent.inputMode = new GraphEditorInputMode({
    allowCreateNode: true,
    allowCreateEdge: true,
  })
  populateGraph(graphComponent, initialData)
  graphData.value = serializeGraph(graphComponent)

  graph.addEventListener('node-created', scheduleDataUpdate)
  graph.addEventListener('node-removed', scheduleDataUpdate)
  graph.addEventListener('edge-created', scheduleDataUpdate)
  graph.addEventListener('edge-removed', scheduleDataUpdate)
  graph.addEventListener('label-text-changed', scheduleDataUpdate)
}

function addNode(): void {
  const component = attachedGraphComponent
  if (!component) {
    return
  }

  const existingNodes = [...component.graph.nodes]
  const id = `node-${crypto.randomUUID().slice(0, 8)}`
  const name = `Node ${component.graph.nodes.size + 1}`
  const newNode = component.graph.createNode({ tag: { id, name }, labels: [name] })
  if (existingNodes.length > 0) {
    const source = existingNodes[Math.floor(Math.random() * existingNodes.length)]
    component.graph.createEdge(source, newNode)
  }
  void component.applyLayoutAnimated(layout)
  scheduleDataUpdate()
}

function addEdge(): void {
  const component = attachedGraphComponent
  const nodes = component ? [...component.graph.nodes] : []
  if (!component || nodes.length < 2) {
    return
  }

  const sourceIndex = Math.floor(Math.random() * nodes.length)
  const targetIndex = sourceIndex + 1 >= nodes.length ? sourceIndex - 1 : sourceIndex + 1
  component.graph.createEdge(nodes[sourceIndex], nodes[targetIndex], undefined, {
    id: `edge-${crypto.randomUUID().slice(0, 8)}`,
  })
  void component.applyLayoutAnimated(layout)
  scheduleDataUpdate()
}

function removeNode(): void {
  const component = attachedGraphComponent
  if (!component) {
    return
  }

  const selectedNodes = [...component.selection.nodes]
  const nodes = selectedNodes.length > 0 ? selectedNodes : [component.graph.nodes.at(-1)]
  for (const node of nodes) {
    if (node && component.graph.contains(node)) {
      component.graph.remove(node)
    }
  }
  void component.applyLayoutAnimated(layout)
  scheduleDataUpdate()
}

function removeEdge(): void {
  const component = attachedGraphComponent
  if (!component) {
    return
  }

  const selectedEdges = [...component.selection.edges]
  const edges = selectedEdges.length > 0 ? selectedEdges : [component.graph.edges.at(-1)]
  for (const edge of edges) {
    if (edge && component.graph.contains(edge)) {
      component.graph.remove(edge)
    }
  }
  void component.applyLayoutAnimated(layout)
  scheduleDataUpdate()
}

function resetGraph(): void {
  const component = attachedGraphComponent
  if (!component) {
    return
  }

  component.graph.clear()
  populateGraph(component, initialData)
  graphData.value = serializeGraph(component)
}

onUnmounted(() => {
  const graph = attachedGraphComponent?.graph
  if (graph) {
    graph.removeEventListener('node-created', scheduleDataUpdate)
    graph.removeEventListener('node-removed', scheduleDataUpdate)
    graph.removeEventListener('edge-created', scheduleDataUpdate)
    graph.removeEventListener('edge-removed', scheduleDataUpdate)
    graph.removeEventListener('label-text-changed', scheduleDataUpdate)
  }
  attachedGraphComponent = null
})
</script>

<template>
  <div class="example-actions">
    <button type="button" @click="addNode">Add node</button>
    <button type="button" :disabled="graphData.nodes.length < 2" @click="addEdge">Add edge</button>
    <button
      class="secondary"
      type="button"
      :disabled="graphData.nodes.length === 0"
      @click="removeNode"
    >
      Remove node
    </button>
    <button
      class="secondary"
      type="button"
      :disabled="graphData.edges.length === 0"
      @click="removeEdge"
    >
      Remove edge
    </button>
    <button class="secondary" type="button" @click="resetGraph">Reset</button>
    <span class="hint">
      Graph changes, both via the buttons and interactive, update the JSON data in real time.
    </span>
  </div>
  <div class="editor-layout">
    <GraphView class="graph-frame" @ready="initializeGraph"> </GraphView>
    <aside class="json-panel">
      <h3>JSON data</h3>
      <div class="json-stats">
        <span class="json-badge">{{ graphData.nodes.length }} nodes</span>
        <span class="json-badge">{{ graphData.edges.length }} edges</span>
      </div>
      <textarea readonly spellcheck="false" aria-label="JSON Data">{{ json }}</textarea>
    </aside>
  </div>
</template>

<style scoped>
.editor-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
}

.json-panel {
  display: flex;
  flex-direction: column;
  padding: 20px 18px;
  border-left: 1px solid #d5e1e8;
  background: #f8fbfc;
  min-width: 0;
}
.json-panel h3 {
  margin: 0 0 12px;
  font-size: 15px;
  font-weight: 700;
  color: #16324f;
}
.json-panel .json-stats {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.json-panel .json-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 6px;
  background: #edf3f7;
  color: #2878a8;
}
.json-panel textarea {
  width: 100%;
  flex: 1;
  min-height: 330px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11.5px;
  line-height: 1.45;
  padding: 10px;
  border: 1px solid #c6d5df;
  border-radius: 8px;
  background: white;
  color: #16324f;
  resize: none;
}

@media (max-width: 900px) {
  .editor-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .json-panel {
    border-top: 1px solid #d5e1e8;
    border-left: 0;
  }
}
</style>
