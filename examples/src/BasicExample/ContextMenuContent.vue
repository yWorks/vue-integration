<script setup lang="ts">
import type { ContextMenuInputMode, IModelItem } from '@yfiles/yfiles'

type ContextMenuProps = {
  accent?: string
  item?: IModelItem | null
  contextMenuInputMode?: ContextMenuInputMode | null
}

const props = withDefaults(defineProps<ContextMenuProps>(), {
  accent: '#fff',
  item: null,
  contextMenuInputMode: null,
})

function showContextMenuAlert(
  item: IModelItem | null,
  contextMenuInputMode: ContextMenuInputMode | null,
): void {
  alert(`Context menu action clicked for ${item?.tag ?? 'Graph Background'}`)
  contextMenuInputMode?.closeMenu()
}
</script>

<template>
  <div class="floating-card context-card" style="border-color: v-bind(accent)">
    <strong>{{ item?.tag ?? 'Graph Background' }}</strong>
    <button type="button" @click="showContextMenuAlert(item, contextMenuInputMode)">Inspect</button>
  </div>
</template>

<style scoped>
.floating-card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 11px 14px;
  border: 2px solid;
  border-radius: 9px;
  background: white;
  box-shadow: 0 8px 22px rgba(22, 50, 79, 0.18);
  color: #16324f;
}
</style>
