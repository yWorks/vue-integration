<script setup lang="ts">
import { INode } from '@yfiles/yfiles'

defineProps<{ node: INode | null }>()
</script>

<template>
  <aside :class="node ? 'details' : 'details empty'">
    <span class="eyebrow">{{ node ? 'Selected Node' : 'Selection' }}</span>
    <template v-if="node">
      <h2>{{ node.tag?.name }}</h2>
      <p>{{ node.tag?.description }}</p>
      <dl>
        <dt>Position</dt>
        <dd>{{ node.layout.x.toFixed(0) }}, {{ node.layout.y.toFixed(0) }}</dd>
        <dt>Labels</dt>
        <dd>{{ node.labels.size }}</dd>
      </dl>
    </template>
    <template v-else>
      <h2>Select a node</h2>
      <p>Click a node in the graph to inspect its details here.</p>
    </template>
  </aside>
</template>

<style scoped>
.details {
  padding: 28px 22px;
  border-left: 1px solid #d5e1e8;
  background: #f8fbfc;
}
.details h2 {
  margin: 7px 0 8px;
  font-size: 22px;
}
.details p {
  color: #557087;
  font-size: 14px;
  line-height: 1.5;
}
.details dl {
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid #d5e1e8;
}
.details dt {
  margin-top: 13px;
  color: #6d8393;
  font-size: 12px;
}
.details dd {
  margin: 3px 0 0;
  font-weight: 700;
}
.empty {
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.empty h2 {
  font-size: 19px;
}
</style>
