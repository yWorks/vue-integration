<script setup lang="ts">
import {
  GraphEditorInputMode,
  type GraphComponent,
  type IModelItem,
  type PopulateItemContextMenuEventArgs,
  type QueryItemToolTipEventArgs,
} from '@yfiles/yfiles'
import { ref } from 'vue'
import { ContextMenu, GraphView, ToolTip } from '../../index.ts'

type CapturedListener = (event: object) => void

function captureListeners(target: object, removed: string[]): Map<string, CapturedListener> {
  const listeners = new Map<string, CapturedListener>()
  Object.defineProperty(target, 'addEventListener', {
    configurable: true,
    value: (type: string, listener: unknown): void => {
      listeners.set(type, listener as CapturedListener)
    },
  })
  Object.defineProperty(target, 'removeEventListener', {
    configurable: true,
    value: (type: string): void => {
      removed.push(type)
      listeners.delete(type)
    },
  })
  return listeners
}

const visible = ref(true)
const removedListeners: string[] = []
let toolTipListeners = new Map<string, CapturedListener>()
let contextMenuListeners = new Map<string, CapturedListener>()
let closeMenuCount = 0

const initializeGraph = (graphComponent: GraphComponent): void => {
  const inputMode = new GraphEditorInputMode()
  const inputModeListeners = captureListeners(inputMode, removedListeners)
  toolTipListeners = inputModeListeners
  contextMenuListeners = inputModeListeners
  const contextMenuInputMode = inputMode.contextMenuInputMode
  captureListeners(contextMenuInputMode, removedListeners)
  Object.defineProperty(contextMenuInputMode, 'closeMenu', {
    configurable: true,
    value: (): void => {
      closeMenuCount++
    },
  })
  graphComponent.inputMode = inputMode
}

const queryToolTip = (): { handled: boolean; hasElement: boolean } => {
  const event = {
    item: { tag: 'tooltip item' } as IModelItem,
    handled: false,
    toolTip: null,
    popover: { cssClass: '' },
  } as unknown as QueryItemToolTipEventArgs<IModelItem>
  toolTipListeners.get('query-item-tool-tip')?.(event)
  if (event.toolTip) {
    document.body.append(event.toolTip)
  }
  return { handled: event.handled, hasElement: event.toolTip instanceof HTMLElement }
}

const queryContextMenu = (): { handled: boolean; showMenu: boolean; hasElement: boolean } => {
  const event = {
    item: { tag: 'menu item' } as IModelItem,
    handled: false,
    showMenu: false,
    contextMenu: null,
  } as unknown as PopulateItemContextMenuEventArgs<IModelItem>
  contextMenuListeners.get('populate-item-context-menu')?.(event)
  if (event.contextMenu) {
    document.body.append(event.contextMenu as unknown as HTMLElement)
  }
  return {
    handled: event.handled,
    showMenu: event.showMenu,
    hasElement: event.contextMenu instanceof HTMLElement,
  }
}

window.__vueTestBridge.overlays = {
  queryToolTip,
  queryContextMenu,
  get removedListeners(): string[] {
    return removedListeners
  },
  get closeMenuCount(): number {
    return closeMenuCount
  },
}
</script>

<template>
  <main>
    <button type="button" @click="visible = false">Unmount graph</button>
    <div style="width: 640px; height: 480px">
      <GraphView v-if="visible" @ready="initializeGraph">
        <ToolTip>
          <template #content="{ item }"
            ><span data-testid="tooltip-content">{{ item?.tag }}</span></template
          >
        </ToolTip>
        <ContextMenu>
          <template #content="{ item }"
            ><button data-testid="menu-content">{{ item?.tag }}</button></template
          >
        </ContextMenu>
      </GraphView>
    </div>
  </main>
</template>
