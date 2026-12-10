<script setup lang="ts">
import { GraphView, GraphViewInstance } from '@yfiles/vue-integration'
import {
  GraphComponent,
  GraphEditorInputMode,
  IModelItem,
  INode,
  ItemClickedEventArgs,
  Point,
  PopoverBehavior,
  PopoverDescriptor,
} from '@yfiles/yfiles'
import PopoverCard from './PopoverCard.vue'
import { populateDemoGraph } from '../common.ts'
import { ref } from 'vue'

const popoverState = 'This message was passed from the parent through popover state'

const graphViewRef = ref<GraphViewInstance | null>(null)
const activePopovers = new Map<INode, PopoverDescriptor>()

async function openPopover(node: INode, component: any): Promise<void> {
  if (activePopovers.has(node)) {
    return
  }
  if (!graphViewRef.value) {
    return
  }
  const inputMode = graphViewRef.value.graphComponent.inputMode as GraphEditorInputMode
  const descriptor = new PopoverDescriptor({
    anchor: new Point(node.layout.x + node.layout.width / 2, node.layout.y),
    offset: new Point(0, -10),
    ratios: new Point(0.5, 1),
    behavior: PopoverBehavior.MANUAL,
  })
  activePopovers.set(node, descriptor)
  const mounted = graphViewRef.value.mountContent(component, {
    item: node,
    state: popoverState,
    position: { x: node.layout.x, y: node.layout.y },
    close: () => {
      descriptor.close()
    },
  })
  descriptor.content = mounted.element
  descriptor.addEventListener(
    'closed',
    () => {
      if (activePopovers.get(node) === descriptor) {
        activePopovers.delete(node)
      }
      mounted.dispose()
    },
    { once: true },
  )

  try {
    const opened = await inputMode.popoverManager?.open(descriptor)
    if (!opened) {
      descriptor.close()
      activePopovers.delete(node)
      mounted.dispose()
    }
  } catch (error) {
    descriptor.close()
    activePopovers.delete(node)
    mounted.dispose()
    throw error
  }
}

function initializeGraph(graphComponent: GraphComponent, signal: AbortSignal): void {
  populateDemoGraph(graphComponent)
  const inputMode = new GraphEditorInputMode()
  graphComponent.inputMode = inputMode

  const handleItemClicked = (event: ItemClickedEventArgs<IModelItem>): void => {
    if (event.item instanceof INode) {
      event.handled = true
      void openPopover(event.item, PopoverCard)
    }
  }
  inputMode.addEventListener('item-clicked', handleItemClicked, { signal })
}

function openContentPopover(index: number): void {
  if (!graphViewRef.value) return
  const node = graphViewRef.value.graphComponent.graph.nodes.at(index)
  if (node) {
    void openPopover(node, PopoverCard)
  }
}

function closeAll(): void {
  if (!graphViewRef.value) {
    activePopovers.clear()
    return
  }
  ;(graphViewRef.value.graphComponent.inputMode as GraphEditorInputMode).popoverManager.closeAll()
  activePopovers.clear()
}
</script>

<template>
  <div class="example-actions">
    <button type="button" @click="openContentPopover(0)">Open Design</button>
    <button type="button" @click="openContentPopover(1)">Open Vue</button>
    <button class="secondary" type="button" @click="closeAll">Close all</button>
  </div>
  <GraphView ref="graphViewRef" class="graph-frame" @ready="initializeGraph"> </GraphView>
</template>

<style scoped>
button {
  font: inherit;
}
button {
  border: 0;
  border-radius: 7px;
  padding: 9px 14px;
  color: white;
  background: #2878a8;
  cursor: pointer;
  font-weight: 650;
}
button:hover {
  background: #1f6088;
}
.example-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 9px;
  padding: 16px 22px;
  border-bottom: 1px solid #e2ebf0;
}
.secondary {
  color: #2878a8;
  background: #edf6fa;
}
</style>
