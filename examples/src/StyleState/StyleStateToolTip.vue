<script setup lang="ts">
import { INode, type IModelItem } from '@yfiles/yfiles'
import { computed, type PropType, toRaw } from 'vue'
import { StyleState } from './StyleStateExample.vue'

const props = defineProps({
  item: { type: Object as PropType<IModelItem | null>, default: null },
  state: { type: Object as PropType<StyleState>, default: undefined },
})

let tag = computed(() => props.item?.tag as { name?: string } | string | undefined)
let title = computed(() =>
  typeof tag.value === 'string' ? tag.value : (tag?.value?.name ?? 'Graph item'),
)
let trafficPercent = computed(() => Math.round((props.state?.metric.value ?? 0) * 100))
let selected = computed(() => {
  const item = toRaw(props.item)
  return item instanceof INode && (props.state?.selectedNodes.value.has(item) ?? false)
})
</script>

<template>
  <div class="state-tooltip">
    <strong>{{ title }}</strong>
    <span>{{ selected ? 'Selected node' : 'Click to select' }}</span>
    <div class="traffic-meter" aria-label="Current traffic">
      <div
        class="traffic-meter-fill"
        :style="{
          width: `${trafficPercent}%`,
          backgroundColor: state?.color.value ?? '#2878a8',
        }"
      />
    </div>
    <small>Live traffic: {{ trafficPercent }}%</small>
  </div>
</template>

<style scoped>
.state-tooltip {
  display: grid;
  min-width: 150px;
  gap: 5px;
  padding: 9px 11px;
  border: 1px solid #c6d5df;
  border-radius: 7px;
  color: #16324f;
  background: white;
  box-shadow: 0 5px 14px rgb(22 50 79 / 16%);
}

span,
small {
  color: #557087;
  font-size: 11px;
}

.traffic-meter {
  height: 5px;
  overflow: hidden;
  border-radius: 3px;
  background: #e8eef2;
}

.traffic-meter-fill {
  height: 100%;
  border-radius: inherit;
  transition:
    width 300ms ease,
    background-color 180ms ease;
}
</style>
