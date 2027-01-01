import { expect, test } from '@playwright/test'
for (const width of [1440, 390, 768, 1024, 1200]) {
  test('responsive navigation and discovery carry-over ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 })
    await page.goto('/')
    await page.getByRole('button', { name: 'Next workflow stage' }).click()
    await expect(page.getByText('Data Collection', { exact: false }).first()).toBeVisible()
    if (width <= 1120) {
      await page.getByRole('button', { name: 'Toggle navigation' }).click()
      await expect(page.getByRole('link', { name: 'Industries' }).first()).toBeVisible()
      await page.getByRole('button', { name: 'Toggle navigation' }).click()
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await page.getByRole('button', { name: 'Too much manual work' }).click()
    await page.getByText('Discuss this problem').click()
    await page.getByLabel('Company name').fill('Local test')
    await page.getByLabel('Industry').selectOption('Retail')
    await page.getByLabel('Number of employees').fill('15')
    await page.getByLabel('Number of locations').fill('2')
    await page.getByText('Continue').click()
    await expect(page.getByLabel('Problem category')).toHaveValue('Too much manual work')
    await page.getByLabel('What is going wrong?').fill('Duplicate entry')
    await page.getByText('Save on this device').click()
    await page.reload()
    await page.getByText('Resume saved draft').click()
    await expect(page.getByLabel('What is going wrong?')).toHaveValue('Duplicate entry')
  })
}
test('anonymous comparison and PDF', async ({ page }) => {
  await page.goto('/calculator')
  await expect(page.getByText('$102,060.00').first()).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByText('Download PDF report').click()
  expect((await download).suggestedFilename()).toContain('.pdf')
  await page.getByLabel('Current software per month').fill('10')
  await expect(page.getByText('Not reached')).toBeVisible()
})
