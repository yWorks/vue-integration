<script setup lang="ts">
import { defineComponent, h, ref } from 'vue'
import { GraphComponentProvider, GraphView, useGraphComponent } from '../../index.ts'
import type { MountedContent } from '../../index.ts'

const providerVisible = ref(true)
const contentProps = ref({ message: 'before' })
const handles: MountedContent[] = []

const contentComponent = defineComponent({
  props: { message: { type: String, required: true } },
  setup(props) {
    return () => h('span', { 'data-testid': 'mounted-reactive-content' }, props.message)
  },
})

const consumer = defineComponent({
  setup() {
    const { mountContent } = useGraphComponent()
    handles.push(mountContent(contentComponent, contentProps))
    handles.push(mountContent(contentComponent, contentProps))
    for (const handle of handles) {
      document.body.append(handle.element)
    }
    return () => h('span', 'mounted content consumer')
  },
})

window.__vueTestBridge.mountContent = {
  get handles(): MountedContent[] {
    return handles
  },
}
</script>

<template>
  <main>
    <GraphComponentProvider v-if="providerVisible">
      <div style="width: 640px; height: 480px"><GraphView /></div>
      <component :is="consumer" />
    </GraphComponentProvider>
    <button type="button" @click="contentProps.message = 'after'">Update content</button>
    <button type="button" @click="handles[0]?.dispose()">Dispose first content</button>
    <button type="button" @click="providerVisible = false">Unmount graph owner</button>
  </main>
</template>
