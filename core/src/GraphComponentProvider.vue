<script lang="ts">
/**
 * Creates and owns a graph component and provides it to descendant Vue components.
 *
 * @remarks
 * Use this component to share one graph between a {@link GraphView} and sibling components that call
 * {@link useGraphComponent}. The provider owns the graph until it unmounts; a child view can detach and
 * reattach without losing graph state. The provider does not attach the graph element itself, so a
 * {@link GraphView} is needed to display it. Only one view can be attached at a time.
 */
export default {}
</script>

<script setup lang="ts">
import { onUnmounted } from 'vue'
import { disposeGraphComponent, provideGraphComponent } from './provide-graph-component.ts'
import VueContentHost from './VueContentHost.vue'

const context = provideGraphComponent()

onUnmounted(() => {
  disposeGraphComponent(context)
})
</script>

<template>
  <VueContentHost />
  <slot />
</template>
