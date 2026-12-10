<script setup lang="ts">
import type { IModelItem } from '@yfiles/yfiles'
import { computed, type PropType } from 'vue'
import type { ComponentNodeData } from './orgChartData.ts'
import type { ComponentNodeState } from './VuetifyOrgChartExample.vue'

const props = defineProps({
  item: { type: Object as PropType<IModelItem | null>, default: null },
  state: { type: Object as PropType<ComponentNodeState>, default: undefined },
})

const data = computed(() => props.item?.tag as ComponentNodeData | undefined)
const isDarkMode = computed(() => props.state?.isDarkMode.value ?? false)
</script>

<template>
  <div v-if="data" class="org-chart-tooltip" :class="{ 'org-chart-tooltip-dark': isDarkMode }">
    <div class="org-chart-tooltip-heading">
      <span class="org-chart-tooltip-dot" :style="{ backgroundColor: data.color }" />
      <strong>{{ data.name }}</strong>
    </div>
    <span>{{ data.role }}</span>
    <small>{{ data.team }} · {{ data.location }} · {{ data.status }}</small>
  </div>
</template>

<style>
.org-chart-tooltip {
  display: grid;
  min-width: 170px;
  gap: 4px;
  padding: 10px 12px;
  border: 1px solid #d5e1e8;
  border-radius: 9px;
  color: #16324f;
  background: #fff;
  box-shadow: 0 8px 20px rgb(22 50 79 / 18%);
  font-size: 11px;
}

.org-chart-tooltip-heading {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
}

.org-chart-tooltip-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.org-chart-tooltip small {
  color: #557087;
  font-size: 10px;
  text-transform: capitalize;
}

.org-chart-tooltip-dark {
  border-color: #395367;
  color: #f2f6fa;
  background: #192836;
}

.org-chart-tooltip-dark small {
  color: #b8d6e5;
}
</style>
