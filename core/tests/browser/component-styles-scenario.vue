<script setup lang="ts">
import {
  GraphComponent,
  HtmlVisual,
  LabelStyleBase,
  Rect,
  Size,
  SvgVisual,
  type ILabel,
  type INode,
} from '@yfiles/yfiles'
import {
  defineComponent,
  h,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  type PropType,
} from 'vue'
import {
  HtmlComponentLabelStyle,
  HtmlComponentNodeStyle,
  SvgComponentLabelStyle,
  SvgComponentNodeStyle,
} from '../../index.ts'

const NodeContent = defineComponent({
  props: {
    node: { type: Object as PropType<INode>, required: true },
    zoom: { type: Number, required: true },
    tag: { type: Object as PropType<{ title: string }>, required: true },
    state: { type: Object as PropType<{ caption: string }>, required: true },
  },
  setup(props) {
    return () =>
      h(
        'div',
        { 'data-testid': 'node-content' },
        `${props.state.caption}:${props.tag.title}:${props.node.layout.width}x${props.node.layout.height}`,
      )
  },
})

const SvgNodeContent = defineComponent({
  props: {
    node: { type: Object as PropType<INode>, required: true },
    zoom: { type: Number, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    tag: { type: Object as PropType<{ title: string }>, required: true },
  },
  setup(props) {
    return () => h('text', { 'data-testid': 'svg-node-content' }, props.tag.title)
  },
})

const LabelContent = defineComponent({
  props: {
    label: { type: Object as PropType<ILabel>, required: true },
    zoom: { type: Number, required: true },
    tag: { type: Object as PropType<{ title: string }>, required: true },
    state: { type: Object as PropType<{ caption: string }>, required: true },
  },
  setup(props) {
    return () =>
      h(
        'div',
        { 'data-testid': 'label-content' },
        `${props.state.caption}:${props.label.text}:${props.tag.title}:${props.label.layout.width}x${props.label.layout.height}`,
      )
  },
})

const SvgLabelContent = defineComponent({
  props: {
    label: { type: Object as PropType<ILabel>, required: true },
    zoom: { type: Number, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    tag: { type: Object as PropType<{ title: string }>, required: true },
  },
  setup(props) {
    return () => h('text', { 'data-testid': 'svg-label-content' }, props.tag.title)
  },
})

const ready = ref(false)
const nodeHtmlState = reactive({ caption: 'node renderer' })
const nodeSvgState = reactive({ caption: 'svg node renderer' })
const labelHtmlState = reactive({ caption: 'label renderer' })
const layoutTransformCalls = ref(0)
let lastLayoutTransformElement: Element | null = null
const originalCreateLayoutTransform = LabelStyleBase.createLayoutTransform
const fixtures: Record<string, any> = {}
let preferredLabelSize = { width: 0, height: 0 }

LabelStyleBase.createLayoutTransform = (() => ({
  applyTo(element: Element): void {
    layoutTransformCalls.value++
    lastLayoutTransformElement = element
    element.setAttribute('data-layout-transform', 'applied')
  },
})) as unknown as typeof LabelStyleBase.createLayoutTransform

function createNodeFixture(kind: 'html' | 'svg', state: { caption: string }): any {
  const graphComponent = new GraphComponent()
  const graph = graphComponent.graph
  const style =
    kind === 'html'
      ? new HtmlComponentNodeStyle<{ title: string }, { state: typeof state }>({
          component: NodeContent,
          props: { state },
        })
      : new SvgComponentNodeStyle<{ title: string }>({ component: SvgNodeContent })
  const node = graph.createNode(new Rect(10, 20, 100, 50), style, { title: `initial ${kind} node` })
  const renderContext = graphComponent.createRenderContext()
  const visualCreator = style.renderer.getVisualCreator(node, style)
  const visual = visualCreator.createVisual(renderContext)
  if (!visual) {
    throw new Error(`Expected the ${kind} component node style to create a visual.`)
  }
  const element =
    kind === 'html' ? (visual as HtmlVisual).element : (visual as SvgVisual).svgElement
  document.querySelector(`[data-testid="node-${kind}-stage"]`)?.append(element)
  fixtures[`node-${kind}`] = {
    graphComponent,
    graph,
    node,
    state,
    renderContext,
    visualCreator,
    visual,
    element,
  }
}

function createLabelFixture(kind: 'html' | 'svg', state?: { caption: string }): void {
  const graphComponent = new GraphComponent()
  const graph = graphComponent.graph
  const style =
    kind === 'html'
      ? new HtmlComponentLabelStyle<{ title: string }, { state: typeof labelHtmlState }>({
          component: LabelContent,
          props: { state: labelHtmlState },
          size: [120, 36],
        })
      : new SvgComponentLabelStyle<{ title: string }>({
          component: SvgLabelContent,
          size: [120, 36],
        })
  const node = graph.createNode(new Rect(10, 20, 100, 50))
  const label = graph.addLabel(node, 'initial label', undefined, style, new Size(120, 36), {
    title: `initial ${kind} label`,
  })
  const renderContext = graphComponent.createRenderContext()
  const visualCreator = style.renderer.getVisualCreator(label, style)
  const visual = visualCreator.createVisual(renderContext)
  if (!visual) {
    throw new Error(`Expected the ${kind} component label style to create a visual.`)
  }
  const element =
    kind === 'html' ? (visual as HtmlVisual).element : (visual as SvgVisual).svgElement
  document.querySelector(`[data-testid="label-${kind}-stage"]`)?.append(element)
  fixtures[`label-${kind}`] = {
    graphComponent,
    graph,
    label,
    state,
    style,
    renderContext,
    visualCreator,
    visual,
    element,
  }
  if (kind === 'html') {
    const preferredSize = style.renderer.getPreferredSize(label, style)
    preferredLabelSize = { width: preferredSize.width, height: preferredSize.height }
  }
}

function updateNode(kind: 'html' | 'svg'): void {
  const fixture = fixtures[`node-${kind}`]
  fixture.state.caption = `updated ${kind} renderer`
  const layout = kind === 'html' ? new Rect(10, 20, 140, 70) : new Rect(30, 40, 100, 50)
  fixture.graph.setNodeLayout(fixture.node, layout)
  fixture.node.tag = { title: `updated ${kind} node` }
  fixture.visualCreator.updateVisual(fixture.renderContext, fixture.visual)
}

function updateLabel(kind: 'html' | 'svg'): void {
  const fixture = fixtures[`label-${kind}`]
  if (fixture.state) {
    fixture.state.caption = 'updated label renderer'
    fixture.graph.setLabelText(fixture.label, 'updated label')
    fixture.graph.setLabelPreferredSize(fixture.label, new Size(160, 40))
  }
  fixture.label.tag = { title: `updated ${kind} label` }
  fixture.visualCreator.updateVisual(fixture.renderContext, fixture.visual)
}

async function disposeVisual(kind: 'html' | 'svg', type: 'node' | 'label'): Promise<void> {
  const fixture = fixtures[`${type}-${kind}`]
  fixture.renderContext.childVisualRemoved(fixture.visual)
  await nextTick()
  fixture.graphComponent.cleanUp()
}

onMounted(async () => {
  createNodeFixture('html', nodeHtmlState)
  createNodeFixture('svg', nodeSvgState)
  createLabelFixture('html', labelHtmlState)
  createLabelFixture('svg')
  await nextTick()
  ready.value = true
})

onUnmounted(() => {
  LabelStyleBase.createLayoutTransform = originalCreateLayoutTransform
  for (const fixture of Object.values(fixtures)) {
    fixture.graphComponent.cleanUp()
  }
})

window.__vueTestBridge.styles = {
  updateNode,
  updateLabel,
  disposeVisual,
  get layoutTransformCalls(): number {
    return layoutTransformCalls.value
  },
  get lastLayoutTransformElement(): Element | null {
    return lastLayoutTransformElement
  },
  get preferredLabelSize(): { width: number; height: number } {
    return preferredLabelSize
  },
}
</script>

<template>
  <main>
    <output data-testid="styles-ready">{{ ready }}</output>
    <section>
      <div data-testid="node-html-stage" style="position: relative; width: 500px; height: 160px" />
      <button type="button" @click="updateNode('html')">Update HTML node</button>
      <button type="button" @click="disposeVisual('html', 'node')">Dispose HTML node</button>
      <div data-testid="node-svg-stage" style="position: relative; width: 500px; height: 160px" />
      <button type="button" @click="updateNode('svg')">Update SVG node</button>
      <button type="button" @click="disposeVisual('svg', 'node')">Dispose SVG node</button>
    </section>
    <section>
      <div data-testid="label-html-stage" style="position: relative; width: 500px; height: 160px" />
      <button type="button" @click="updateLabel('html')">Update HTML label</button>
      <button type="button" @click="disposeVisual('html', 'label')">Dispose HTML label</button>
      <div data-testid="label-svg-stage" style="position: relative; width: 500px; height: 160px" />
      <button type="button" @click="updateLabel('svg')">Update SVG label</button>
      <button type="button" @click="disposeVisual('svg', 'label')">Dispose SVG label</button>
    </section>
  </main>
</template>
