<script lang="ts">
/**
 * Displays a yFiles overview for the nearest graph context.
 *
 * @remarks
 * Place it inside a {@link GraphView} or beside a view under {@link GraphComponentProvider}; it requires a graph
 * context and is cleaned up when it unmounts.
 * The host defaults to 100 by 100 pixels. Set its `style` or CSS class to size it. The default slot
 * is teleported into the overview's overlay panel. A component ref exposes {@link GraphOverview.graphOverview}, which
 * is `null` until the overview has mounted.
 *
 * @example
 * ```vue
 * <GraphComponentProvider>
 *   <GraphView />
 *   <GraphOverview class="overview" style="width: 180px; height: 120px" />
 * </GraphComponentProvider>
 * ```
 *
 * @see {@link GraphView}
 * @see {@link GraphComponentProvider}
 */
export default {}
</script>

<script setup lang="ts">
import { GraphOverviewComponent } from '@yfiles/yfiles'
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { useGraphComponent } from './composables'

const container = ref<HTMLDivElement | null>(null)
const graphOverviewRef = shallowRef<GraphOverviewComponent | null>(null)
const overlayPanel = computed(() => graphOverviewRef.value?.overlayPanel ?? null)
const { graphComponent } = useGraphComponent()

onMounted(() => {
  const host = container.value
  if (!host) {
    return
  }

  const graphOverview = new GraphOverviewComponent(graphComponent)
  graphOverview.htmlElement.style.width = '100%'
  graphOverview.htmlElement.style.height = '100%'
  host.append(graphOverview.htmlElement)
  graphOverviewRef.value = graphOverview
})

onUnmounted(() => {
  graphOverviewRef.value?.cleanUp()
  graphOverviewRef.value = null
})

defineExpose({
  /** The overview component, or `null` until it has mounted. */
  graphOverview: graphOverviewRef,
})
</script>

<template>
  <div ref="container" class="yfiles-graph-overview">
    <Teleport v-if="overlayPanel" :to="overlayPanel">
      <slot />
    </Teleport>
  </div>
</template>

<style scoped>
:where(.yfiles-graph-overview) {
  top: 0;
  left: 0;
  width: 100px;
  height: 100px;
}
</style>
