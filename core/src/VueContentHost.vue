<script setup lang="ts">
import { inject } from 'vue'
import { yFilesContextKey } from './context'

const context = inject(yFilesContextKey)
if (!context) {
  throw new Error('VueContentHost must be rendered inside a graph component provider.')
}
</script>

<template>
  <Teleport v-for="content in context.mountedContents.value" :key="content.id" :to="content.target">
    <component :is="content.component" v-bind="content.getProps()" />
  </Teleport>
</template>
