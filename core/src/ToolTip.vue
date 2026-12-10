<script lang="ts">
/**
 * Renders the named `content` slot for unhandled yFiles item-tooltip queries.
 *
 * @remarks
 * The slot receives `item` (an {@link @yfiles/yfiles.IModelItem} or `null`) and `toolTipInputMode` (the managing
 * {@link @yfiles/yfiles.ToolTipInputMode}, or `null`).
 *
 * The graph component's default input mode supports tooltips, so no additional input-mode setup is needed. Use
 * {@link @yfiles/yfiles.GraphInputMode.toolTipItems} only when you need to change which items are queried. This component
 * handles unhandled queries; content remains mounted until another query, the view detaches, or the
 * component unmounts.
 *
 * The tooltip container has no default styling; style it with the `yfiles-vue-tooltip-container` class or style
 * the rendered content.
 *
 * @example
 * ```vue
 * <GraphView>
 *   <ToolTip>
 *     <template #content="{ item }">
 *       <div class="tooltip-card">
 *         <strong>Node</strong>
 *         <span>{{ item?.tag ?? 'Untitled node' }}</span>
 *       </div>
 *     </template>
 *   </ToolTip>
 * </GraphView>
 * ```
 * ```vue
 * .tooltip-card {
 *   display: flex;
 *   flex-direction: column;
 *   gap: 0.25rem;
 *   min-width: 8rem;
 *   padding: 0.75rem;
 *   border: 1px solid #9bb3c1;
 *   border-radius: 0.4rem;
 *   background: white;
 *   box-shadow: 0 2px 8px rgb(0 0 0 / 15%);
 *   color: #243746;
 * }
 * ```
 *
 *
 * @see {@link ContextMenu}
 * @see {@link GraphView}
 * @see {@link GraphInputMode}
 */
export default {}
</script>

<script setup lang="ts">
import {
  GraphInputMode,
  type IModelItem,
  type QueryItemToolTipEventArgs,
  type ToolTipInputMode,
} from '@yfiles/yfiles'
import { onUnmounted, ref, shallowRef } from 'vue'
import { useGraphComponent } from './composables'

const { graphComponent, onGraphComponentAttached } = useGraphComponent()
const container = ref<HTMLElement | null>(null)
const currentItem = shallowRef<IModelItem | null>(null)
const toolTipInputMode = shallowRef<ToolTipInputMode | null>(null)
const clear = (): void => {
  container.value = null
  currentItem.value = null
  toolTipInputMode.value = null
}

onGraphComponentAttached((signal) => {
  const inputMode = graphComponent.inputMode
  if (!(inputMode instanceof GraphInputMode)) {
    throw new Error('ToolTip requires a GraphInputMode')
  }

  const listener = (event: QueryItemToolTipEventArgs<IModelItem>): void => {
    if (event.handled) {
      return
    }

    const toolTipContainer = document.createElement('div')
    toolTipInputMode.value = inputMode.toolTipInputMode
    currentItem.value = event.item ?? null
    container.value = toolTipContainer
    event.toolTip = toolTipContainer
    // Default popover css class is intended for plain-text tooltips, replace it for
    // Vue-component tooltips.
    event.popover.cssClass = 'yfiles-vue-tooltip-container'
    event.handled = true
  }

  inputMode.addEventListener('query-item-tool-tip', listener, { signal })
  signal.addEventListener('abort', clear, { once: true })
  return (): void => {
    inputMode.removeEventListener('query-item-tool-tip', listener)
    signal.removeEventListener('abort', clear)
    clear()
  }
})

onUnmounted(clear)
</script>

<template>
  <Teleport v-if="container" :to="container">
    <slot name="content" :item="currentItem" :toolTipInputMode="toolTipInputMode" />
  </Teleport>
</template>
