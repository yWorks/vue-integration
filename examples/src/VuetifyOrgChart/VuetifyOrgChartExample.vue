<script setup lang="ts">
import {
  GraphView,
  type GraphViewInstance,
  HtmlComponentNodeStyle,
  SvgComponentNodeStyle,
  ToolTip,
} from '@yfiles/vue-integration'
import {
  type GraphComponent,
  GraphViewerInputMode,
  type INode,
  PolylineEdgeStyle,
  Size,
  TreeLayout,
} from '@yfiles/yfiles'
import { ref, type Ref, shallowRef, type ShallowRef } from 'vue'
import { vuetify } from './plugins/vuetify.ts'
import HtmlNodeCard from './HtmlNodeCard.vue'
import SvgNodeCard from './SvgNodeCard.vue'
import OrgChartToolTip from './OrgChartToolTip.vue'
import { people, positions, relationships } from './orgChartData.ts'

export type ComponentNodeState = {
  isDarkMode: Ref<boolean>
  selected: ShallowRef<ReadonlySet<INode>>
}

const graphView = ref<GraphViewInstance | null>(null)
const isDarkMode = ref(false)
const isSvgMode = ref(false)
const selected = shallowRef<ReadonlySet<INode>>(new Set())
const nodeState: ComponentNodeState = { isDarkMode, selected }
const darkGraphBackground = 'radial-gradient(circle at 50% 0%, #243b4b, #101a24 72%)'
const darkChartStyle = { color: '#f2f6fa', backgroundColor: '#101a24' }
const darkToolbarStyle = { backgroundColor: '#172633', borderBottomColor: '#304554' }
const darkGraphStyle = { background: darkGraphBackground }

const createNodeStyle = (
  visualType: 'html' | 'svg',
):
  | HtmlComponentNodeStyle<unknown, { state: ComponentNodeState }>
  | SvgComponentNodeStyle<unknown, { state: ComponentNodeState }> =>
  visualType === 'html'
    ? new HtmlComponentNodeStyle({
        component: HtmlNodeCard,
        props: { state: nodeState },
        plugins: [vuetify],
      })
    : new SvgComponentNodeStyle({
        component: SvgNodeCard,
        props: { state: nodeState },
        plugins: [vuetify],
      })

function initializeGraph(graphComponent: GraphComponent, signal: AbortSignal): void {
  graphComponent.htmlElement.style.background = isDarkMode.value ? darkGraphBackground : ''

  const updateSelected = (): void => {
    selected.value = new Set(graphComponent.selection.nodes)
  }
  ;(graphComponent.inputMode as GraphViewerInputMode).addEventListener(
    'multi-selection-finished',
    updateSelected,
    { signal },
  )

  graphComponent.graph.nodeDefaults.size = new Size(220, 108)
  graphComponent.graph.nodeDefaults.style = createNodeStyle('html')
  graphComponent.graph.edgeDefaults.style = new PolylineEdgeStyle({
    cssClass: 'vue-org-chart-edge',
    smoothingLength: 12,
    stroke: '#a9bfcc',
  })

  const nodes = new Map<string, INode>()
  for (const person of people) {
    nodes.set(
      person.id,
      graphComponent.graph.createNode({ layout: positions[person.id], tag: person }),
    )
  }

  for (const [sourceId, targetId] of relationships) {
    const source = nodes.get(sourceId)
    const target = nodes.get(targetId)
    if (source && target) {
      graphComponent.graph.createEdge(source, target)
    }
  }
  graphComponent.graph.applyLayout(new TreeLayout({ layoutOrientation: 'top-to-bottom' }))
  graphComponent.fitGraphBounds()
}

const switchVisualType = (): void => {
  const graphComponent = graphView.value?.graphComponent
  if (!graphComponent) {
    return
  }

  isSvgMode.value = !isSvgMode.value
  const style = createNodeStyle(isSvgMode.value ? 'svg' : 'html')
  graphComponent.graph.nodes.forEach((node) => graphComponent.graph.setStyle(node, style))
}

function toggleDarkMode(): void {
  isDarkMode.value = !isDarkMode.value
  const component = graphView.value?.graphComponent
  if (component) {
    component.htmlElement.style.background = isDarkMode.value ? darkGraphBackground : ''
  }
}
</script>

<template>
  <div
    class="vuetify-org-chart"
    :class="{ 'vuetify-org-chart-dark': isDarkMode }"
    :style="isDarkMode ? darkChartStyle : undefined"
  >
    <div
      class="example-actions node-style-controls"
      :class="{ 'node-style-controls-dark': isDarkMode }"
      :style="isDarkMode ? darkToolbarStyle : undefined"
    >
      <button class="node-style-render-toggle" type="button" @click="switchVisualType">
        {{ isSvgMode ? 'Use HTML Template' : 'Use SVG Template' }}
      </button>
      <button class="theme-toggle" type="button" @click="toggleDarkMode">
        {{ isDarkMode ? 'Light Mode' : 'Dark Mode' }}
      </button>
    </div>
    <div
      class="graph-frame vue-component-node-style-graph"
      :style="isDarkMode ? darkGraphStyle : undefined"
    >
      <GraphView ref="graphView" @ready="initializeGraph">
        <ToolTip>
          <template #content="{ item }">
            <OrgChartToolTip :item="item" :state="nodeState" />
          </template>
        </ToolTip>
      </GraphView>
    </div>
  </div>
</template>

<style scoped>
.node-style-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 14px;
}

.node-style-render-toggle {
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid #397da7;
  border-radius: 7px;
  color: #2878a8;
  background: transparent;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
}

.node-style-render-toggle:hover {
  border-color: #2e6f98;
  background: #edf6fa;
}

.node-style-controls-dark button {
  border-color: #52778e;
  color: #7dc5ed;
  background: transparent;
}

.node-style-controls-dark button:hover {
  border-color: #7dc5ed;
  background: rgb(125 197 237 / 10%);
}
</style>
