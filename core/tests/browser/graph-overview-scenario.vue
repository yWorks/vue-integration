<script setup lang="ts">
import { type GraphComponent, type GraphOverviewComponent } from '@yfiles/yfiles'
import { ref, shallowRef } from 'vue'
import { GraphComponentProvider, GraphOverview, GraphView } from '../../index.ts'

const providerVisible = ref(true)
const graphComponent = shallowRef<GraphComponent | null>(null)
const overviewRef = shallowRef<{ graphOverview: GraphOverviewComponent | null } | null>(null)

const onReady = (graph: GraphComponent): void => {
  graphComponent.value = graph
}

window.__vueTestBridge.overview = {
  get graphComponent(): GraphComponent | null {
    return graphComponent.value
  },
  get graphOverview(): GraphOverviewComponent | null {
    return overviewRef.value?.graphOverview ?? null
  },
}
</script>

<template>
  <main>
    <button type="button" @click="providerVisible = false">Unmount overview</button>
    <GraphComponentProvider v-if="providerVisible">
      <div style="width: 640px; height: 480px">
        <GraphView @ready="onReady" />
      </div>
      <GraphOverview ref="overviewRef" style="width: 240px; height: 180px" />
    </GraphComponentProvider>
  </main>
</template>
