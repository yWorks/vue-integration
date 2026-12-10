import { test, expect } from './fixtures'

test('mounts in the provided graph and removes its canvas on unmount', async ({ page }) => {
  await page.goto('/?scenario=graph-overview')
  await expect(page.locator('.yfiles-graph-overview')).toBeVisible()
  await expect
    .poll(() => page.evaluate(() => Boolean(window.__vueTestBridge.overview.graphOverview)))
    .toBe(true)

  const overviewIsHosted = await page.evaluate(() => {
    const overview = window.__vueTestBridge.overview.graphOverview
    const host = document.querySelector('.yfiles-graph-overview')
    return Boolean(overview && host?.contains(overview.htmlElement))
  })
  expect(overviewIsHosted).toBe(true)

  await page.evaluate(() => {
    const state = window.__vueTestBridge.overview
    const overview = state.graphOverview
    state.mountedOverview = overview
    const cleanUp = overview.cleanUp.bind(overview)
    state.cleanUpCount = 0
    overview.cleanUp = (): void => {
      state.cleanUpCount++
      cleanUp()
    }
  })
  await page.getByRole('button', { name: 'Unmount overview' }).click()
  await expect.poll(() => page.evaluate(() => window.__vueTestBridge.overview.cleanUpCount)).toBe(1)
  await expect
    .poll(() =>
      page.evaluate(() => window.__vueTestBridge.overview.mountedOverview.htmlElement.isConnected),
    )
    .toBe(false)
})
