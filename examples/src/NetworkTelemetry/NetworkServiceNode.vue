<script setup lang="ts">
import type { INode, IRenderContext } from '@yfiles/yfiles'
import { computed, type Ref } from 'vue'
import type { Service } from './traffic-state.ts'

type ServiceNodeState = {
  selectedServiceId: Ref<string | null>
}

const props = defineProps<{
  node: INode
  context: IRenderContext
  tag: unknown
  state: ServiceNodeState
}>()

const service = computed(() => props.tag as Service)
const selected = computed(() => props.state.selectedServiceId.value === service.value.id)
</script>

<template>
  <div class="service-node-card" :class="{ selected }">
    <span class="service-node-accent" :style="{ backgroundColor: service.color ?? '#2878a8' }" />
    <span class="service-node-status" />
    <strong>{{ service.name }}</strong>
    <small>{{ service.description }}</small>
  </div>
</template>

<style scoped>
.service-node-card {
  box-sizing: border-box;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 100%;
  height: 100%;
  gap: 5px;
  padding: 10px 12px 10px 16px;
  overflow: hidden;
  border: 1px solid #cbdbe4;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 5px 12px rgb(22 50 79 / 14%);
  user-select: none;
}

.service-node-card.selected {
  outline: 3px solid #2ec6a8;
  outline-offset: 1px;
}

.service-node-accent {
  position: absolute;
  inset: 0 auto 0 0;
  width: 5px;
}

.service-node-status {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #4d9b88;
}

.service-node-card strong {
  padding-right: 10px;
  color: #16324f;
  font-size: 12px;
}

.service-node-card small {
  display: -webkit-box;
  overflow: hidden;
  color: #557087;
  font-size: 9px;
  line-height: 1.3;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
</style>
