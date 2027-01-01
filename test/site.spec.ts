import { expect, test } from '@playwright/test'
for (const width of [1440, 390, 768, 1024, 1200]) {
  test('responsive navigation and discovery carry-over ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 })
    await page.goto('/')
    await expect(
      page.getByRole('heading', { name: 'Technology Built Around Your Business.' }),
    ).toBeVisible()
    if (width <= 1120) {
      await page.getByRole('button', { name: 'Toggle navigation' }).click()
      await expect(page.getByRole('link', { name: 'Our Work' }).first()).toBeVisible()
      await page.getByRole('button', { name: 'Toggle navigation' }).click()
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await page.getByRole('button', { name: 'Assign driver' }).click()
    await expect(page.getByText('1 assigned')).toBeVisible()
    await page.getByRole('link', { name: 'Let’s Talk' }).last().click()
    await expect(page.getByLabel('Business email')).toBeVisible()
    await expect(page.getByText('Request a free consultation')).toBeVisible()
    await page.goto('/process')
    await page.getByRole('button', { name: 'Next workflow stage' }).click()
    await expect(page.getByText('Data Collection', { exact: false }).first()).toBeVisible()
    await page.goto('/discovery?problem=Too%20much%20manual%20work')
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
  await expect(page.getByText('$62,560.00').first()).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByText('Download PDF report').click()
  expect((await download).suggestedFilename()).toContain('.pdf')
  await page.getByLabel('Current software per month').fill('10')
  await expect(page.getByText('Not reached')).toBeVisible()
})

test('explore a pilot, its related service and payment milestones', async ({ page }) => {
  await page.route('**/api/content', (route) =>
    route.fulfill({ json: { pages: {}, settings: {}, insights: {}, 'case-studies': {} } }),
  )
  await page.goto('/industries')
  await page.getByLabel('Industry', { exact: true }).selectOption('paratransit')
  await page.getByRole('button', { name: 'View', exact: true }).click()
  await expect(page.getByText('Pickups outside the promised window per 100 trips')).toBeVisible()
  await page.locator('main').getByRole('link', { name: 'Mathematical Optimization' }).click()
  await expect(page).toHaveURL(/solutions\/optimization$/)
  await page.goto('/pricing')
  await page.locator('select').first().selectOption('None of the above')
  await page.getByRole('button', { name: 'Web application', exact: true }).click()
  await expect(page.locator('#project')).toContainText('$1,000')
  await page.getByText('How does company size affect my price?').click()
  await expect(page.getByText(/We look at employees/)).toBeVisible()
  await page.goto('/process')
  await page.getByRole('button', { name: /Research & Analysis/ }).click()
  await expect(page.getByText(/Compare submission and approval/)).toBeVisible()
})
test('sample data is interactive on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/work')
  await page.getByLabel('Location').selectOption('1')
  await page.getByRole('button', { name: /Thu/ }).click()
  await expect(page.getByText(/27 of 156/)).toBeVisible()
  await page.getByRole('button', { name: 'Resource scheduling' }).click()
  await page.getByRole('slider').fill('24')
  await page.getByRole('button', { name: 'Match demand' }).click()
  await expect(page.getByText(/4 uncovered hours compared/)).toBeVisible()
  await page.getByRole('button', { name: 'Invoice reconciliation' }).click()
  await page.getByRole('button', { name: 'Match invoices' }).click()
  await page.getByLabel('Exceptions only').check()
  await expect(page.locator('tbody tr')).toHaveCount(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})
for (const width of [390, 1366]) {
  test('anonymous dynamic pricing, keyboard and totals ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 870 })
    await page.goto('/pricing')
    const ready = async () => {
      await expect(page.locator('.priceSummary')).not.toContainText('Updating')
      await expect(page.locator('.pricePage [role=alert]')).toHaveCount(0)
    }
    const sizes = page.getByText('Compare all six company sizes')
    await sizes.click()
    const rates = page.locator('.priceTable tbody tr').first().locator('td').nth(1)
    await expect(rates).toContainText('$1,200 monthly')
    await expect(rates).toContainText('$14,400 annually')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await sizes.click()
    await page.locator('select').first().selectOption('None of the above')
    await page.getByRole('button', { name: 'Web application', exact: true }).click()
    await page.getByRole('button', { name: 'Customer portal', exact: true }).click()
    const select = page.locator('.tierSelect button')
    for (let n = 0; n < 6; n++) {
      await select.nth(n).focus()
      await page.keyboard.press('Enter')
      await expect(page.locator('.sizeNote')).toContainText(
        ['Micro', 'Small', 'Growing', 'Medium', 'Large', 'Enterprise'][n],
      )
      await expect(page.locator('.priceSummary')).toContainText(
        ['$1,080', '$1,440', '$1,800', '$2,250', '$2,880', '$3,600'][n],
      )
    }
    await page.getByText('Use my numbers').click()
    await page.getByLabel('Employees', { exact: true }).fill('51')
    await page.getByLabel('Expected software users').fill('6')
    await expect(page.locator('.priceSummary')).toContainText('$1,620')
    await page.getByText('Explore by size').click()
    await select.nth(1).click()
    await page.getByLabel(/Compare qualifying/).check()
    await page.locator('.models button').nth(2).click()
    await expect(page.locator('.priceSummary')).toContainText('$1,152')
    await expect(page.locator('.priceSummary')).toContainText('$26,152')
    await page.getByRole('button', { name: 'Annual', exact: true }).click()
    await expect(page.locator('.models')).toContainText('$30,000')
    await page.locator('.models button').first().click()
    await expect(page.locator('.priceSummary')).toContainText('$0/mo')
    await page.getByLabel('Current software per month ($)').fill('10')
    await expect(page.getByText(/Break-even is not reached/)).toBeVisible()
    await page.getByText('Compare services and responsibilities').click()
    await page.getByText('What Else Could Cost Extra?').click()
    await ready()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    if (width === 390) await page.locator('.summaryToggle').click()
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      page.getByText('Download estimate').click(),
    ])
    expect(file.suggestedFilename()).toMatch(/^OAH-.*pdf$/)
    await page.getByText('Request a free consultation').click()
    await expect(page.getByLabel(/Include estimate/)).not.toBeChecked()
  })
}
