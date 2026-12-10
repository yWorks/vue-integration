<script setup lang="ts">
import type { INode, IRenderContext } from '@yfiles/yfiles'

/** Data displayed by a team-member card node. */
type CardData = { name: string; role: string; team: string }

/** Renders a team member's name, role, and team as a custom SVG card node. */
const props = defineProps<{
  /** The rendering context supplied by the node style. */
  context: IRenderContext
  /** The yFiles node whose layout determines the card dimensions. */
  node: INode
  /** The data attached to the node, or an arbitrary value. */
  tag: any
}>()

/** Returns the node tag when available, otherwise supplies default card content. */
const data = (): CardData =>
  (props.tag as CardData | undefined) ?? {
    name: 'Team member',
    role: 'Contributor',
    team: 'Team',
  }
</script>

<template>
  <g style="user-select: none">
    <rect
      :width="node.layout.width"
      :height="node.layout.height"
      rx="12"
      fill="#fff"
      stroke="#cbd8e5"
    />
    <rect :width="node.layout.width" height="10" rx="12" fill="#2878a8" />
    <rect y="6" :width="node.layout.width" height="4" fill="#2878a8" />
    <circle cx="30" cy="40" r="18" fill="#d9edf7" />
    <text
      x="30"
      y="40"
      text-anchor="middle"
      dominant-baseline="central"
      fill="#16324f"
      font-size="14"
      font-weight="700"
      font-family="sans-serif"
    >
      {{ data().name.charAt(0) }}
    </text>
    <text x="58" y="36" fill="#16324f" font-size="13" font-weight="700" font-family="sans-serif">
      {{ data().name }}
    </text>
    <text x="58" y="56" fill="#557087" font-size="10" font-family="sans-serif">
      {{ data().role }}
    </text>
    <text x="16" y="82" fill="#2878a8" font-size="10" font-weight="600" font-family="sans-serif">
      {{ data().team }} team
    </text>
  </g>
</template>
