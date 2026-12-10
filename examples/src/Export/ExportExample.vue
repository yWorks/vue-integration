<script setup lang="ts">
import { type GraphComponent, GraphEditorInputMode, Point, Size, SvgExport } from '@yfiles/yfiles'
import { GraphView, type GraphViewInstance, SvgComponentNodeStyle } from '@yfiles/vue-integration'
import { ref } from 'vue'
import CardNode from './CardNode.vue'

type CardData = { name: string; role: string; team: string }

const graphViewRef = ref<GraphViewInstance | null>(null)

/** Demonstrates printing and exporting a graph with custom SVG card node styles. */
function initializeGraph(graphComponent: GraphComponent): void {
  const graph = graphComponent.graph
  graph.nodeDefaults.style = new SvgComponentNodeStyle<CardData>({ component: CardNode })
  graph.nodeDefaults.size = new Size(190, 92)

  const first = graph.createNodeAt({
    location: new Point(0, 0),
    tag: {
      name: 'Avery Chen',
      role: 'Product Designer',
      team: 'Experience',
    },
  })
  const second = graph.createNodeAt({
    location: new Point(250, 140),
    tag: {
      name: 'Jordan Lee',
      role: 'Software Engineer',
      team: 'Platform',
    },
  })
  const third = graph.createNodeAt({
    location: new Point(250, -140),
    tag: {
      name: 'Morgan Patel',
      role: 'Data Scientist',
      team: 'Insights',
    },
  })
  graph.createEdge(first, second)
  graph.createEdge(first, third)

  graphComponent.inputMode = new GraphEditorInputMode()
  void graphComponent.fitGraphBounds()
}

function currentGraph(): GraphComponent | undefined {
  return graphViewRef.value?.graphComponent
}

/** Starts a browser download for the supplied blob. */
function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

/** Exports the current graph as an SVG file. */
async function exportSvg(): Promise<void> {
  const component = currentGraph()
  if (!component) return
  const svg = await new SvgExport(component.viewport).exportSvgAsync(component)
  download(new Blob([SvgExport.exportSvgString(svg)], { type: 'image/svg+xml' }), 'team-cards.svg')
}

/** Exports the current graph as a PNG file by rasterizing its SVG export. */
async function exportPng(): Promise<void> {
  const component = currentGraph()
  if (!component) return
  const svg = await new SvgExport(component.viewport).exportSvgAsync(component)
  const text = SvgExport.exportSvgString(svg)
  const image = new Image()
  const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }))
  image.onload = (): void => {
    const canvas = document.createElement('canvas')
    canvas.width = svg.viewBox.baseVal.width
    canvas.height = svg.viewBox.baseVal.height
    canvas.getContext('2d')?.drawImage(image, 0, 0)
    URL.revokeObjectURL(url)
    canvas.toBlob((blob) => blob && download(blob, 'team-cards.png'), 'image/png')
  }
  image.onerror = (): void => URL.revokeObjectURL(url)
  image.src = url
}

/** Opens a print window containing the current graph as an inline SVG. */
async function printGraph(): Promise<void> {
  const component = currentGraph()
  if (!component) return
  const exporter = new SvgExport({
    inlineSvgImages: true,
    worldBounds: component.contentBounds,
    encodeImagesBase64: true,
    zoom: 1,
    scale: 1,
  })
  const svg = await exporter.exportSvgAsync(component)
  const printWindow = window.open('', '_blank')
  if (!printWindow) return
  printWindow.document.body.style.margin = '0'
  printWindow.document.body.innerHTML = SvgExport.exportSvgString(svg)
  printWindow.requestAnimationFrame(() => printWindow.print())
}
</script>

<template>
  <div class="example-actions">
    <button @click="printGraph">Print</button>
    <button @click="exportSvg">Export SVG</button>
    <button @click="exportPng">Export PNG</button>
    <span class="hint">The custom SVG cards are preserved in each export.</span>
  </div>
  <GraphView ref="graphViewRef" class="graph-frame" @ready="initializeGraph" />
</template>
