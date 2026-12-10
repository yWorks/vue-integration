<script setup lang="ts">
import { computed, ref } from 'vue'
import DataDrivenGraph, { type Node, type Edge } from './DataDrivenGraph.vue'
import dataset from './data.json'

const graphData = ref<{ nodes: Node[]; edges: Edge[] }>(dataset)
const hasSecurityNotification = computed(() =>
  graphData.value.nodes.some((node) => node.id === 'security-notification'),
)

function toggleSecurityNotification(): void {
  if (hasSecurityNotification.value) {
    graphData.value.nodes = graphData.value.nodes.filter(
      (node) => node.id !== 'security-notification',
    )
    graphData.value.edges = graphData.value.edges.filter(
      (edge) => edge.source !== 'security-notification' && edge.target !== 'security-notification',
    )
    return
  }

  graphData.value.nodes.push({ id: 'security-notification', name: 'Notify security team' })
  graphData.value.edges.push(
    { source: 'incident', target: 'security-notification' },
    { source: 'security-notification', target: 'review' },
  )
}
</script>

<template>
  <div class="example-actions">
    <button type="button" @click="toggleSecurityNotification">
      {{ hasSecurityNotification ? 'Remove security notification' : 'Add security notification' }}
    </button>
    <span class="hint">
      Update the workflow by changing its data; the graph follows automatically.
    </span>
  </div>
  <DataDrivenGraph :nodes="graphData.nodes" :edges="graphData.edges" />
</template>
