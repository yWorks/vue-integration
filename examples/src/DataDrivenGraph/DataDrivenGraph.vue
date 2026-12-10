<script setup lang="ts">
import {
  type EdgesSource,
  GraphBuilder,
  type GraphComponent,
  HierarchicalLayout,
  type NodesSource,
} from '@yfiles/yfiles'
import { GraphView } from '@yfiles/vue-integration'
import { watch } from 'vue'
import { configureGraph } from '../common.ts'

export type Node = {
  id: string
  name: string
}
export type Edge = {
  source: string
  target: string
}

const props = defineProps<{ nodes: Node[]; edges: Edge[] }>()

let attachedGraphComponent: GraphComponent | null = null
let graphBuilder: GraphBuilder | null = null
let nodesSource: NodesSource<Node> | null = null
let edgesSource: EdgesSource<Edge> | null = null

function updateGraph(): void {
  if (!attachedGraphComponent || !graphBuilder || !nodesSource || !edgesSource) {
    return
  }
  graphBuilder.setData(nodesSource, props.nodes)
  graphBuilder.setData(edgesSource, props.edges)
  graphBuilder.updateGraph()
  void attachedGraphComponent.applyLayoutAnimated(
    new HierarchicalLayout({
      minimumLayerDistance: 50,
      nodeDistance: 28,
    }),
  )
}

function initializeGraph(graphComponent: GraphComponent): void {
  attachedGraphComponent = graphComponent
  configureGraph(graphComponent)

  graphBuilder = new GraphBuilder(graphComponent.graph)
  nodesSource = graphBuilder.createNodesSource<Node>([], 'id')
  nodesSource.nodeCreator.createLabelBinding((node) => node.name)
  edgesSource = graphBuilder.createEdgesSource<Edge>([], 'source', 'target')
  graphBuilder.buildGraph()
  updateGraph()
}

watch([(): Node[] => props.nodes, (): Edge[] => props.edges], updateGraph, { deep: true })
</script>

<template>
  <GraphView class="graph-frame" @ready="initializeGraph" />
</template>
