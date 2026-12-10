import { createApp, type Component } from 'vue'
import '../../../examples/src/license.ts'
import './test-bridge.ts'
import AttachmentOrderScenario from './attachment-order-scenario.vue'
import ComponentStylesScenario from './component-styles-scenario.vue'
import GraphOverviewScenario from './graph-overview-scenario.vue'
import GraphViewScenario from './graph-view-scenario.vue'
import MountContentScenario from './mount-content-scenario.vue'
import OverlaysScenario from './overlays-scenario.vue'
import ProviderRemountScenario from './provider-remount-scenario.vue'
import SvgTextScenario from './svg-text-scenario.vue'
import './app.css'

const scenarios: Record<string, Component> = {
  'attachment-order': AttachmentOrderScenario,
  'component-styles': ComponentStylesScenario,
  'graph-overview': GraphOverviewScenario,
  'graph-view': GraphViewScenario,
  'mount-content': MountContentScenario,
  overlays: OverlaysScenario,
  'provider-remount': ProviderRemountScenario,
  'svg-text': SvgTextScenario,
}

window.__vueTestBridge = {}
const scenario = new URLSearchParams(location.search).get('scenario') ?? 'graph-view'
createApp(scenarios[scenario] ?? GraphViewScenario).mount('#app')
