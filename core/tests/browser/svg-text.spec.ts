import { test, expect } from './fixtures'

test('renders SVG attributes and reacts to clipping, content, and visibility changes', async ({
  page,
}) => {
  await page.goto('/?scenario=svg-text')
  const group = page.locator('[data-testid="svg-text-primary"] > g')
  const text = page.locator('[data-testid="svg-text-primary"] text')

  await expect(text).toHaveText('First label')
  await expect(group).toHaveAttribute('transform', 'rotate(2)')
  await expect(text).toHaveAttribute('fill', '#123456')
  await expect(text).toHaveAttribute('opacity', '0.75')
  await expect(text).toHaveAttribute('text-anchor', 'middle')
  await expect(text).toHaveAttribute('clip-path')

  await page.evaluate(() => window.__vueTestBridge.svgText.setClip(false))
  await expect(text).not.toHaveAttribute('clip-path')

  await page.evaluate(() => window.__vueTestBridge.svgText.setContent('Updated label'))
  await expect(text).toHaveText('Updated label')

  await page.evaluate(() => window.__vueTestBridge.svgText.setVisible(false))
  await expect(text).toHaveCount(0)
  await page.evaluate(() => window.__vueTestBridge.svgText.setVisible(true))
  await expect(text).toHaveText('Updated label')
})

test('defaults visibility to true and preserves Boolean prop behavior', async ({ page }) => {
  await page.goto('/?scenario=svg-text')

  await expect(page.locator('[data-testid="svg-text-default-visible"] text')).toHaveText(
    'Default visible label',
  )
  await expect(page.locator('[data-testid="svg-text-boolean-visible"] text')).toHaveText(
    'Boolean visible label',
  )
  await expect(page.locator('[data-testid="svg-text-hidden"] text')).toHaveCount(0)
})
