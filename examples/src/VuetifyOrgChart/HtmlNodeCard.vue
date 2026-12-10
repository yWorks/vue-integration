<script setup lang="ts">
import { type INode, type IRenderContext } from '@yfiles/yfiles'
import { computed, type PropType } from 'vue'
import { VAvatar, VBadge, VCard, VChip } from 'vuetify/components'
import type { ComponentNodeData } from './orgChartData.ts'
import type { ComponentNodeState } from './VuetifyOrgChartExample.vue'

const props = defineProps({
  node: { type: Object as PropType<INode>, required: true },
  context: { type: Object as PropType<IRenderContext>, required: true },
  tag: { type: null as unknown as PropType<unknown>, required: true },
  state: { type: Object as PropType<ComponentNodeState>, required: true },
})
const isDarkMode = computed(() => props.state?.isDarkMode.value)
const selected = computed(() => props.state?.selected.value.has(props.node!) ?? false)
const data = computed(() => props.tag as ComponentNodeData)
</script>

<template>
  <v-card
    class="vue-node-card"
    :class="{
      'vue-node-card-selected': selected,
      'vue-node-card-dark': isDarkMode,
    }"
    :theme="isDarkMode ? 'dark' : 'light'"
    :elevation="selected ? 8 : 2"
    rounded="lg"
  >
    <div class="vue-node-card-heading">
      <v-badge
        :color="data.status === 'online' ? '#36ad72' : '#e3a33b'"
        dot
        location="bottom end"
        offset-x="2"
        offset-y="2"
        :title="data.status"
      >
        <v-avatar
          size="38"
          class="vue-node-card-avatar font-weight-bold"
          :style="{ backgroundColor: data.color, color: '#16324f' }"
        >
          {{ data.initials }}
        </v-avatar>
      </v-badge>
      <div class="vue-node-card-copy">
        <strong class="text-truncate">{{ data.name }}</strong>
        <span class="text-truncate">{{ data.role }}</span>
      </div>
    </div>
    <div class="vue-node-card-details">
      <v-chip
        size="small"
        density="compact"
        variant="tonal"
        :color="selected ? 'primary' : undefined"
        class="vue-node-card-chip font-weight-bold"
      >
        {{ data.team }}
      </v-chip>
      <span class="vue-node-card-location text-truncate">{{ data.location }}</span>
    </div>
  </v-card>
</template>

<style scoped>
.vue-node-card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 9px;
  width: 100%;
  height: 100%;
  padding: 10px 12px;
  overflow: visible;
  border: 2px solid transparent;
  color: #16324f;
  background: #fff;
  font-size: 12px;
  user-select: none;
}

.vue-node-card-selected {
  border-color: #2878a8;
}

.vue-node-card.vue-node-card-dark {
  color: #f2f6fa;
  background: #192836;
  border: 1px solid #f2f6fa;
}

.vue-node-card-dark.vue-node-card-selected {
  border-color: #7dc5ed;
}

.vue-node-card-heading {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.vue-node-card-avatar {
  font-size: 13px;
  letter-spacing: 0.04em;
}

.vue-node-card-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.vue-node-card-copy strong {
  font-size: 13px;
  line-height: 1.2;
}

.vue-node-card-copy span {
  font-size: 11px;
  line-height: 1.2;
  color: #557087;
}

.vue-node-card-dark .vue-node-card-copy span,
.vue-node-card-dark .vue-node-card-location {
  color: #b8d6e5;
}

.vue-node-card-details {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.vue-node-card-location {
  color: #557087;
  font-size: 11px;
}

.vue-node-card-chip {
  max-width: 105px;
  flex: 0 1 auto;
}

.vue-node-card-chip :deep(.v-chip__content) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
