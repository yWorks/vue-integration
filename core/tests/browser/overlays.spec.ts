import { test, expect } from './fixtures'

test('renders queried tooltip content and removes its listener on unmount', async ({ page }) => {
  await page.goto('/?scenario=overlays')
  const query = await page.evaluate(() => window.__vueTestBridge.overlays.queryToolTip())
  expect(query).toEqual({ handled: true, hasElement: true })
  await expect(page.getByTestId('tooltip-content')).toHaveText('tooltip item')

  await page.getByRole('button', { name: 'Unmount graph' }).click()
  await expect
    .poll(() => page.evaluate(() => window.__vueTestBridge.overlays.removedListeners))
    .toContain('query-item-tool-tip')
})

test('forwards context-menu content and closes an open menu when its graph detaches', async ({
  page,
}) => {
  await page.goto('/?scenario=overlays')
  const query = await page.evaluate(() => window.__vueTestBridge.overlays.queryContextMenu())
  expect(query).toEqual({ handled: true, showMenu: true, hasElement: true })
  await expect(page.getByTestId('menu-content')).toHaveText('menu item')

  await page.getByRole('button', { name: 'Unmount graph' }).click()
  await expect
    .poll(() => page.evaluate(() => window.__vueTestBridge.overlays.closeMenuCount))
    .toBe(1)
  const removedListeners = await page.evaluate(
    () => window.__vueTestBridge.overlays.removedListeners,
  )
  expect(removedListeners).toContain('populate-item-context-menu')
  expect(removedListeners).toContain('menu-closed')
})
