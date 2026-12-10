import { test, expect } from './fixtures'

test('public entry exports the supported Vue API', async ({ page }) => {
  await page.goto('/')
  const entryPath = new URL('../../index.ts', import.meta.url).pathname.replace(/^\/+/, '')
  const exports = await page.evaluate(async (path) => {
    const publicApi = await import(/* @vite-ignore */ `/@fs/${path}`)
    return Object.keys(publicApi).sort()
  }, entryPath)

  expect(exports).toEqual([
    'ContextMenu',
    'GraphComponentProvider',
    'GraphOverview',
    'GraphView',
    'HtmlComponentLabelStyle',
    'HtmlComponentNodeStyle',
    'SvgComponentLabelStyle',
    'SvgComponentNodeStyle',
    'SvgText',
    'ToolTip',
    'useGraphComponent',
  ])
})
