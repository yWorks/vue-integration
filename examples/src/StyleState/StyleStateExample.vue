<script setup lang="ts">
import {
  GraphView,
  HtmlComponentLabelStyle,
  HtmlComponentNodeStyle,
  ToolTip,
} from '@yfiles/vue-integration'
import { type GraphComponent, GraphViewerInputMode, type INode, Point, Size } from '@yfiles/yfiles'
import { computed, onMounted, onUnmounted, ref, type Ref, shallowRef, type ShallowRef } from 'vue'
import MetricCardLabel, { type MetricCardTag } from './MetricCardLabel.vue'
import StateNodeStyle from './StateNodeStyle.vue'
import ColorPicker from './ColorPicker.vue'
import StyleStateToolTip from './StyleStateToolTip.vue'

export type StyleState = {
  color: Ref<string>
  metric: Ref<number>
  selectedNodes: ShallowRef<ReadonlySet<INode>>
}

const color = ref('#b9def0')
const metric = ref(0.65)
const selectedNodes = shallowRef<ReadonlySet<INode>>(new Set())
const styleState: StyleState = { color, metric, selectedNodes }
const trafficPercent = computed(() => Math.round(metric.value * 100))

let intervalId: ReturnType<typeof setInterval> | null = null

function populateDemoGraph(component: GraphComponent): void {
  const graph = component.graph
  const node1Tag = { name: 'Server' }
  const node2Tag = { name: 'User' }
  graph.nodeDefaults.size = new Size(120, 60)
  const node1 = graph.createNodeAt(new Point(0, 0), undefined, node1Tag)
  const node2 = graph.createNodeAt(new Point(500, 90), undefined, node2Tag)
  const edge = graph.createEdge(node1, node2)
  graph.addLabel({
    owner: edge,
    text: 'Live Traffic',
    tag: {
      icon: '⚡',
    },
  })
  void component.fitGraphBounds()
}

const createEdgeLabelStyle = (): HtmlComponentLabelStyle<MetricCardTag, { state: StyleState }> =>
  new HtmlComponentLabelStyle({
    component: MetricCardLabel,
    size: new Size(160, 48),
    props: { state: styleState },
  })

onMounted(() => {
  intervalId = setInterval(() => {
    metric.value = Math.random()
  }, 1200)
})

function initializeGraph(graphComponent: GraphComponent, signal: AbortSignal): void {
  const updateSelection = (): void => {
    selectedNodes.value = new Set(graphComponent.selection.nodes)
  }
  ;(graphComponent.inputMode as GraphViewerInputMode).addEventListener(
    'multi-selection-finished',
    updateSelection,
    { signal },
  )
  updateSelection()
  graphComponent.graph.edgeDefaults.labels.style = createEdgeLabelStyle()
  graphComponent.graph.nodeDefaults.style = new HtmlComponentNodeStyle({
    component: StateNodeStyle,
    props: { state: styleState },
  })
  populateDemoGraph(graphComponent)
}

onUnmounted(() => {
  if (intervalId !== null) {
    clearInterval(intervalId)
  }
})
</script>

<template>
  <div class="example-actions">
    <ColorPicker v-model="color" />
    <code>{{ color }}</code>
    <span class="traffic-readout" aria-live="polite">
      Traffic: Server → User {{ trafficPercent }}% load
    </span>
    <span class="hint">
      One shared state updates custom Vue node, label, and tooltip visuals.
    </span>
  </div>
  <GraphView class="graph-frame" @ready="initializeGraph">
    <ToolTip>
      <template #content="{ item }">
        <StyleStateToolTip :item="item" :state="styleState" />
      </template>
    </ToolTip>
  </GraphView>
</template>

<style scoped>
.example-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 16px 25px;
  border-bottom: 1px solid #e2ebf0;
}

.traffic-readout {
  padding: 7px 10px;
  border-radius: 7px;
  background: #edf6fa;
  color: #2878a8;
  font-size: 12px;
  font-weight: 700;
  white-space: normal;
}

code {
  padding: 4px 8px;
  border-radius: 4px;
  background: #eef4f8;
  color: #16324f;
  font-size: 12px;
  font-family: monospace;
}
</style>
