import { test, expect } from '@playwright/test'

test('converts US dollars using exchange rates', async ({ page }) => {
  await page.route('**/api/live?**', route => route.fulfill({
    json: { quotes: { USDUSD: 1, USDEUR: 0.8, USDGBP: 0.5, USDZAR: 18 } }
  }))
  await page.goto('/')
  await page.getByRole('button', { name: 'Choose an Activity' }).click()
  await page.getByRole('button', { name: 'Currency converter' }).click()
  await page.getByLabel('Amount $').fill('100')
  await page.getByLabel('Currency', { exact: true }).selectOption('USD')
  const euros = page.getByRole('row').filter({ hasText: 'Euros' })
  await expect(euros).toContainText('80.00')
  await expect(page.getByRole('row').filter({ hasText: 'British Pounds' })).toContainText('50.00')
  await expect(page.getByRole('row').filter({ hasText: 'South African Rands' })).toContainText('1800.00')
})

test('plays and resets the Monte game', async ({ page }) => {
  await page.clock.install()
  await page.addInitScript(() => { Math.random = () => 0.1 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Choose an Activity' }).click()
  await page.getByRole('button', { name: 'Win!' }).click()
  await page.locator('.react-card-front img').first().click()
  await expect(page.getByText(/WINNER:/)).toBeVisible()
  await page.getByRole('button', { name: 'Play Again?' }).click()
  await expect(page.getByRole('button', { name: 'Play Again?' })).toHaveCount(0)
  await page.clock.fastForward(2100)
  await expect(page.locator('.react-card-front[style*="rotateY(0deg)"]')).toHaveCount(3)
})
