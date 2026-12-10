<script setup lang="ts">
import type { INode } from '@yfiles/yfiles'

defineProps<{
  item: INode
  state: string
  close: () => void
}>()
</script>

<template>
  <div class="popover-card" :style="{ borderColor: item.tag?.color ?? '#2878a8' }">
    <strong>{{ item.tag?.name ?? 'Node' }}</strong>
    <span>{{ item.tag?.description ?? 'A yFiles graph node' }}</span>
    <small>Popover State: {{ state }}</small>
    <small>Position: {{ item.layout.x.toFixed(0) }}, {{ item.layout.y.toFixed(0) }}</small>
    <button type="button" @click="close">Close</button>
  </div>
</template>

<style scoped>
.popover-card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 11px 14px;
  border: 2px solid;
  border-radius: 9px;
  color: #16324f;
  background: white;
  box-shadow: 0 8px 22px rgb(22 50 79 / 18%);
}

.popover-card span,
.popover-card small {
  color: #557087;
  font-size: 12px;
}

.popover-card button {
  margin-top: 5px;
  padding: 6px 9px;
  font-size: 12px;
}
</style>
