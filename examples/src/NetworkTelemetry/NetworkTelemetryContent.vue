<script setup lang="ts">
import {
  GraphView,
  HtmlComponentLabelStyle,
  HtmlComponentNodeStyle,
  type MountedContent,
  useGraphComponent,
} from '@yfiles/vue-integration'
import {
  EdgeLabelPlacement,
  type GraphComponent,
  GraphViewerInputMode,
  type IEdge,
  type ILabelStyle,
  type INode,
  NinePositionsEdgeLabelModel,
  OrganicLayout,
  PolylineEdgeStyle,
  Rect,
  Size,
} from '@yfiles/yfiles'
import { reactive, ref, type Ref } from 'vue'
import NetworkServiceNode from './NetworkServiceNode.vue'
import NetworkTrafficLabel from './NetworkTrafficLabel.vue'
import NetworkTrafficOverlay from './NetworkTrafficOverlay.vue'
import { connections, services } from './data.ts'
import type { Service, TrafficLevel, TrafficReading, TrafficState } from './traffic-state.ts'

type ServiceNodeState = {
  selectedServiceId: Ref<string | null>
}

type FlowEvent = {
  id: number
  route: string
  rate: number
  state: TrafficLevel
}

const normalEdgeStyle = new PolylineEdgeStyle({ stroke: '#4d9b88', smoothingLength: 8 })
const busyEdgeStyle = new PolylineEdgeStyle({ stroke: '#e4a63d', smoothingLength: 8 })
const overloadedEdgeStyle = new PolylineEdgeStyle({ stroke: '#d65f73', smoothingLength: 8 })
const initialTraffic: TrafficReading = { rate: 0, state: 'normal' }

const { graphComponent, onGraphComponentAttached, mountContent } = useGraphComponent()
const showGraph = ref(true)
const traffic = reactive<TrafficState>({})
const attached = ref(false)
const totalRequests = ref(0)
const lastRate = ref(0)
const selectedService = ref<Service>()
const selectedServiceId = ref<string | null>(null)
const recentFlows = ref<FlowEvent[]>([])
let nextEventId = 0

const nodeStyle = new HtmlComponentNodeStyle<unknown, { state: ServiceNodeState }>({
  component: NetworkServiceNode,
  props: { state: { selectedServiceId } },
})
const trafficLabelStyle = new HtmlComponentLabelStyle<{ edgeId: string }, { state: TrafficState }>({
  component: NetworkTrafficLabel,
  size: new Size(88, 26),
  props: { state: traffic },
})

function createNetwork(component: GraphComponent, edgeLabelStyle: ILabelStyle): void {
  component.inputMode = new GraphViewerInputMode()
  const graph = component.graph
  graph.nodeDefaults.size = new Size(160, 76)
  graph.nodeDefaults.style = nodeStyle
  graph.edgeDefaults.style = normalEdgeStyle
  graph.edgeDefaults.labels.style = edgeLabelStyle
  graph.edgeDefaults.labels.layoutParameter = NinePositionsEdgeLabelModel.CENTER_CENTERED

  const nodes = new Map<string, INode>()
  services.forEach((service, index) => {
    const node = graph.createNode({
      layout: new Rect((index % 3) * 220, Math.floor(index / 3) * 145, 160, 76),
      tag: service,
    })
    nodes.set(service.id, node)
  })

  for (const connection of connections) {
    const sourceNode = nodes.get(connection.source)
    const targetNode = nodes.get(connection.target)
    if (!sourceNode || !targetNode) {
      continue
    }
    const edgeId = `${connection.source}->${connection.target}`
    const edge = graph.createEdge({
      source: sourceNode,
      target: targetNode,
      tag: { ...connection, edgeId },
    })
    graph.addLabel({ owner: edge, text: '', tag: { edgeId } })
  }

  const apiNode = nodes.get('api')
  if (apiNode) {
    component.selection.add(apiNode)
  }
  graph.applyLayout(new OrganicLayout({ edgeLabelPlacement: EdgeLabelPlacement.INTEGRATED }))
  void component.fitGraphBounds()
}

function initializeGraph(graphComponent: GraphComponent): void {
  createNetwork(graphComponent, trafficLabelStyle)
}

onGraphComponentAttached((signal) => {
  const component = graphComponent
  const edges: IEdge[] = [...component.graph.edges]
  const overlayState = reactive({ reading: traffic['web->api'] ?? initialTraffic })
  const trafficOverlay: MountedContent = mountContent(NetworkTrafficOverlay, {
    state: overlayState,
  })
  trafficOverlay.element.className = 'network-telemetry-overlay'
  trafficOverlay.element.setAttribute('aria-label', 'Graph overlay showing the latest edge rate')
  component.overlayPanel.append(trafficOverlay.element)

  const updateSelectedService = (): void => {
    const service = component.selection.nodes.at(0)?.tag as Service | undefined
    selectedService.value = service
    selectedServiceId.value = service?.id ?? null
  }
  ;(component.inputMode as GraphViewerInputMode).addEventListener(
    'multi-selection-finished',
    updateSelectedService,
    { signal },
  )
  updateSelectedService()

  let tick = 0
  const updateTraffic = (): void => {
    if (edges.length === 0) {
      return
    }

    const edge = edges[tick % edges.length]
    if (!edge) {
      return
    }
    const rate = 18 + Math.round((Math.sin(tick * 1.73) + 1) * 42) + Math.round(Math.random() * 24)
    const state: TrafficLevel = rate >= 82 ? 'overloaded' : rate >= 58 ? 'busy' : 'normal'
    const edgeId = (edge.tag as { edgeId: string }).edgeId
    const reading: TrafficReading = { rate, state }
    const sourceName = (edge.sourceNode?.tag as Service | undefined)?.name ?? 'Service'
    const targetName = (edge.targetNode?.tag as Service | undefined)?.name ?? 'Service'

    traffic[edgeId] = reading
    overlayState.reading = reading
    component.graph.setStyle(
      edge,
      state === 'overloaded'
        ? overloadedEdgeStyle
        : state === 'busy'
          ? busyEdgeStyle
          : normalEdgeStyle,
    )
    lastRate.value = rate
    totalRequests.value += Math.round(rate * 0.9)
    recentFlows.value = [
      {
        id: nextEventId++,
        route: `${sourceName} → ${targetName}`,
        rate,
        state,
      },
      ...recentFlows.value,
    ].slice(0, 5)
    tick += 1
  }

  const resizeObserver = new ResizeObserver(() => {
    void component.updateVisualAsync()
  })
  resizeObserver.observe(component.htmlElement)
  updateTraffic()
  const interval = window.setInterval(updateTraffic, 900)
  attached.value = true

  return (): void => {
    window.clearInterval(interval)
    resizeObserver.disconnect()
    trafficOverlay.dispose()
    attached.value = false
  }
})

function fitGraph(): void {
  if (showGraph.value) {
    void graphComponent.fitGraphBounds()
  }
}
</script>

<template>
  <div class="example-actions">
    <button type="button" @click="showGraph = !showGraph">
      {{ showGraph ? 'Detach graph view' : 'Reattach graph view' }}
    </button>
    <button class="secondary" type="button" :disabled="!showGraph" @click="fitGraph">
      Fit network
    </button>
    <span class="hint">
      Detaching pauses traffic updates and removes the overlay. The provider keeps the graph for
      reattachment.
    </span>
  </div>
  <div class="network-telemetry-layout">
    <section class="network-telemetry-graph-section" aria-label="Microservice network graph">
      <GraphView v-if="showGraph" class="graph-frame telemetry-graph" @ready="initializeGraph">
      </GraphView>
      <div v-else class="graph-frame graph-detached" role="status">
        <div class="detached-card">
          <span class="detached-icon">Ⅱ</span>
          <strong>Graph view detached</strong>
          <span>The graph is still owned by the provider.</span>
          <span>Reattach to resume traffic updates.</span>
        </div>
      </div>
    </section>
    <aside class="telemetry-panel" aria-label="Live network telemetry">
      <div class="telemetry-title-row">
        <div>
          <span class="telemetry-eyebrow">NETWORK OPERATIONS</span>
          <h3>Live telemetry</h3>
        </div>
        <span class="live-badge" :class="{ paused: !attached }">
          <span class="live-dot" /> {{ attached ? 'STREAMING' : 'PAUSED' }}
        </span>
      </div>
      <p class="activity-description">
        {{
          attached
            ? 'Traffic updates and selection tracking are active.'
            : 'The graph view is detached. Traffic polling and selection tracking are stopped.'
        }}
      </p>
      <div class="metrics-grid">
        <div class="metric-card">
          <span>Processed</span>
          <strong>{{ totalRequests.toLocaleString() }}</strong>
          <small>requests this session</small>
        </div>
        <div class="metric-card">
          <span>Latest flow</span>
          <strong>{{ lastRate }}</strong>
          <small>requests / second</small>
        </div>
      </div>
      <section class="service-card" aria-live="polite">
        <span class="telemetry-section-label">SELECTED SERVICE</span>
        <template v-if="selectedService">
          <strong>{{ selectedService.name }}</strong>
          <p>{{ selectedService.description }}</p>
        </template>
        <template v-else>
          <strong>No service selected</strong>
          <p>Select a node in the graph to inspect its role.</p>
        </template>
      </section>
      <section class="flow-section">
        <div class="flow-heading">
          <span class="telemetry-section-label">RECENT FLOWS</span>
          <span class="flow-window">900 ms interval</span>
        </div>
        <ul v-if="recentFlows.length > 0">
          <li v-for="flow in recentFlows" :key="flow.id">
            <span class="flow-state" :class="flow.state" />
            <span class="flow-route">{{ flow.route }}</span>
            <strong>{{ flow.rate }}</strong>
          </li>
        </ul>
        <p v-else class="empty-flows">Flows appear when the graph view attaches.</p>
      </section>
      <div class="telemetry-legend">
        <span><i class="normal" />Normal</span>
        <span><i class="busy" />Busy</span>
        <span><i class="overloaded" />Overloaded</span>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.network-telemetry-graph-section {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.network-telemetry-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(270px, 31%);
  align-items: stretch;
  gap: 16px;
  padding: 20px;
}

.telemetry-graph,
.graph-detached {
  flex: 1;
  width: 100%;
  min-height: 470px;
}

.live-dot,
.flow-state,
.telemetry-legend i {
  display: inline-block;
  width: 7px;
  height: 7px;
  flex: 0 0 7px;
  border-radius: 50%;
  background: #4d9b88;
}

.flow-state.busy,
.telemetry-legend i.busy {
  background: #e4a63d;
}

.flow-state.overloaded,
.telemetry-legend i.overloaded {
  background: #d65f73;
}

.telemetry-panel {
  min-width: 0;
  padding: 18px;
  border: 1px solid #d5e1e8;
  border-radius: 9px;
  background: #fbfdfe;
}

.telemetry-title-row,
.flow-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.telemetry-eyebrow,
.telemetry-section-label {
  color: #668195;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.1em;
}

.telemetry-panel h3 {
  margin: 4px 0 0;
  color: #16324f;
  font-size: 17px;
}

.live-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border-radius: 12px;
  color: #23765f;
  background: #e4f3ed;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.05em;
}

.live-badge.paused {
  color: #6d7f8c;
  background: #eaf0f3;
}

.live-badge.paused .live-dot {
  background: #8395a1;
}

.activity-description {
  min-height: 34px;
  margin: 13px 0 16px;
  color: #668195;
  font-size: 11px;
  line-height: 1.5;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.metric-card {
  display: grid;
  gap: 5px;
  min-width: 0;
  padding: 11px;
  border: 1px solid #e1eaf0;
  border-radius: 7px;
  background: white;
}

.metric-card span,
.metric-card small {
  color: #668195;
  font-size: 10px;
}

.metric-card strong {
  color: #16324f;
  font-size: 21px;
  font-variant-numeric: tabular-nums;
}

.service-card {
  display: grid;
  gap: 7px;
  margin-top: 14px;
  padding: 12px;
  border-radius: 7px;
  background: #edf6fa;
}

.service-card strong {
  color: #16324f;
  font-size: 13px;
}

.service-card p {
  margin: 0;
  color: #557087;
  font-size: 10px;
  line-height: 1.5;
}

.flow-section {
  margin-top: 18px;
  min-height: 182px;
}

.flow-window {
  color: #8395a1;
  font-size: 9px;
}

.flow-section ul {
  display: grid;
  gap: 3px;
  margin: 9px 0 0;
  padding: 0;
  list-style: none;
}

.flow-section li {
  display: grid;
  grid-template-columns: 8px minmax(0, 1fr) auto;
  align-items: center;
  gap: 7px;
  min-height: 29px;
  border-bottom: 1px solid #edf2f5;
}

.flow-route {
  overflow: hidden;
  color: #557087;
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.flow-section li strong {
  color: #16324f;
  font-size: 10px;
  font-variant-numeric: tabular-nums;
}

.empty-flows {
  margin: 12px 0;
  color: #8395a1;
  font-size: 11px;
}

.telemetry-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 13px;
}

.telemetry-legend span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #668195;
  font-size: 9px;
}

.telemetry-legend i.normal {
  background: #4d9b88;
}
.graph-detached {
  display: grid;
  box-sizing: border-box;
  place-items: center;
  border: 1px dashed #b8ccd8;
  color: #557087;
  background:
    linear-gradient(rgb(248 251 252 / 93%), rgb(248 251 252 / 93%)),
    repeating-linear-gradient(135deg, #edf3f7 0 10px, #f8fbfc 10px 20px);
  text-align: center;
}

.detached-card {
  display: grid;
  justify-items: center;
  gap: 9px;
  padding: 24px;
  font-size: 12px;
}

.detached-card strong {
  color: #16324f;
  font-size: 16px;
}

.detached-icon {
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border-radius: 50%;
  color: #2878a8;
  background: #e3f1f7;
  font-size: 19px;
  font-weight: 800;
}

@media (max-width: 900px) {
  .network-telemetry-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .network-telemetry-graph-section {
    height: 500px;
  }

  .telemetry-graph,
  .graph-detached {
    height: 100%;
    min-height: 0;
  }
}
</style>
