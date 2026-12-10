<script setup lang="ts">
import { computed, ref } from 'vue'
import BasicsExample from './BasicExample/BasicsExample.vue'
import DataDrivenGraphExample from './DataDrivenGraph/DataDrivenGraphExample.vue'
import PopoverExample from './Popovers/PopoverExample.vue'
import NeighborhoodViewExample from './NeighborhoodView/NeighborhoodViewExample.vue'
import VuetifyOrgChartExample from './VuetifyOrgChart/VuetifyOrgChartExample.vue'
import DetailsPanelExample from './DetailsPanel/DetailsPanelExample.vue'
import EditorExample from './Editor/EditorExample.vue'
import NetworkTelemetryExample from './NetworkTelemetry/NetworkTelemetryExample.vue'
import StyleStateExample from './StyleState/StyleStateExample.vue'
import GraphMLExample from './GraphML/GraphMLExample.vue'
import ExportExample from './Export/ExportExample.vue'

const examples = [
  {
    id: 'basics',
    name: 'Graph basics',
    description: 'A GraphComponent with a tooltip, context menu, and graph overview as children.\n',
    component: BasicsExample,
  },
  {
    id: 'data-driven-graph',
    name: 'Data-driven graph',
    description:
      'A reusable Vue component that renders a graph from data and updates it when the data changes.',
    component: DataDrivenGraphExample,
  },
  {
    id: 'editor',
    name: 'Editor',
    description:
      'Interactively edit a graph and synchronize its structure to JSON data in real time.',
    component: EditorExample,
  },
  {
    id: 'popovers',
    name: 'Popovers',
    description: 'How to use mountContent with the popover api.',
    component: PopoverExample,
  },
  {
    id: 'details-panel',
    name: 'Details panel',
    description: 'Select a node to render its details in a separate Vue component.',
    component: DetailsPanelExample,
  },
  {
    id: 'neighborhood-view',
    name: 'Neighborhood view',
    description:
      'Select a node in either graph to synchronize the selection and explore its neighbors.',
    component: NeighborhoodViewExample,
  },
  {
    id: 'network-telemetry',
    name: 'Network telemetry',
    description:
      'Keep a network graph alive while its live monitor follows the graph view attachment.',
    component: NetworkTelemetryExample,
  },
  {
    id: 'style-state',
    name: 'Style state',
    description: 'Share live state with node and label components, including a reactive node tag.',
    component: StyleStateExample,
  },
  {
    id: 'vuetify-org-chart',
    name: 'Vuetify org chart',
    description:
      'Combine yFiles HTML styles with Vuetify components, tooltips, and interactive actions.',
    component: VuetifyOrgChartExample,
  },
  {
    id: 'export',
    name: 'Print and image export',
    description: 'Print the graph or export its custom SVG card styles as SVG and PNG.',
    component: ExportExample,
  },
  {
    id: 'graphml',
    name: 'GraphML export',
    description: 'Import and export the graph as GraphML.',
    component: GraphMLExample,
  },
] as const

const selectedExampleId = ref<(typeof examples)[number]['id']>('basics')
const selectedExample = computed(() =>
  examples.find((example) => example.id === selectedExampleId.value)!,
)
</script>

<template>
  <main class="app-shell">
    <header class="app-header">
      <div>
        <span class="eyebrow">YFILES VUE INTEGRATION</span>
        <h1>Interactive examples</h1>
        <p>Small, focused recipes for building yFiles applications with Vue.</p>
      </div>
      <label class="example-picker">
        <span>Example</span>
        <select v-model="selectedExampleId">
          <option v-for="example in examples" :key="example.id" :value="example.id">
            {{ example.name }}
          </option>
        </select>
      </label>
    </header>
    <section class="example-panel">
      <div class="panel-heading">
        <div>
          <span class="eyebrow">{{ selectedExample.name }}</span>
          <h2>{{ selectedExample.description }}</h2>
        </div>
        <span class="step-badge">
          {{ examples.findIndex((example) => example.id === selectedExampleId) + 1 }} /
          {{ examples.length }}
        </span>
      </div>
      <component :is="selectedExample.component" />
    </section>
  </main>
</template>
