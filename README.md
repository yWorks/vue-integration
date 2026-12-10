# yFiles Vue Integration

[![npm version](https://img.shields.io/npm/v/%40yfiles%2Fvue-integration)](https://www.npmjs.com/package/@yfiles/vue-integration)

<img src="core/images/hero-image_yfiles-vue-integration.png" alt="Welcome yFiles Vue Integration" width="100%" />

**yFiles Vue Integration** provides idiomatic Vue components and composables for integrating [yFiles for HTML](https://www.yworks.com/products/yfiles-for-html) into Vue applications.

- **Graph canvas and overview:** Embed graph views and interactive minimaps.
- **Vue node and label visuals:** Render graph nodes and labels with SVG or HTML Vue components.
- **Reactive visual updates:** Keep Vue-rendered visuals in sync with changing state.
- **Graph access and lifecycle hooks:** Share and access a graph component or respond to its attachment lifecycle.
- **Interactive overlays:** Add Vue-based tooltips and context menus.

The integration package complements rather than replaces the [yFiles](https://www.yworks.com/products/yfiles-for-html) library: graph models, editing interactions, automated layouts, and low-level diagram customization are powered by [yFiles](https://www.yworks.com/products/yfiles-for-html).

## Workspace packages

This npm workspace contains the reusable library and its Vite demonstration app:

- **[`core/`](./core) — [`@yfiles/vue-integration`](https://www.npmjs.com/package/@yfiles/vue-integration):** The reusable library package published to npm. Its public entry point is `core/index.ts`.
- **[`examples/`](./examples):** An interactive Vite application with demos including a graph editor, org charts, popovers, minimaps, network telemetry, tooltips, and context menus.

## Requirements

- yFiles for HTML 3.1 or later
- Vue 3 or later

## Quick start

Install the integration package in your Vue project:

```bash
npm install @yfiles/vue-integration
```

You need `@yfiles/yfiles` and a yFiles license. If you have not installed yFiles yet, download yFiles for HTML using the `yfiles-dev-suite`:

```bash
npx -y yfiles-dev-suite install-yfiles
```

>The `install-yfiles` command adds your `license.json` and a `license.ts` file with the following content into your `./src` folder. If you did not use it, make sure to set it up on your own before creating any yFiles component:
>
>`src/license.ts`:
>```ts
>import { License } from '@yfiles/yfiles'
>import licenseData from './license.json'
>
>License.value = licenseData
>```

Render a graph view and initialize its graph component:

```vue
<script setup lang="ts">
import { GraphView } from '@yfiles/vue-integration'
import '@yfiles/vue-integration/style.css'
import type { GraphComponent } from '@yfiles/yfiles'
import './license'

function initialize(graphComponent: GraphComponent): void {
  const graph = graphComponent.graph
  const node1 = graph.createNode({ layout: [0, 0, 100, 50] })
  const node2 = graph.createNode({ layout: [150, 100, 100, 50] })
  graph.createEdge(node1, node2)
  graphComponent.fitGraphBounds()
}
</script>

<template>
  <div style="width: 100vw; height: 100vh;">
    <GraphView @ready="initialize" />
  </div>
</template>
```

## Documentation

For detailed component and composable documentation, see the [core package README](./core/README.md) and the [yFiles Vue Integration documentation](https://docs.yfiles.com/vue-integration/).

## AI-supported development

Build yFiles applications using the [yFiles MCP Server](https://docs.yworks.com/yfileshtml/dguide/yfiles-mcp-server/) with its `vue` add-on alongside your preferred AI agent.

Use it to scaffold Vue projects with yFiles, implement specific features, and ask questions about both the yFiles API and its use with Vue.

The yFiles MCP server is queried via the `yfiles-dev-suite`. To include the Vue integration when querying the MCP server, register the matching suite addon with:

```bash
npx yfiles-dev-suite@latest set-mcp-addons vue
```

## Examples

Explore the [examples app](./examples) to see graph editing, custom styles, Vue popovers and detail panels, and other practical use cases.

## Licensing

All owners of a valid software license for [yFiles for HTML](https://www.yfiles.com/the-yfiles-sdk/web/yfiles-for-html) are allowed to use these sources as the basis for their own yFiles for HTML powered applications.

Use of such programs is governed by the rights and conditions as set out in the [yFiles for HTML license agreement](https://www.yworks.com/products/yfiles-for-html/sla).

You can evaluate yFiles for 60 days free of charge on [my.yworks.com](https://my.yworks.com/).

For more information, see the [`LICENSE`](./core/LICENSE) file.

## Learn more

Explore the possibilities of visualizing diagrams with
[yFiles](https://www.yworks.com/products/yfiles-for-html), the powerful and versatile diagramming
SDK. For further information about yFiles for HTML and our company, please visit
[yFiles.com](https://www.yfiles.com/).

For support or feedback, reach out to the [yWorks support team](https://www.yworks.com/support).

Happy diagramming!
