<script setup lang="ts">
import { computed, type PropType } from 'vue'
import { type INode } from '@yfiles/yfiles'
import type { StyleState } from './StyleStateExample.vue'

const props = defineProps({
  node: { type: Object as PropType<INode>, required: true },
  tag: { type: null as unknown as PropType<unknown>, required: true },
  state: { type: Object as PropType<StyleState>, required: true },
})

const tagName = computed(() => (props.tag as { name?: string } | undefined)?.name ?? '')
const selected = computed(() => props.state?.selectedNodes.value.has(props.node!) ?? false)
</script>

<template>
  <div
    class="state-node"
    :class="{ selected }"
    :style="{ '--node-accent': state?.color.value ?? '#2878a8' }"
  >
    <span class="node-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <rect x="4" y="4" width="16" height="6" rx="2" />
        <rect x="4" y="14" width="16" height="6" rx="2" />
        <path d="M8 7h.01M8 17h.01" />
        <path d="M12 7h5M12 17h5" />
      </svg>
    </span>
    <span class="node-copy">
      <span class="node-meta">
        <span class="node-kind">NODE</span>
        <span class="accent-dot" aria-hidden="true"></span>
      </span>
      <strong>{{ tagName }}</strong>
    </span>
  </div>
</template>

<style scoped>
.state-node {
  position: relative;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  height: 100%;
  overflow: hidden;
  padding: 8px 10px;
  border: 1px solid #d9e5ec;
  border-radius: 14px;
  background: linear-gradient(
    145deg,
    color-mix(in srgb, var(--node-accent) 8%, #fff) 8%,
    #fff 100%
  );
  box-shadow:
    0 5px 14px rgb(22 50 79 / 12%),
    0 1px 2px rgb(22 50 79 / 7%);
  color: #16324f;
  transition:
    border-color 180ms ease,
    box-shadow 180ms ease,
    transform 180ms ease;
}

.state-node::before {
  position: absolute;
  inset: 0 auto 0 0;
  width: 4px;
  border-radius: 14px 0 0 14px;
  background: var(--node-accent);
  content: '';
}

.state-node.selected {
  border-color: #2cae91;
  box-shadow:
    0 0 0 3px rgb(46 198 168 / 20%),
    0 8px 18px rgb(22 50 79 / 16%);
  transform: translateY(-1px);
}

.node-icon {
  display: grid;
  flex: 0 0 32px;
  width: 32px;
  height: 32px;
  place-items: center;
  border: 1px solid #dfebf1;
  border-radius: 9px;
  background: color-mix(in srgb, var(--node-accent) 14%, #fff);
}

svg {
  width: 20px;
  height: 20px;
  stroke: #39738e;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.5;
}

.node-copy {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.node-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}

.node-kind {
  overflow: hidden;
  color: #71889a;
  font-size: 8px;
  font-weight: 800;
  letter-spacing: 0.09em;
  line-height: 1;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.accent-dot {
  flex: 0 0 6px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--node-accent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--node-accent) 18%, transparent);
}

strong {
  overflow: hidden;
  font-size: 13px;
  font-weight: 750;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .state-node {
    transition: none;
  }
}
</style>
