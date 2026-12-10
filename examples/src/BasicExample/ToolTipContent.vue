<script setup lang="ts">
import { IModelItem } from '@yfiles/yfiles'

interface ToolTipProps {
  accent?: string
  item?: IModelItem | null
}

const props = withDefaults(defineProps<ToolTipProps>(), {
  accent: '#fff',
  item: null,
})
</script>

<template>
  <div class="tooltip-content" :style="{ borderColor: props.accent }">
    <strong>{{ item?.tag ?? 'Graph item' }}</strong>
    <span>Hover information</span>
  </div>
</template>
