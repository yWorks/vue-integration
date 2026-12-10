<script lang="ts">
import type {
  ColorConvertible,
  FontStyleStringValues,
  TextDecorationsStringValues,
  TextWrappingStringValues,
} from '@yfiles/yfiles'

/** Props for {@link SvgText}, which renders wrapped text inside an SVG group. */
export type SvgTextProps = {
  /**
   * Horizontal position of the text group.
   *
   * @remarks
   * Defaults to `0`.
   */
  x?: number
  /**
   * Vertical position of the text group.
   *
   * @remarks
   * Defaults to `0`.
   */
  y?: number
  /**
   * Available text width.
   * @remarks
   * Unset means no width limit.
   * */
  width?: number
  /**
   * Available text height.
   * @remarks
   * Unset means no height limit.
   * */
  height?: number
  /**
   * Clip rendered text to the width and height bounds.
   *
   * @remarks
   * Defaults to `false`.
   */
  clip?: boolean
  /**
   * Horizontal text anchor: `'start'` places it at the left edge, `'center'` at the midpoint, and
   * `'end'` at the right edge.
   *
   * @remarks
   * Defaults to `'start'`.
   */
  horizontalAlignment?: 'start' | 'center' | 'end'
  /**
   * Requests top, center, or bottom placement of the measured text.
   *
   * @remarks
   * Defaults to `'top'`.
   *
   * Currently, the center and bottom offsets are computed from `width` rather than `height`.
   */
  verticalAlignment?: 'top' | 'center' | 'bottom'
  /** SVG fill color for the text. */
  fill?: ColorConvertible
  /**
   * Text content.
   *
   * @remarks
   * Values are converted to strings. Defaults to an empty string.
   */
  content?: string | number | boolean
  /** SVG opacity for the text. */
  opacity?: number
  /**
   * Whether to render the text.
   *
   * @remarks
   * Defaults to `true`.
   */
  visible?: boolean
  /**
   * yFiles text wrapping mode.
   *
   * @remarks
   * Defaults to `wrap-character-ellipsis`.
   */
  wrapping?: TextWrappingStringValues
  /** SVG transform applied to the outer text group. */
  transform?: string
  /** Font family used to measure and render the text. */
  fontFamily?: string
  /** Font size used to measure and render the text. */
  fontSize?: string | number
  /** Font weight used to measure and render the text. */
  fontWeight?: string
  /** Font style used to measure and render the text. */
  fontStyle?: FontStyleStringValues
  /** Text decoration used to measure and render the text. */
  textDecoration?: TextDecorationsStringValues
  /** Line spacing used to measure and render the text. */
  lineSpacing?: string | number
}

/**
 * Measures and renders text as native SVG using yFiles `TextRenderSupport`.
 *
 * @remarks
 * Use this component inside an SVG node or label visual. `width` and `height` constrain text
 * measurement and wrapping; an omitted bound is unlimited. The `clip` prop is off by default and
 * creates a clip path when enabled. Changes to text, bounds, font, wrapping, and visibility update
 * the rendered SVG text.
 *
 * The vertical center and bottom offsets currently use `width` as their basis; see
 * {@link SvgTextProps.verticalAlignment}.
 */
export default {}
</script>

<script setup lang="ts">
import {
  Font,
  FontStyle,
  Size,
  TextDecorations,
  TextRenderSupport,
  TextWrapping,
} from '@yfiles/yfiles'
import { computed, onMounted, ref, useId, watch } from 'vue'

const props = withDefaults(defineProps<SvgTextProps>(), { visible: true })

function addText(
  value: string | number | boolean,
  w: number | undefined,
  h: number | undefined,
  fontFamily: string | undefined,
  fontSize: string | number | undefined,
  fontWeight: string | undefined,
  fontStyle: FontStyleStringValues | undefined,
  textDecoration: TextDecorationsStringValues | undefined,
  lineSpacing: string | number | undefined,
  wrapping: TextWrappingStringValues | undefined,
  element: SVGTextElement | undefined,
): SVGTextElement | null {
  if (!element || element.nodeType !== Node.ELEMENT_NODE || element.nodeName !== 'text') {
    return null
  }

  const text = String(value)
  const fontSettings: {
    fontFamily?: string
    fontSize?: number
    fontWeight?: string
    fontStyle?: FontStyle
    textDecoration?: TextDecorations
    lineSpacing?: number
  } = {}
  if (typeof fontFamily !== 'undefined') {
    fontSettings.fontFamily = fontFamily
  }
  if (typeof fontSize !== 'undefined') {
    fontSettings.fontSize = Number(fontSize)
  }
  if (typeof fontStyle !== 'undefined') {
    fontSettings.fontStyle = FontStyle.from(fontStyle)
  }
  if (typeof fontWeight !== 'undefined') {
    fontSettings.fontWeight = fontWeight
  }
  if (typeof textDecoration !== 'undefined') {
    fontSettings.textDecoration = TextDecorations.from(textDecoration)
  }
  if (typeof lineSpacing !== 'undefined') {
    fontSettings.lineSpacing = Number(lineSpacing)
  }
  const font = new Font(fontSettings)
  const textWrapping =
    wrapping == null ? TextWrapping.WRAP_CHARACTER_ELLIPSIS : TextWrapping.from(wrapping)

  TextRenderSupport.addText(
    element,
    text,
    font,
    new Size(Number(w ?? Number.POSITIVE_INFINITY), Number(h ?? Number.POSITIVE_INFINITY)),
    textWrapping,
  )

  return element
}

const textElement = ref<SVGTextElement>()
const clipId = useId()
const dx = computed(() =>
  props.horizontalAlignment === 'end'
    ? Number(props.width)
    : props.horizontalAlignment === 'center'
      ? Number(props.width) * 0.5
      : 0,
)
const dy = computed(() =>
  props.verticalAlignment === 'bottom'
    ? Number(props.height)
    : props.verticalAlignment === 'center'
      ? Number(props.height) * 0.5
      : 0,
)
const anchor = computed(() =>
  props.horizontalAlignment === 'center'
    ? 'middle'
    : props.horizontalAlignment === 'end'
      ? 'end'
      : 'start'
)
const clipPathUrl = computed(() => (props.clip ? `url(#${clipId})` : undefined))

const updateText = (): void => {
  addText(
    props.content ?? '',
    props.width,
    props.height,
    props.fontFamily,
    props.fontSize,
    props.fontWeight,
    props.fontStyle,
    props.textDecoration,
    props.lineSpacing,
    props.wrapping,
    textElement.value,
  )
}

onMounted(updateText)
watch(
  () => [
    props.content,
    props.width,
    props.height,
    props.clip,
    props.fontFamily,
    props.fontSize,
    props.fontWeight,
    props.fontStyle,
    props.textDecoration,
    props.lineSpacing,
    props.wrapping,
    props.visible,
  ],
  updateText,
  { flush: 'post' },
)
</script>

<template>
  <g v-if="props.visible" :transform="props.transform">
    <g :transform="`translate(${props.x ?? 0} ${props.y ?? 0})`">
      <text
        ref="textElement"
        dy="1em"
        :transform="`translate(${dx} ${dy})`"
        :text-anchor="anchor"
        :fill="props.fill"
        :opacity="props.opacity"
        :clip-path="clipPathUrl"
      />
      <clipPath v-if="clipPathUrl" :id="clipId">
        <rect :width="props.width" :height="props.height" :x="-dx" />
      </clipPath>
    </g>
  </g>
  <g v-else />
</template>
