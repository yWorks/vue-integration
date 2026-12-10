<script lang="ts">
/**
 * Hosts a yFiles graph and renders the default slot in its overlay panel.
 *
 * @remarks
 * The host fills its parent by default. Give the parent a definite height through CSS or layout,
 * or set a height on the view itself. A standalone view owns and disposes its graph; inside
 * {@link GraphComponentProvider}, it attaches to the provider's graph and may detach and reattach
 * without disposing that graph. Only one view can be attached to a graph at a time.
 *
 * The {@link GraphView.ready} event provides the graph component, an owner-lifetime abort signal, and {@link GraphView.mountContent}.
 * A provider-owned graph can survive while a view detaches; the signal tracks the graph owner's
 * lifetime, and mounted content lasts until its handle or graph owner is disposed.
 *
 * The component ref exposes {@link GraphView.graphComponent} and {@link GraphView.mountContent}.
 *
 * @see {@link GraphComponentProvider}
 * @see {@link GraphOverview}
 */
export default {}
</script>

<script setup lang="ts">
import {
  inject,
  onMounted,
  onUnmounted,
  ref,
  type Component,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'
import type { GraphComponent } from '@yfiles/yfiles'
import VueContentHost from './VueContentHost.vue'
import { yFilesContextKey } from './context'
import {
  attachGraphComponent,
  detachGraphComponent,
  disposeGraphComponent,
  provideGraphComponent,
} from './provide-graph-component.ts'
import {
  mountContent as createMountedContent,
  type MountContent,
  type MountedContent,
} from './vue-content.ts'

const emit = defineEmits<{
  /**
   * Called once when the yFiles {@link @yfiles/yfiles.GraphComponent} is first attached to a view.
   *
   * @remarks
   * Use this event to configure input modes, default styles, or initial graph items. If the graph
   * is owned by a {@link GraphComponentProvider}, detaching and reattaching a {@link GraphView} does not
   * call `ready` again. Use {@link GraphComponentContext.onGraphComponentAttached} for work that must be set up and cleaned
   * up on each view attachment.
   *
   * @param graphComponent: the {@link @yfiles/yfiles.GraphComponent} owned by this view or its nearest provider.
   * @param ownerSignal: An {@link AbortSignal} tied to the owner's lifecycle.
   * @param mountContent: the {@link MountContent} for the nearest provider.
   */
  ready: [graphComponent: GraphComponent, ownerSignal: AbortSignal, mountContent: MountContent]
}>()

const container = ref<HTMLDivElement>()
const parentContext = inject(yFilesContextKey, null)

const context = parentContext ?? provideGraphComponent()
const ownsGraphComponent = parentContext === null
let attachedHost: HTMLElement | undefined

onMounted(() => {
  const host = container.value
  if (!host) {
    return
  }
  attachGraphComponent(context, host, () => {
    attachedHost = host
    if (!context.readyEmitted) {
      context.readyEmitted = true
      // Let the parent configure inputMode before child integrations subscribe to it.
      emit('ready', context.graphComponent.value, context.scopeController.signal, mountContent)
    }
  })
})

onUnmounted(() => {
  const host = attachedHost
  attachedHost = undefined
  if (ownsGraphComponent) {
    disposeGraphComponent(context)
  } else if (host) {
    detachGraphComponent(context, host)
  }
})

/** Mounts Vue content for the lifetime of the graph owner. */
function mountContent<Props extends Record<string, any>>(
  component: Component<Props>,
  props: MaybeRefOrGetter<Props>,
): MountedContent {
  return createMountedContent(context, component, props)
}

defineExpose<{
  /** The yFiles graph component hosted by this view. */
  graphComponent: Ref<GraphComponent>
  /** Mounts Vue content for the graph owner's lifetime. */
  mountContent: typeof mountContent
}>({
  graphComponent: context.graphComponent,
  mountContent,
})
</script>

<template>
  <div ref="container" class="yfiles-graph-view">
    <VueContentHost v-if="ownsGraphComponent" />
    <Teleport :to="context.graphComponent.value.overlayPanel">
      <slot />
    </Teleport>
  </div>
</template>

<style scoped>
:where(.yfiles-graph-view) {
  position: relative;
  width: 100%;
  height: 100%;
}
</style>
