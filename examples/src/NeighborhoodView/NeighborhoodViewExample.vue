<script setup lang="ts">
import {
  type GraphComponent,
  GraphViewerInputMode,
  HierarchicalLayout,
  type INode,
} from '@yfiles/yfiles'
import { GraphView } from '@yfiles/vue-integration'
import { ref } from 'vue'
import { buildGraph, buildNeighborhoodGraph, edges, type NeighborhoodNode, nodes } from './data'
import { configureGraph } from '../common.ts'

const selectedNode = ref<NeighborhoodNode | null>(null)

let fullGraph: GraphComponent | null = null
let neighborhoodGraph: GraphComponent | null = null
let fullGraphSignal: AbortSignal | undefined
let neighborhoodGraphSignal: AbortSignal | undefined
let initialized = false
let correspondingNodes = new Map<INode, INode>()
let synchronizingSelection = false

function handleSelectionChanged(graphComponent: GraphComponent | null): void {
  if (synchronizingSelection || !graphComponent || !fullGraph || !neighborhoodGraph) {
    return
  }
  const selectedGraphNode = graphComponent.selection.nodes.at(0) ?? null
  const fullGraphNode =
    graphComponent === fullGraph
      ? selectedGraphNode
      : selectedGraphNode
        ? correspondingNodes.get(selectedGraphNode)
        : null
  const sourceNode = fullGraphNode ?? null
  selectedNode.value = (sourceNode?.tag as NeighborhoodNode | undefined) ?? null

  synchronizingSelection = true
  try {
    fullGraph.selection.clear()
    if (sourceNode) {
      fullGraph.selection.add(sourceNode)
    }

    correspondingNodes = buildNeighborhoodGraph(
      fullGraph.graph,
      neighborhoodGraph.graph,
      sourceNode ? [sourceNode] : [],
    )
    neighborhoodGraph.selection.clear()
    const neighborhoodNode = sourceNode ? correspondingNodes.get(sourceNode) : null
    if (neighborhoodNode) {
      neighborhoodGraph.selection.add(neighborhoodNode)
      neighborhoodGraph.graph.applyLayout(
        new HierarchicalLayout({ layoutOrientation: 'left-to-right' }),
      )
      neighborhoodGraph.fitGraphBounds()
    }
  } finally {
    synchronizingSelection = false
  }
}
function initializeGraphs(): void {
  if (
    !fullGraph ||
    !neighborhoodGraph ||
    !fullGraphSignal ||
    !neighborhoodGraphSignal ||
    initialized
  ) {
    return
  }
  initialized = true
  const fullComponent = fullGraph
  const neighborhoodComponent = neighborhoodGraph
  const fullSignal = fullGraphSignal
  const neighborhoodSignal = neighborhoodGraphSignal

  configureGraph(fullComponent)
  configureGraph(neighborhoodComponent)
  const fullGraphNodes = buildGraph(fullComponent.graph, nodes, edges)
  const initialNode = fullGraphNodes.get('api')
  if (initialNode) {
    fullComponent.selection.add(initialNode)
  }
  handleSelectionChanged(fullComponent)
  ;(fullComponent.inputMode as GraphViewerInputMode).addEventListener(
    'multi-selection-finished',
    () => handleSelectionChanged(fullComponent),
    { signal: fullSignal },
  )
  ;(neighborhoodComponent.inputMode as GraphViewerInputMode).addEventListener(
    'multi-selection-finished',
    () => handleSelectionChanged(neighborhoodComponent),
    { signal: neighborhoodSignal },
  )

  fullComponent.graph.applyLayout(new HierarchicalLayout({ layoutOrientation: 'left-to-right' }))
  fullComponent.fitGraphBounds()
}

function handleFullGraphReady(graphComponent: GraphComponent, signal: AbortSignal): void {
  fullGraph = graphComponent
  fullGraphSignal = signal
  initializeGraphs()
}

function handleNeighborhoodGraphReady(graphComponent: GraphComponent, signal: AbortSignal): void {
  neighborhoodGraph = graphComponent
  neighborhoodGraphSignal = signal
  initializeGraphs()
}
</script>

<template>
  <div class="example-actions">
    <span class="selected-node">
      Shared selection: {{ selectedNode ? selectedNode.name : 'none' }}
    </span>
    <span class="hint">Select nodes in either graph to update both views.</span>
  </div>

  <div class="neighborhood-views">
    <section class="neighborhood-view">
      <h3><span class="eyebrow">Main graph</span> All services</h3>
      <GraphView class="graph-frame neighborhood-graph" @ready="handleFullGraphReady" />
    </section>
    <section class="neighborhood-view">
      <h3>
        <span class="eyebrow">Neighborhood graph</span>
        <span v-if="selectedNode">{{ selectedNode.name }}</span>
        <span v-else>No node selected</span>
      </h3>
      <GraphView class="graph-frame neighborhood-graph" @ready="handleNeighborhoodGraphReady" />
    </section>
  </div>
</template>

<style scoped>
.example-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 16px 25px;
  border-bottom: 1px solid #e2ebf0;
}
.neighborhood-views {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
}

.neighborhood-view {
  min-width: 0;
  overflow: hidden;
  border-left: 1px solid #d5e1e8;
}

.neighborhood-view h3 {
  margin: 0;
  padding: 13px 16px;
  border-bottom: 1px solid #e2ebf0;
  font-size: 14px;
}

.neighborhood-graph {
  height: 490px;
}

.selected-node {
  padding: 7px 10px;
  border-radius: 7px;
  background: #edf6fa;
  color: #2878a8;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}
.hint {
  flex: 1 1 220px;
  color: #557087;
  font-size: 12px;
  line-height: 1.4;
}
@media (max-width: 760px) {
  .neighborhood-views {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
