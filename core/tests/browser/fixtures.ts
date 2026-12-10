import { expect, test as base } from '@playwright/test'

export const test = base.extend<{ pageErrors: void }>({
  pageErrors: [
    async ({ page }, use): Promise<void> => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await use()
      expect(errors, 'Unexpected browser page errors').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
