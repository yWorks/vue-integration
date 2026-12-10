<script lang="ts">
/**
 * Renders the named `content` slot for unhandled yFiles context-menu queries.
 *
 * @remarks
 * The slot receives `item` (an {@link @yfiles/yfiles.IModelItem} or `null` for the empty canvas) and
 * `contextMenuInputMode` (the managing {@link @yfiles/yfiles.ContextMenuInputMode}); call
 * {@link @yfiles/yfiles.ContextMenuInputMode.closeMenu} to close the menu.
 *
 * The graph component's default input mode supports context menus, so no additional input-mode setup is needed. Use
 * {@link @yfiles/yfiles.GraphInputMode.contextMenuItems} only when you need to change which items trigger queries. This
 * component handles unhandled queries and clears the menu content when the menu closes, the view
 * detaches, or this component unmounts.
 *
 * @example
 * ```vue
 * <GraphView>
 *   <ContextMenu>
 *     <template #content="{ item, contextMenuInputMode }">
 *       <button @click="contextMenuInputMode?.closeMenu()">
 *         Menu for {{ item?.toString() ?? 'the empty canvas' }}
 *       </button>
 *     </template>
 *   </ContextMenu>
 * </GraphView>
 * ```
 *
 * @see {@link ToolTip}
 * @see {@link GraphView}
 * @see {@link GraphInputMode}
 */
export default {}
</script>

<script setup lang="ts">
import { onUnmounted, ref, shallowRef } from 'vue'
import {
  ContextMenuInputMode,
  GraphInputMode,
  type IModelItem,
  type PopulateItemContextMenuEventArgs,
} from '@yfiles/yfiles'
import { useGraphComponent } from './composables'

const { graphComponent, onGraphComponentAttached } = useGraphComponent()
const container = ref<HTMLElement | null>(null)
const currentItem = shallowRef<IModelItem | null>(null)
const contextMenuInputMode = shallowRef<ContextMenuInputMode | null>(null)
let menuIsOpen = false

function clear(): void {
  menuIsOpen = false
  container.value = null
  currentItem.value = null
  contextMenuInputMode.value = null
}

onGraphComponentAttached((signal) => {
  const inputMode = graphComponent.inputMode
  if (!(inputMode instanceof GraphInputMode)) {
    throw new Error('ContextMenu requires a GraphInputMode')
  }

  const listener = (event: PopulateItemContextMenuEventArgs<IModelItem>): void => {
    if (event.handled) {
      return
    }

    const menuContainer = document.createElement('div')
    menuIsOpen = true
    contextMenuInputMode.value = inputMode.contextMenuInputMode
    currentItem.value = event.item ?? null
    container.value = menuContainer
    event.contextMenu = menuContainer
    event.showMenu = true
    event.handled = true
  }
  const menuClosedListener = (): void => clear()

  inputMode.addEventListener('populate-item-context-menu', listener, { signal })
  inputMode.contextMenuInputMode.addEventListener('menu-closed', menuClosedListener, { signal })
  let readyCallbackEnded = false
  const endReadyCallback = (): void => {
    if (readyCallbackEnded) {
      return
    }
    readyCallbackEnded = true
    const closeMenu = menuIsOpen
    clear()
    if (closeMenu) {
      inputMode.contextMenuInputMode.closeMenu()
    }
  }
  signal.addEventListener('abort', endReadyCallback, { once: true })
  return (): void => {
    inputMode.removeEventListener('populate-item-context-menu', listener)
    inputMode.contextMenuInputMode.removeEventListener('menu-closed', menuClosedListener)
    signal.removeEventListener('abort', endReadyCallback)
    endReadyCallback()
  }
})

onUnmounted(() => {
  clear()
})
</script>

<template>
  <Teleport v-if="container" :to="container">
    <slot name="content" :item="currentItem" :contextMenuInputMode="contextMenuInputMode" />
  </Teleport>
</template>
