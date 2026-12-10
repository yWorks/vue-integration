import { test, expect } from './fixtures'

test('exposes the graph and owner-scoped helpers until the view unmounts', async ({ page }) => {
  await page.goto('/?scenario=graph-view')
  await expect(page.getByTestId('graph-status')).toHaveText('Graph ready')
  await expect(page.getByTestId('mounted-content')).toHaveText('mounted by GraphView')

  const state = await page.evaluate(() => {
    const graphView = window.__vueTestBridge.graphView
    return {
      graphComponentExists: Boolean(graphView.graphComponent),
      exposedGraphMatches: graphView.exposedGraphComponent === graphView.graphComponent,
      ownerSignalAborted: graphView.ownerSignal.aborted,
      mountedContentConnected: graphView.mounted.element.isConnected,
    }
  })
  expect(state).toEqual({
    graphComponentExists: true,
    exposedGraphMatches: true,
    ownerSignalAborted: false,
    mountedContentConnected: true,
  })
  await expect(page.locator('.yfiles-graph-view')).toBeVisible()

  await page.getByRole('button', { name: 'Unmount graph' }).click()
  await expect
    .poll(() => page.evaluate(() => window.__vueTestBridge.graphView.ownerSignal.aborted))
    .toBe(true)
  await expect
    .poll(() => page.evaluate(() => window.__vueTestBridge.graphView.mounted.element.isConnected))
    .toBe(false)
})

test('notifies attached consumers after ready configures the input mode', async ({ page }) => {
  await page.goto('/?scenario=attachment-order')
  await expect(page.getByTestId('attachment-consumer')).toBeVisible()
  await expect
    .poll(() =>
      page.evaluate(() => {
        const state = window.__vueTestBridge
        return state.attachmentOrder?.inputModeAtAttachment === state.attachmentOrderReadyMode
      }),
    )
    .toBe(true)
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          window.__vueTestBridge.attachmentOrder.graphComponent.inputMode ===
          window.__vueTestBridge.attachmentOrderReadyMode,
      ),
    )
    .toBe(true)
})

test('reattaches consumers after a view remount and emits ready once per owner', async ({
  page,
}) => {
  await page.goto('/?scenario=provider-remount')
  await expect(page.getByTestId('provider-consumer')).toBeVisible()
  await expect
    .poll(() =>
      page.evaluate(() => window.__vueTestBridge.providerRemount.attachmentSignals.length),
    )
    .toBe(1)
  expect(await page.evaluate(() => window.__vueTestBridge.providerRemount.readyCount)).toBe(1)

  await page.getByRole('button', { name: 'Toggle graph view' }).click()
  await expect
    .poll(() => page.evaluate(() => window.__vueTestBridge.providerRemount.cleanupCount))
    .toBe(1)
  expect(
    await page.evaluate(() => window.__vueTestBridge.providerRemount.attachmentSignals[0].aborted),
  ).toBe(true)

  await page.getByRole('button', { name: 'Toggle graph view' }).click()
  await expect
    .poll(() =>
      page.evaluate(() => window.__vueTestBridge.providerRemount.attachmentSignals.length),
    )
    .toBe(2)
  const remountedState = await page.evaluate(() => {
    const provider = window.__vueTestBridge.providerRemount
    return {
      readyCount: provider.readyCount,
      cleanupCount: provider.cleanupCount,
      firstSignalAborted: provider.attachmentSignals[0].aborted,
      secondSignalAborted: provider.attachmentSignals[1].aborted,
      signalsAreDistinct: provider.attachmentSignals[0] !== provider.attachmentSignals[1],
      graphComponentIsShared:
        provider.attachedGraphComponents[0] === provider.attachedGraphComponents[1],
    }
  })
  expect(remountedState).toEqual({
    readyCount: 1,
    cleanupCount: 1,
    firstSignalAborted: true,
    secondSignalAborted: false,
    signalsAreDistinct: true,
    graphComponentIsShared: true,
  })

  await page.getByRole('button', { name: 'Unmount graph owner' }).click()
  await expect
    .poll(() => page.evaluate(() => window.__vueTestBridge.providerRemount.cleanupCount))
    .toBe(2)
  expect(
    await page.evaluate(() => window.__vueTestBridge.providerRemount.attachmentSignals[1].aborted),
  ).toBe(true)
})

test('mounts reactive content and disposes it by handle or graph-owner lifetime', async ({
  page,
}) => {
  await page.goto('/?scenario=mount-content')
  const content = page.getByTestId('mounted-reactive-content')
  await expect(content).toHaveCount(2)
  await expect(content.first()).toHaveText('before')

  await page.getByRole('button', { name: 'Update content' }).click()
  await expect(content.first()).toHaveText('after')
  await expect(content.last()).toHaveText('after')

  await page.getByRole('button', { name: 'Dispose first content' }).click()
  await expect(content).toHaveCount(1)
  await expect
    .poll(() =>
      page.evaluate(() => window.__vueTestBridge.mountContent.handles[0].element.isConnected),
    )
    .toBe(false)

  await page.getByRole('button', { name: 'Unmount graph owner' }).click()
  await expect(content).toHaveCount(0)
  await expect
    .poll(() =>
      page.evaluate(() => window.__vueTestBridge.mountContent.handles[1].element.isConnected),
    )
    .toBe(false)
})
