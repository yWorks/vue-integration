import { test, expect } from './fixtures'

test('passes node data to the HTML component renderer, updates it, and disposes it', async ({
  page,
}) => {
  await page.goto('/?scenario=component-styles')
  await expect(page.getByTestId('styles-ready')).toHaveText('true')
  const content = page.getByTestId('node-content')
  await expect(content).toHaveText('node renderer:initial html node:100x50')

  await page.getByRole('button', { name: 'Update HTML node' }).click()
  await expect(content).toHaveText('updated html renderer:updated html node:140x70')
  await page.getByRole('button', { name: 'Dispose HTML node' }).click()
  await expect(content).toHaveCount(0)
})

test('renders and updates SVG node content and translation in the browser', async ({ page }) => {
  await page.goto('/?scenario=component-styles')
  await expect(page.getByTestId('styles-ready')).toHaveText('true')
  const group = page.locator('[data-testid="node-svg-stage"] > g')
  expect(await group.evaluate((element) => element.namespaceURI)).toBe('http://www.w3.org/2000/svg')
  await expect(group).toHaveAttribute('transform', 'translate(10 20)')
  await expect(page.getByTestId('svg-node-content')).toHaveText('initial svg node')

  await page.getByRole('button', { name: 'Update SVG node' }).click()
  await expect(group).toHaveAttribute('transform', /^translate\(\s*30(?:\s*,\s*|\s+)40\s*\)$/)
  await expect(page.getByTestId('svg-node-content')).toHaveText('updated svg node')
  await page.getByRole('button', { name: 'Dispose SVG node' }).click()
  await expect(page.getByTestId('svg-node-content')).toHaveCount(0)
})

test('uses the configured HTML label preferred size and updates its Vue renderer', async ({
  page,
}) => {
  await page.goto('/?scenario=component-styles')
  await expect(page.getByTestId('styles-ready')).toHaveText('true')
  const preferredSize = await page.evaluate(() => window.__vueTestBridge.styles.preferredLabelSize)
  expect(preferredSize).toEqual({ width: 120, height: 36 })
  const content = page.getByTestId('label-content')
  await expect(content).toHaveText('label renderer:initial label:initial html label:120x36')

  await page.getByRole('button', { name: 'Update HTML label' }).click()
  await expect(content).toHaveText('updated label renderer:updated label:updated html label:160x40')
  await page.getByRole('button', { name: 'Dispose HTML label' }).click()
  await expect(content).toHaveCount(0)
})

test('renders and updates SVG label content through layout transforms', async ({ page }) => {
  await page.goto('/?scenario=component-styles')
  await expect(page.getByTestId('styles-ready')).toHaveText('true')
  const group = page.locator('[data-testid="label-svg-stage"] > g')
  expect(await group.evaluate((element) => element.namespaceURI)).toBe('http://www.w3.org/2000/svg')
  await expect(group).toHaveAttribute('data-layout-transform', 'applied')
  await expect(page.getByTestId('svg-label-content')).toHaveText('initial svg label')
  expect(await page.evaluate(() => window.__vueTestBridge.styles.layoutTransformCalls)).toBe(1)

  await page.getByRole('button', { name: 'Update SVG label' }).click()
  await expect(page.getByTestId('svg-label-content')).toHaveText('updated svg label')
  expect(await page.evaluate(() => window.__vueTestBridge.styles.layoutTransformCalls)).toBe(2)
  expect(
    await page.evaluate(
      () =>
        window.__vueTestBridge.styles.lastLayoutTransformElement ===
        document.querySelector('[data-testid="label-svg-stage"] > g'),
    ),
  ).toBe(true)
  await page.getByRole('button', { name: 'Dispose SVG label' }).click()
  await expect(page.getByTestId('svg-label-content')).toHaveCount(0)
})
